import { useState } from 'react';
import { Save, ClipboardCheck, ArrowLeft, Send, Check, X, Lock, Plus, Eye } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SapTransaction, { SapBtn, SapSep, SapModeToggle, SapDocSelect, useSapMessage } from '../components/sapgui/SapShell.jsx';
import { SapGroup, SapField, SapSpan } from '../components/sapgui/SapForm.jsx';
import SapGrid from '../components/sapgui/SapGrid.jsx';
import {
  sanitizeRecipeForRole, sanitizeBomForSap, canEditMasterData, canApproveRecipe,
  canViewRealQuantity, canViewRealIngredient, canViewFactorization,
} from '../utils/security.js';
import { buildSensitiveTerms, validatePayload } from '../utils/leakageValidator.js';
import { computeSapQty, FACTOR_TYPES, FACTOR_TYPE_LABELS, mappingStatement } from '../utils/factorizationEngine.js';
import { nextSequence } from '../utils/tokenEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';
import { useFocusSelection } from '../utils/useFocusSelection.js';

const NEW_ITEM = { componentId: 'M-RM1', realQty: '10', factorType: 'FIXED_EA', factorValue: '1', manualQty: '1' };

export default function BomFormulaBuilder() {
  const { state, update, role, addAudit, materialsById, suppliersById, showToast } = useApp();
  const [selectedId, setSelectedId] = useFocusSelection(state.boms[0]?.id);
  const [mode, setMode] = useState('display');
  const [rowIdx, setRowIdx] = useState(0);
  const [coded, setCoded] = useState(false);
  const [newItem, setNewItem] = useState(NEW_ITEM);
  const [createHeader, setCreateHeader] = useState({ fgMaterialId: '', plant: '1100', baseQty: '100', baseUom: 'KG' });
  const [message, say] = useSapMessage();

  const bom = state.boms.find((b) => b.id === selectedId) || state.boms[0];
  const ctx = { materialsById, suppliersById };
  const view = bom ? sanitizeRecipeForRole(bom, role, ctx) : null;
  const ing = canViewRealIngredient(role);
  const qtyOk = canViewRealQuantity(role);
  const fct = canViewFactorization(role);
  const isCreate = mode === 'create';
  const editable = mode === 'change' && bom?.status === 'Draft';
  const showReal = ing && !coded;

  const onMode = (next) => {
    if ((next === 'change' || next === 'create') && !canEditMasterData(role)) {
      say(`You are not authorized for ${next} mode (role ${role}).`, 'error');
      return;
    }
    if (next === 'change' && bom?.status !== 'Draft') {
      say(`BOM ${bom.bomNumber} has status ${bom.status} — only Draft BOMs can be changed.`, 'warning');
      return;
    }
    if (next === 'create') {
      const free = state.materials.find((m) => m.type === 'FG' && !state.boms.some((b) => b.fgMaterialId === m.id));
      setCreateHeader({ fgMaterialId: free?.id || state.materials.find((m) => m.type === 'FG')?.id, plant: '1100', baseQty: '100', baseUom: 'KG' });
    }
    setMode(next);
    say(`${next.charAt(0).toUpperCase() + next.slice(1)} mode active.`, 'info');
  };

  const check = () => {
    const payload = sanitizeBomForSap(bom, ctx);
    const verdict = validatePayload(payload, buildSensitiveTerms(state));
    if (verdict.ok) {
      say('BOM validation completed without leakage.', 'success');
      addAudit({ action: AUDIT_ACTIONS.LEAKAGE_PASSED, module: 'BOM / Formula', objectId: bom.bomNumber, details: `${verdict.scanned} coded BOM fields scanned — 0 findings.` });
    } else {
      say(`Error: ${verdict.violations.length} real value(s) detected in coded BOM. Review mapping.`, 'error');
      addAudit({ action: AUDIT_ACTIONS.LEAKAGE_FAILED, module: 'BOM / Formula', objectId: bom.bomNumber, result: 'Failed', details: `${verdict.violations.length} finding(s) in coded payload.` });
    }
  };

  const addItem = () => {
    const comp = materialsById[newItem.componentId];
    const { sapFakeQty, sapFakeUom } = computeSapQty({ realQty: Number(newItem.realQty), factorType: newItem.factorType, factorValue: Number(newItem.factorValue), manualQty: Number(newItem.manualQty) });
    const target = isCreate ? null : bom;
    const item = {
      itemNo: String(((target?.items.length || 0) + 1) * 10).padStart(4, '0'),
      componentId: newItem.componentId, realQty: Number(newItem.realQty), realUom: comp.baseUom,
      supplierId: comp.supplierId, sensitivity: comp.sensitivity,
      dummyComponent: comp.sapCode, dummyDescription: comp.sapDescription,
      factorType: newItem.factorType,
      factorValue: ['RATIO', 'BATCH_NORM'].includes(newItem.factorType) ? Number(newItem.factorValue) : null,
      sapFakeQty, sapFakeUom, mappingStatus: 'Mapped',
    };
    if (isCreate) {
      setCreateHeader((h) => ({ ...h, items: [...(h.items || []), { ...item, itemNo: String(((h.items?.length || 0) + 1) * 10).padStart(4, '0') }] }));
    } else {
      update('boms', (prev) => prev.map((b) => (b.id === bom.id ? { ...b, items: [...b.items, item], lastChanged: new Date().toISOString() } : b)));
      addAudit({ action: AUDIT_ACTIONS.FACTORIZATION_ASSIGNED, module: 'BOM / Formula', objectId: bom.bomNumber, sensitive: true, details: `${comp.realName}: ${newItem.realQty} ${comp.baseUom} → ${sapFakeQty} ${sapFakeUom} (${FACTOR_TYPE_LABELS[newItem.factorType]}).` });
    }
    say(`Item added — SAP will see ${comp.sapCode} · ${sapFakeQty} ${sapFakeUom}.`, 'success');
  };

  const saveCreate = () => {
    if (!createHeader.fgMaterialId || !(createHeader.items || []).length) {
      say('Fill in header material and at least one component before saving.', 'error');
      return;
    }
    const bomNumber = `BOM-000${nextSequence(state.boms.map((b) => b.bomNumber), 3)}`;
    const id = `BOM-${Date.now()}`;
    update('boms', (prev) => [...prev, {
      id, bomNumber, fgMaterialId: createHeader.fgMaterialId, version: 'V1', status: 'Draft',
      plant: createHeader.plant, baseQty: Number(createHeader.baseQty), baseUom: createHeader.baseUom,
      approvedBy: null, lastChanged: new Date().toISOString(), items: createHeader.items,
    }]);
    addAudit({ action: AUDIT_ACTIONS.BOM_CREATED, module: 'BOM / Formula', objectId: bomNumber, sensitive: true, details: `Draft formula for ${materialsById[createHeader.fgMaterialId]?.realName} (${createHeader.items.length} components).` });
    setSelectedId(id);
    setMode('display');
    say(`BOM ${bomNumber} created successfully.`, 'success');
    showToast(`${bomNumber} created.`);
  };

  const setStatus = (status, action, details) => {
    update('boms', (prev) => prev.map((b) => (b.id === bom.id
      ? { ...b, status, approvedBy: status === 'Approved' ? 'QA (via workflow)' : b.approvedBy, lastChanged: new Date().toISOString() } : b)));
    addAudit({ action, module: 'BOM / Formula', objectId: bom.bomNumber, sensitive: true, details });
    say(details, status === 'Draft' ? 'warning' : 'success');
  };

  const lockBom = () => {
    update('boms', (prev) => prev.map((b) => (b.id === bom.id
      ? { ...b, status: 'Locked', items: b.items.map((i) => ({ ...i, mappingStatus: 'Locked' })), lastChanged: new Date().toISOString() } : b)));
    update('tokenMappings', (prev) => prev.map((t) => {
      const belongs = bom.items.some((i) => (materialsById[i.componentId] || {}).realCode === t.realMaterialCode);
      return belongs ? { ...t, lockStatus: 'Locked', mappingStatus: 'Published', lastUpdated: new Date().toISOString() } : t;
    }));
    addAudit({ action: AUDIT_ACTIONS.MAPPING_LOCKED, module: 'BOM / Formula', objectId: bom.bomNumber, sensitive: true, details: `All ${bom.items.length} component mappings locked for ${bom.bomNumber}.` });
    say(`BOM ${bom.bomNumber} locked — factorization mapping sealed.`, 'success');
  };

  const gridRows = (() => {
    const source = isCreate ? (createHeader.items || []) : (view?.items || []);
    return source.map((it, i) => {
      const comp = materialsById[it.componentId] || {};
      return {
        id: it.itemNo || i,
        itemNo: it.itemNo,
        component: it.dummyComponent,
        description: it.dummyDescription || it.dummyComponent,
        sapQty: it.sapFakeQty,
        sapUom: it.sapFakeUom,
        ict: 'L',
        realComponent: showReal ? (comp.realName || it.displayComponent) : undefined,
        realQty: showReal && qtyOk ? `${it.realQty} ${it.realUom}` : undefined,
        factorType: fct && !coded ? FACTOR_TYPE_LABELS[it.factorType] : undefined,
        factorValue: fct && !coded ? (it.factorValue ?? '—') : undefined,
        sensitivity: showReal ? it.sensitivity : undefined,
        lock: it.mappingStatus,
        raw: it,
      };
    });
  })();

  const columns = [
    { key: 'itemNo', label: 'Item', width: 55, mono: true },
    { key: 'component', label: 'Component', width: 110, mono: true, className: 'text-sapblue-dark font-semibold' },
    { key: 'description', label: 'Component Description', width: 150, mono: true },
    { key: 'sapQty', label: 'Quantity', width: 75, align: 'right', mono: true },
    { key: 'sapUom', label: 'UoM', width: 50 },
    { key: 'ict', label: 'ICt', width: 40 },
    ...(showReal ? [
      { key: 'realComponent', label: 'Real Component', width: 190, className: 'font-medium bg-warn-bg/40' },
      ...(qtyOk ? [{ key: 'realQty', label: 'Real Qty', width: 90, align: 'right', mono: true, className: 'bg-warn-bg/40' }] : []),
    ] : []),
    ...(fct && !coded ? [
      { key: 'factorType', label: 'Factor Type', width: 110 },
      { key: 'factorValue', label: 'Factor Value', width: 80, align: 'right', mono: true },
    ] : []),
    ...(showReal ? [{ key: 'sensitivity', label: 'Sensitivity', width: 95 }] : []),
    { key: 'lock', label: 'Mapping Lock', width: 90 },
  ];

  if (!bom && !isCreate) return null;
  const selItem = gridRows[rowIdx]?.raw;
  const selComp = selItem ? materialsById[selItem.componentId] : null;
  const canApprove = canApproveRecipe(role) && bom?.status === 'Submitted';
  const canLock = canApproveRecipe(role) && bom?.status === 'Approved';

  const title = isCreate
    ? 'Create material BOM: General Item Overview'
    : `${mode === 'change' ? 'Change' : 'Display'} material BOM: General Item Overview — ${bom.bomNumber}`;

  return (
    <div>
      <PageHeader
        title="Secure BOM / Formula Builder"
        subtitle="SAP-style bill of material maintenance. Coded columns are what SAP receives; the highlighted secure columns exist only inside Formula Shield."
      />
      <SapTransaction
        title={title}
        transaction={isCreate ? 'FSCS01' : mode === 'change' ? 'FSCS02' : 'FSCS03'}
        message={message}
        toolbar={<>
          <SapModeToggle mode={mode} onMode={onMode} />
          <SapSep />
          {!isCreate && (
            <SapDocSelect
              label="BOM" value={selectedId}
              onChange={(v) => { setSelectedId(v); setMode('display'); setRowIdx(0); }}
              options={state.boms.map((b) => ({ value: b.id, label: `${b.bomNumber} — ${sanitizeRecipeForRole(b, role, ctx).displayHeaderName} (${b.status})` }))}
            />
          )}
          <SapSep />
          {isCreate
            ? <SapBtn icon={Save} onClick={saveCreate}>Save</SapBtn>
            : <SapBtn icon={Save} disabled={!editable} onClick={() => { setMode('display'); say(`BOM ${bom.bomNumber} saved.`, 'success'); }}>Save</SapBtn>}
          <SapBtn icon={ClipboardCheck} onClick={check} disabled={isCreate}>Check</SapBtn>
          {ing && <SapBtn icon={Eye} active={coded} onClick={() => setCoded((c) => !c)}>SAP Coded View</SapBtn>}
          <SapSep />
          {canEditMasterData(role) && bom?.status === 'Draft' && !isCreate && (
            <SapBtn icon={Send} onClick={() => setStatus('Submitted', AUDIT_ACTIONS.BOM_SUBMITTED, `${bom.bomNumber} submitted to QA for approval.`)}>Submit</SapBtn>
          )}
          {canApprove && <>
            <SapBtn icon={Check} tone="positive" onClick={() => setStatus('Approved', AUDIT_ACTIONS.RECIPE_APPROVED, `${bom.bomNumber} approved by QA.`)}>Approve</SapBtn>
            <SapBtn icon={X} tone="negative" onClick={() => setStatus('Draft', AUDIT_ACTIONS.RECIPE_REJECTED, `${bom.bomNumber} rejected — returned to Draft.`)}>Reject</SapBtn>
          </>}
          {canLock && <SapBtn icon={Lock} onClick={lockBom}>Lock Mapping</SapBtn>}
          <SapBtn icon={ArrowLeft} onClick={() => window.history.back()}>Back</SapBtn>
        </>}
      >
        {/* Header */}
        <SapGroup>
          {isCreate ? (
            <SapField label="Material" required value={createHeader.fgMaterialId} readOnly={false}
              options={state.materials.filter((m) => m.type === 'FG').map((m) => ({ value: m.id, label: `${m.realCode} — ${m.realName}` }))}
              onChange={(v) => setCreateHeader({ ...createHeader, fgMaterialId: v })} width="w-80" />
          ) : (
            <SapField label="Material" value={`${view.displayHeaderCode}  ${view.displayHeaderName}`} width="w-96" />
          )}
          <SapField label="Plant" value={isCreate ? createHeader.plant : bom.plant} readOnly={!isCreate} options={['1100', '1200', '1300']} onChange={(v) => setCreateHeader({ ...createHeader, plant: v })} width="w-24" />
          <SapField label="BOM Usage" value="1  Production" />
          <SapField label="Alternative BOM" value="1" width="w-16" />
          <SapField label="Valid From" value={(bom?.lastChanged || new Date().toISOString()).slice(0, 10)} width="w-32" />
          <SapField label="Base Quantity" value={isCreate ? createHeader.baseQty : qtyOk ? `${bom.baseQty}` : '1'} readOnly={!isCreate} onChange={(v) => setCreateHeader({ ...createHeader, baseQty: v })} uom={isCreate ? createHeader.baseUom : qtyOk ? bom.baseUom : 'EA'} width="w-28" />
          <SapField label="BOM Status" value={`${bom?.status === 'Locked' ? '2' : '1'}  ${isCreate ? 'Draft' : bom.status}`} mono={false} />
          <SapField label="Approved By" value={bom?.approvedBy || ''} mono={false} width="w-64" />
        </SapGroup>

        {/* Item overview */}
        <SapGrid
          columns={columns}
          rows={gridRows}
          selectedIndex={rowIdx}
          onSelect={setRowIdx}
          minRows={8}
          footer={showReal
            ? 'Highlighted columns are Formula Shield secure fields — never exported to SAP.'
            : 'Coded view — real components, quantities and factorization are withheld for this role.'}
        />

        {/* New item entry (change/create) */}
        {(editable || isCreate) && (
          <SapGroup title="New Item Entry">
            <SapField label="Component" value={newItem.componentId} readOnly={false}
              options={state.materials.filter((m) => m.type === 'RM').map((m) => ({ value: m.id, label: `${m.realName} → ${m.sapCode}` }))}
              onChange={(v) => setNewItem({ ...newItem, componentId: v })} width="w-80" />
            <SapField label="Real Quantity" value={newItem.realQty} readOnly={false} type="number" onChange={(v) => setNewItem({ ...newItem, realQty: v })} uom={materialsById[newItem.componentId]?.baseUom} width="w-28" />
            <SapField label="Factor Type" value={newItem.factorType} readOnly={false}
              options={Object.values(FACTOR_TYPES).map((t) => ({ value: t, label: FACTOR_TYPE_LABELS[t] }))}
              onChange={(v) => setNewItem({ ...newItem, factorType: v })} />
            {['RATIO', 'BATCH_NORM'].includes(newItem.factorType) && (
              <SapField label="Factor Value" value={newItem.factorValue} readOnly={false} type="number" onChange={(v) => setNewItem({ ...newItem, factorValue: v })} width="w-28" />
            )}
            {newItem.factorType === 'MANUAL' && (
              <SapField label="SAP Fake Qty" value={newItem.manualQty} readOnly={false} type="number" onChange={(v) => setNewItem({ ...newItem, manualQty: v })} width="w-28" />
            )}
            <SapSpan>
              <div className="flex items-center gap-3">
                <SapBtn icon={Plus} onClick={addItem}>Add Item</SapBtn>
                <span className="text-[11.5px] text-mut">
                  SAP will see: <span className="font-mono font-semibold text-sapblue-dark">
                    {materialsById[newItem.componentId]?.sapCode} · {computeSapQty({ realQty: Number(newItem.realQty), factorType: newItem.factorType, factorValue: Number(newItem.factorValue), manualQty: Number(newItem.manualQty) }).sapFakeQty} {computeSapQty({ realQty: Number(newItem.realQty), factorType: newItem.factorType, factorValue: Number(newItem.factorValue), manualQty: Number(newItem.manualQty) }).sapFakeUom}
                  </span>
                </span>
              </div>
            </SapSpan>
          </SapGroup>
        )}

        {/* Item detail */}
        {!isCreate && selItem && (
          <SapGroup title={`Item Detail — ${selItem.itemNo}`}>
            <SapField label="Component (SAP)" value={selItem.dummyComponent} />
            <SapField label="Component Descr. (SAP)" value={selItem.dummyDescription} width="w-64" />
            <SapField label="SAP Quantity" value={`${selItem.sapFakeQty} ${selItem.sapFakeUom}`} width="w-28" />
            <SapField label="Item Category" value="L  Stock item" />
            {showReal && <SapField label="Real Component" value={selComp?.realName} mono={false} width="w-80" />}
            {showReal && qtyOk && <SapField label="Real Quantity" value={`${selItem.realQty} ${selItem.realUom}`} width="w-28" />}
            {fct && !coded && <SapField label="Factorization" value={`${FACTOR_TYPE_LABELS[selItem.factorType]}${selItem.factorValue ? ` (${selItem.factorValue})` : ''}`} mono={false} />}
            {fct && !coded && <SapField label="Mapping" value={mappingStatement(selItem)} mono={false} width="w-96" />}
          </SapGroup>
        )}
      </SapTransaction>
    </div>
  );
}
