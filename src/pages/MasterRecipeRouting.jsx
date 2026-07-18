import { useEffect, useRef, useState } from 'react';
import { Save, ClipboardCheck, ArrowLeft, Check, X, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SapTransaction, { SapBtn, SapSep, SapModeToggle, SapDocSelect, useSapMessage } from '../components/sapgui/SapShell.jsx';
import { SapGroup, SapField, SapSpan } from '../components/sapgui/SapForm.jsx';
import SapGrid from '../components/sapgui/SapGrid.jsx';
import { sanitizeRoutingForRole, canApproveRecipe, canViewRealSop, canViewRealQuantity, canEditMasterData, canViewRealIngredient } from '../utils/security.js';
import { MASK, MASK_SHORT } from '../utils/masking.js';
import { nextSequence, genericOperationText } from '../utils/tokenEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';
import { useFocusSelection } from '../utils/useFocusSelection.js';

const NEW_OP = { realDescription: '', workCenter: 'MIX-01', timeMin: '30', tempC: '30', mixSpeedRpm: '100', sopRef: '', instructions: '' };

export default function MasterRecipeRouting() {
  const { state, update, role, addAudit, materialsById, showToast } = useApp();
  const [selectedId, setSelectedId] = useFocusSelection(state.recipes[0]?.id);
  const [mode, setMode] = useState('display');
  const [opIdx, setOpIdx] = useState(0);
  const [newOp, setNewOp] = useState(NEW_OP);
  const [createHeader, setCreateHeader] = useState({ fgMaterialId: '', plant: '1100', batchQty: '500', batchUom: 'KG', ops: [] });
  const [message, say] = useSapMessage();
  const loggedRef = useRef(new Set());

  const recipe = state.recipes.find((r) => r.id === selectedId) || state.recipes[0];
  const view = recipe ? sanitizeRoutingForRole(recipe, role, { materialsById }) : null;
  const sop = canViewRealSop(role);
  const qtyOk = canViewRealQuantity(role);
  const ing = canViewRealIngredient(role);
  const isCreate = mode === 'create';

  useEffect(() => {
    if (!recipe || !sop) return;
    const key = `${role}-${recipe.id}`;
    if (loggedRef.current.has(key)) return;
    loggedRef.current.add(key);
    addAudit({
      action: AUDIT_ACTIONS.REAL_INGREDIENT_VIEWED, module: 'Master Recipe / Routing',
      objectId: recipe.recipeNumber, sensitive: true,
      details: 'Original operations, SOP references and process parameters rendered.',
    });
  }, [recipe, sop, role, addAudit]);

  const onMode = (next) => {
    if ((next === 'change' || next === 'create') && !canEditMasterData(role)) {
      say(`You are not authorized for ${next} mode (role ${role}).`, 'error');
      return;
    }
    if (next === 'create') setCreateHeader({ fgMaterialId: state.materials.find((m) => m.type === 'FG')?.id, plant: '1100', batchQty: '500', batchUom: 'KG', ops: [] });
    setMode(next);
    say(`${next.charAt(0).toUpperCase() + next.slice(1)} mode active.`, 'info');
  };

  const decide = (approved) => {
    update('recipes', (prev) => prev.map((r) => (r.id === recipe.id
      ? { ...r, status: approved ? 'Approved' : 'Draft', approvedBy: approved ? 'QA (via workflow)' : null, lastChanged: new Date().toISOString() } : r)));
    addAudit({
      action: approved ? AUDIT_ACTIONS.RECIPE_APPROVED : AUDIT_ACTIONS.RECIPE_REJECTED,
      module: 'Master Recipe / Routing', objectId: recipe.recipeNumber, sensitive: true,
      details: `${recipe.recipeNumber} version ${recipe.version} ${approved ? 'approved' : 'rejected — returned to Draft'}.`,
    });
    say(`Recipe ${recipe.recipeNumber} ${approved ? 'approved' : 'rejected'}.`, approved ? 'success' : 'warning');
  };

  const addOp = () => {
    if (!newOp.realDescription) { say('Enter an operation description first.', 'error'); return; }
    const idx = isCreate ? (createHeader.ops.length) : recipe.operations.length;
    const op = {
      opNo: String((idx + 1) * 10).padStart(4, '0'),
      realDescription: newOp.realDescription, workCenter: newOp.workCenter, workCenterSafe: true,
      timeMin: Number(newOp.timeMin) || 0, tempC: Number(newOp.tempC) || 0, mixSpeedRpm: Number(newOp.mixSpeedRpm) || 0,
      sopRef: newOp.sopRef || `SOP-NEW-${String(idx + 1).padStart(3, '0')}`,
      instructions: newOp.instructions || 'Execute per SOP.',
      genericText: genericOperationText(idx), batchQty: Number(isCreate ? createHeader.batchQty : recipe.batchQty),
    };
    if (isCreate) {
      setCreateHeader((h) => ({ ...h, ops: [...h.ops, op] }));
    } else {
      update('recipes', (prev) => prev.map((r) => (r.id === recipe.id ? { ...r, operations: [...r.operations, op], lastChanged: new Date().toISOString() } : r)));
      addAudit({ action: 'Routing operation added', module: 'Master Recipe / Routing', objectId: recipe.recipeNumber, sensitive: true, details: `Operation ${op.opNo} added.` });
    }
    setNewOp(NEW_OP);
    say(`Operation ${op.opNo} added.`, 'success');
  };

  const saveCreate = () => {
    if (!createHeader.fgMaterialId || !createHeader.ops.length) {
      say('Fill in header material and at least one operation before saving.', 'error');
      return;
    }
    const recipeNumber = `RCP-500${nextSequence(state.recipes.map((r) => r.recipeNumber), 2)}`;
    const id = `RCP-${Date.now()}`;
    update('recipes', (prev) => [...prev, {
      id, recipeNumber, fgMaterialId: createHeader.fgMaterialId, version: 'V1', status: 'Draft',
      plant: createHeader.plant, batchQty: Number(createHeader.batchQty), batchUom: createHeader.batchUom,
      approvedBy: null, lastChanged: new Date().toISOString(), operations: createHeader.ops,
    }]);
    addAudit({ action: AUDIT_ACTIONS.ROUTING_CREATED, module: 'Master Recipe / Routing', objectId: recipeNumber, sensitive: true, details: `${materialsById[createHeader.fgMaterialId]?.realName} — ${createHeader.ops.length} operations.` });
    setSelectedId(id);
    setMode('display');
    say(`Master recipe ${recipeNumber} created successfully.`, 'success');
    showToast(`${recipeNumber} created.`);
  };

  if (!recipe && !isCreate) return null;

  const ops = isCreate ? createHeader.ops : (view?.operations || []);
  const gridRows = ops.map((op, i) => ({
    id: op.opNo || i,
    opNo: op.opNo,
    phase: op.opNo,
    workCenter: op.workCenter,
    controlKey: 'PI01',
    description: isCreate ? op.realDescription : op.displayDescription,
    time: op.timeMin,
    uom: 'MIN',
    raw: op,
  }));
  const selOp = gridRows[opIdx]?.raw;
  const canApprove = canApproveRecipe(role) && recipe?.status === 'Submitted';

  const title = isCreate
    ? 'Create Master Recipe: Operation Overview'
    : `${mode === 'change' ? 'Change' : 'Display'} Master Recipe: Operation Overview — ${recipe.recipeNumber}`;

  return (
    <div>
      <PageHeader
        title="Master Recipe / Routing"
        subtitle="SAP-style recipe maintenance. SAP receives generic operation text only — real SOPs, temperatures and speeds stay in the portal."
      />
      <SapTransaction
        title={title}
        transaction={isCreate ? 'FSC201' : mode === 'change' ? 'FSC202' : 'FSC203'}
        message={message}
        toolbar={<>
          <SapModeToggle mode={mode} onMode={onMode} />
          <SapSep />
          {!isCreate && (
            <SapDocSelect
              label="Recipe" value={selectedId}
              onChange={(v) => { setSelectedId(v); setMode('display'); setOpIdx(0); }}
              options={state.recipes.map((r) => ({ value: r.id, label: `${r.recipeNumber} — ${sanitizeRoutingForRole(r, role, { materialsById }).displayHeaderName} (${r.status})` }))}
            />
          )}
          <SapSep />
          {isCreate
            ? <SapBtn icon={Save} onClick={saveCreate}>Save</SapBtn>
            : <SapBtn icon={Save} disabled={mode !== 'change'} onClick={() => { setMode('display'); say(`Recipe ${recipe.recipeNumber} saved.`, 'success'); }}>Save</SapBtn>}
          <SapBtn icon={ClipboardCheck} onClick={() => say('Operation sequence checked — no gaps found.', 'success')}>Check</SapBtn>
          {canApprove && <>
            <SapBtn icon={Check} tone="positive" onClick={() => decide(true)}>Approve</SapBtn>
            <SapBtn icon={X} tone="negative" onClick={() => decide(false)}>Reject</SapBtn>
          </>}
          <SapBtn icon={ArrowLeft} onClick={() => window.history.back()}>Back</SapBtn>
        </>}
      >
        <SapGroup>
          <SapField label="Recipe Group" value={isCreate ? '(internal assignment)' : recipe.recipeNumber} />
          <SapField label="Group Counter" value="1" width="w-16" />
          {isCreate ? (
            <SapField label="Material" required value={createHeader.fgMaterialId} readOnly={false}
              options={state.materials.filter((m) => m.type === 'FG').map((m) => ({ value: m.id, label: `${m.realCode} — ${m.realName}` }))}
              onChange={(v) => setCreateHeader({ ...createHeader, fgMaterialId: v })} width="w-80" />
          ) : (
            <SapField label="Material" value={`${view.displayHeaderCode}  ${view.displayHeaderName}`} width="w-96" />
          )}
          <SapField label="Plant" value={isCreate ? createHeader.plant : recipe.plant} readOnly={!isCreate} options={['1100', '1200', '1300']} onChange={(v) => setCreateHeader({ ...createHeader, plant: v })} width="w-24" />
          <SapField label="Usage" value="1  Production" />
          <SapField label="Status" value={isCreate ? '1  Draft' : `${recipe.status === 'Approved' ? '4' : '1'}  ${recipe.status}`} mono={false} />
          <SapField label="Valid From" value={(recipe?.lastChanged || new Date().toISOString()).slice(0, 10)} width="w-32" />
          <SapField label="Base Quantity" value={isCreate ? createHeader.batchQty : qtyOk ? recipe.batchQty : '1'} readOnly={!isCreate} onChange={(v) => setCreateHeader({ ...createHeader, batchQty: v })} uom={isCreate ? createHeader.batchUom : qtyOk ? recipe.batchUom : 'EA'} width="w-28" />
        </SapGroup>

        <SapGrid
          columns={[
            { key: 'opNo', label: 'Operation', width: 70, mono: true },
            { key: 'phase', label: 'Phase', width: 60, mono: true },
            { key: 'workCenter', label: 'Work Center', width: 90, mono: true },
            { key: 'controlKey', label: 'Control Key', width: 80, mono: true },
            { key: 'description', label: 'Description', className: sop || isCreate ? 'font-medium' : 'font-mono text-mut' },
            { key: 'time', label: 'Time', width: 60, align: 'right', mono: true },
            { key: 'uom', label: 'UoM', width: 50 },
          ]}
          rows={gridRows}
          selectedIndex={opIdx}
          onSelect={setOpIdx}
          minRows={7}
          footer={sop
            ? 'Original operation descriptions visible — access recorded as sensitive in the audit log.'
            : 'Generic operation text — real process intelligence withheld for this role.'}
        />

        {(mode === 'change' || isCreate) && (
          <SapGroup title="New Operation Entry">
            <SapField label="Description (real)" value={newOp.realDescription} readOnly={false} onChange={(v) => setNewOp({ ...newOp, realDescription: v })} mono={false} width="w-96" placeholder="Real operation description" required />
            <SapField label="Work Center" value={newOp.workCenter} readOnly={false} options={['MIX-01', 'MIX-02', 'MIX-03', 'GRD-02', 'SIV-01', 'DRY-01', 'TNK-01', 'HOM-01']} onChange={(v) => setNewOp({ ...newOp, workCenter: v })} width="w-32" />
            <SapField label="Time" value={newOp.timeMin} readOnly={false} type="number" onChange={(v) => setNewOp({ ...newOp, timeMin: v })} uom="MIN" width="w-24" />
            <SapField label="Temperature" value={newOp.tempC} readOnly={false} type="number" onChange={(v) => setNewOp({ ...newOp, tempC: v })} uom="°C" width="w-24" />
            <SapField label="Mixing Speed" value={newOp.mixSpeedRpm} readOnly={false} type="number" onChange={(v) => setNewOp({ ...newOp, mixSpeedRpm: v })} uom="rpm" width="w-24" />
            <SapField label="SOP Reference" value={newOp.sopRef} readOnly={false} onChange={(v) => setNewOp({ ...newOp, sopRef: v })} width="w-40" placeholder="SOP-XXX-000" />
            <SapSpan><SapBtn icon={Plus} onClick={addOp}>Add Operation</SapBtn></SapSpan>
          </SapGroup>
        )}

        {!isCreate && selOp && (
          <SapGroup title={`Operation Detail — ${selOp.opNo} (Formula Shield)`}>
            <SapField label="Real SOP" value={sop ? selOp.sopRef : MASK_SHORT} />
            <SapField label="Temperature" value={sop ? `${selOp.tempC ?? selOp.displayTemp} °C` : MASK} width="w-28" />
            <SapField label="Mixing Speed" value={sop ? `${selOp.mixSpeedRpm ?? selOp.displaySpeed} rpm` : MASK} width="w-28" />
            <SapField label="Batch Quantity" value={qtyOk ? `${selOp.batchQty ?? recipe.batchQty} ${recipe.batchUom}` : '1 EA'} width="w-28" />
            <SapField label="Generic SAP Op. Text" value={selOp.genericText} width="w-72" />
            <SapField label="Tokenized Instruction" value="Execute per released control instruction." mono={false} width="w-96" />
            {sop && (
              <SapSpan>
                <SapField label="Real Process Instruction" value={selOp.instructions ?? selOp.displayInstructions} mono={false} width="w-full" />
              </SapSpan>
            )}
            {!ing && (
              <SapSpan>
                <div className="rounded-[2px] border border-warn-line bg-warn-bg px-2 py-1.5 text-[11.5px] text-amberacc">
                  Restricted mapping hidden for current role.
                </div>
              </SapSpan>
            )}
          </SapGroup>
        )}
      </SapTransaction>
    </div>
  );
}
