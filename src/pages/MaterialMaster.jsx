import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Save, ClipboardCheck, ArrowLeft, KeyRound } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SapTransaction, { SapBtn, SapSep, SapModeToggle, SapDocSelect, useSapMessage } from '../components/sapgui/SapShell.jsx';
import { SapGroup, SapField, SapTabs, SapSpan } from '../components/sapgui/SapForm.jsx';
import { sanitizeMaterialForRole, canEditMasterData, canViewRealIngredient, canViewRealCost, canViewRealSupplier } from '../utils/security.js';
import { MASK } from '../utils/masking.js';
import { generateMaterialToken, generateRefCode, PLACEHOLDER_PRICE } from '../utils/tokenEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

const TABS = [
  { key: 'basic', label: 'Basic Data' },
  { key: 'purchasing', label: 'Purchasing' },
  { key: 'mrp', label: 'MRP' },
  { key: 'accounting', label: 'Accounting' },
  { key: 'costing', label: 'Costing' },
  { key: 'token', label: 'Tokenization' },
];

const EMPTY = {
  realCode: '', realName: '', type: 'RM', category: '', materialGroup: '',
  baseUom: 'KG', plant: '1100', price: '', supplierId: 'S1', sensitivity: 'Confidential',
};

export default function MaterialMaster() {
  const { state, update, role, addAudit, suppliersById, showToast } = useApp();
  const location = useLocation();
  const [mode, setMode] = useState('display');
  const [selectedId, setSelectedId] = useState(() => location.state?.focusId || state.materials[0]?.id);
  const [tab, setTab] = useState('basic');
  const [form, setForm] = useState(EMPTY);
  const [message, say] = useSapMessage();
  const viewLogged = useRef(new Set());
  const tokenNoteLogged = useRef(false);

  const material = state.materials.find((m) => m.id === selectedId) || state.materials[0];
  const view = material ? sanitizeMaterialForRole(material, role, suppliersById) : null;
  const ing = canViewRealIngredient(role);
  const cost = canViewRealCost(role);
  const sup = canViewRealSupplier(role);
  const editable = mode !== 'display';
  const isCreate = mode === 'create';

  // Sensitive-view audit (once per material per session for authorized roles).
  useEffect(() => {
    if (!material || !ing) return;
    const key = `${role}-${material.id}`;
    if (viewLogged.current.has(key)) return;
    viewLogged.current.add(key);
    addAudit({
      action: AUDIT_ACTIONS.REAL_INGREDIENT_VIEWED, module: 'Material Master',
      objectId: material.realCode, sensitive: true,
      details: `Opened original view of ${material.realName}.`,
    });
  }, [material, ing, role, addAudit]);

  // Restricted-mapping info message when unauthorized role opens Tokenization tab.
  useEffect(() => {
    if (tab === 'token' && !ing && !tokenNoteLogged.current) {
      tokenNoteLogged.current = true;
      say('Restricted mapping hidden for current role.', 'info');
    }
  }, [tab, ing, say]);

  const onMode = (next) => {
    if ((next === 'change' || next === 'create') && !canEditMasterData(role)) {
      say(`You are not authorized for ${next} mode (role ${role}).`, 'error');
      return;
    }
    if (next === 'create') setForm(EMPTY);
    if (next === 'change' && material) {
      setForm({
        realCode: material.realCode, realName: material.realName, type: material.type,
        category: material.category, materialGroup: material.materialGroup,
        baseUom: material.baseUom, plant: material.plant, price: material.price,
        supplierId: material.supplierId || 'S1', sensitivity: material.sensitivity,
      });
    }
    setMode(next);
    say(`${next.charAt(0).toUpperCase() + next.slice(1)} mode active.`, 'info');
  };

  const check = () => {
    if (isCreate && (!form.realCode || !form.realName)) {
      say('Fill in all required entry fields (Material, Description).', 'error');
      return false;
    }
    say('Screen data checked — no errors found.', 'success');
    return true;
  };

  const save = () => {
    if (isCreate) {
      if (!form.realCode || !form.realName) {
        say('Fill in all required entry fields (Material, Description).', 'error');
        return;
      }
      const sapCode = generateMaterialToken(form.type, state.materials.map((m) => m.sapCode));
      const sapDescription = generateRefCode(form.type, state.materials.map((m) => m.sapDescription));
      const id = `M-${Date.now()}`;
      update('materials', (prev) => [...prev, {
        id, ...form, price: Number(form.price) || 0, currency: 'USD', version: 'V1',
        status: 'Draft', sapCode, sapDescription,
        sapMaterialGroup: form.type === 'FG' ? 'ZFG-GEN' : 'ZRM-GEN',
        supplierId: form.type === 'FG' ? null : form.supplierId,
        createdAt: new Date().toISOString(),
      }]);
      update('tokenMappings', (prev) => [...prev, {
        id: `TM-${Date.now()}`, realMaterialCode: form.realCode, realMaterialName: form.realName,
        dummySapMaterialCode: sapCode, realComponent: form.type === 'RM' ? form.realName : '—',
        dummyComponent: sapDescription, realQty: null, realUom: form.baseUom,
        sapFakeQty: 1, sapFakeUom: 'EA', factorType: 'FIXED_EA', factorValue: 1,
        mappingStatus: 'Pending', lockStatus: 'Unlocked', recipeVersion: 'V1',
        approvedBy: null, publishedToSap: false, lastUpdated: new Date().toISOString(),
      }]);
      addAudit({ action: AUDIT_ACTIONS.MATERIAL_CREATED, module: 'Material Master', objectId: form.realCode, sensitive: true, details: `${form.realName} (${form.type}) created with sensitivity ${form.sensitivity}.` });
      addAudit({ action: AUDIT_ACTIONS.TOKEN_GENERATED, module: 'Material Master', objectId: sapCode, details: `Auto-generated SAP-safe token ${sapCode} / ${sapDescription}.` });
      setSelectedId(id);
      setMode('display');
      say(`Material ${sapDescription} created successfully. Token ${sapCode} registered.`, 'success');
      showToast(`Material created — SAP token ${sapCode} generated.`);
      return;
    }
    // Change mode
    update('materials', (prev) => prev.map((m) => (m.id !== material.id ? m : {
      ...m, realName: form.realName || m.realName, category: form.category,
      materialGroup: form.materialGroup, baseUom: form.baseUom, plant: form.plant,
      price: Number(form.price) || m.price, sensitivity: form.sensitivity,
      supplierId: m.type === 'FG' ? null : form.supplierId,
    })));
    addAudit({ action: 'Material master changed', module: 'Material Master', objectId: material.realCode, sensitive: true, details: `Master data fields updated for ${form.realName || material.realName}.` });
    setMode('display');
    say(`Material ${ing ? material.realCode : material.sapCode} changed.`, 'success');
  };

  if (!material) return null;
  const src = editable ? form : null;
  const V = (realField, coded) => (src ? src[realField] : ing ? material[realField] : coded);

  const title = isCreate
    ? 'Create Material (Initial Data)'
    : `${mode === 'change' ? 'Change' : 'Display'} Material ${view.displayCode} (${material.type === 'FG' ? 'Finished Product' : 'Raw Material'})`;

  return (
    <div>
      <PageHeader
        title="Secure Material Master"
        subtitle="SAP-style material maintenance. The Tokenization tab carries the Formula Shield mapping — visible to authorized roles only."
      />
      <SapTransaction
        title={title}
        transaction={isCreate ? 'FSMM01' : mode === 'change' ? 'FSMM02' : 'FSMM03'}
        message={message}
        toolbar={<>
          <SapModeToggle mode={mode} onMode={onMode} />
          <SapSep />
          {!isCreate && (
            <SapDocSelect
              label="Material"
              value={selectedId}
              onChange={(v) => { setSelectedId(v); setMode('display'); }}
              options={state.materials.map((m) => {
                const s = sanitizeMaterialForRole(m, role, suppliersById);
                return { value: m.id, label: `${s.displayCode} — ${s.displayName}` };
              })}
            />
          )}
          <SapSep />
          <SapBtn icon={Save} disabled={!editable} onClick={save}>Save</SapBtn>
          <SapBtn icon={ClipboardCheck} onClick={check}>Check</SapBtn>
          <SapBtn icon={ArrowLeft} onClick={() => window.history.back()}>Back</SapBtn>
        </>}
      >
        {/* Object header */}
        <SapGroup>
          <SapField label="Material" required value={isCreate ? form.realCode : view.displayCode} readOnly={!isCreate} onChange={(v) => setForm({ ...form, realCode: v })} placeholder="Real material code" />
          <SapField label="Material Type" value={isCreate ? form.type : material.type === 'FG' ? 'FERT Finished Product' : 'ROH Raw Material'} readOnly={!isCreate} options={[{ value: 'RM', label: 'ROH Raw Material' }, { value: 'FG', label: 'FERT Finished Product' }]} onChange={(v) => setForm({ ...form, type: v })} />
          <SapField label="Description" required value={isCreate || mode === 'change' ? form.realName : view.displayName} readOnly={!editable} onChange={(v) => setForm({ ...form, realName: v })} mono={false} width="w-80" placeholder="Real material name" />
          <SapField label="Industry Sector" value="F  FMCG / Food Processing" mono={false} />
          <SapField label="Plant" value={editable ? form.plant : material.plant} readOnly={!editable} options={['1100', '1200', '1300']} onChange={(v) => setForm({ ...form, plant: v })} />
          <SapField label="Base Unit of Measure" value={editable ? form.baseUom : ing ? material.baseUom : 'EA'} readOnly={!editable} options={['KG', 'L', 'G', 'TO']} onChange={(v) => setForm({ ...form, baseUom: v })} width="w-20" />
          <SapField label="Material Group" value={editable ? form.materialGroup : view.displayGroup} readOnly={!editable} onChange={(v) => setForm({ ...form, materialGroup: v })} placeholder="e.g. SPICE-RM" />
          <SapField label="Division" value="01" width="w-20" />
        </SapGroup>

        <SapTabs tabs={TABS} active={tab} onChange={setTab} />

        {tab === 'basic' && (
          <SapGroup title="General Data">
            <SapField label="Product Category" value={V('category', 'Not disclosed to SAP')} readOnly={!editable} onChange={(v) => setForm({ ...form, category: v })} mono={false} width="w-72" />
            <SapField label="Old Material Number" value="" />
            <SapField label="Sensitivity Level" value={editable ? form.sensitivity : material.sensitivity} readOnly={!editable} options={['High Secret', 'Confidential', 'Internal']} onChange={(v) => setForm({ ...form, sensitivity: v })} mono={false} />
            <SapField label="X-Plant Material Status" value="" />
            <SapField label="Version" value={material.version} width="w-20" />
            <SapField label="Status" value={material.status} mono={false} />
          </SapGroup>
        )}

        {tab === 'purchasing' && (
          <SapGroup title="Purchasing Data">
            <SapField label="Purchasing Group" value="001" width="w-20" />
            <SapField label="Order Unit" value="EA" width="w-20" />
            <SapField label="Supplier" value={material.type === 'FG' ? '—' : (editable && sup ? form.supplierId : view.displaySupplier)} readOnly={!(editable && sup)} options={state.suppliers.map((s) => ({ value: s.id, label: s.realName }))} onChange={(v) => setForm({ ...form, supplierId: v })} mono={!sup} width="w-72" />
            <SapField label="Autom. PO" value="No" mono={false} width="w-20" />
            <SapField label="1st Reminder/Exped." value="0" uom="days" width="w-20" />
            <SapField label="Underdel. Tolerance" value="0.0" uom="percent" width="w-20" />
            <SapField label="2nd Reminder/Exped." value="0" uom="days" width="w-20" />
            <SapField label="Overdeliv. Tolerance" value="0.0" uom="percent" width="w-20" />
          </SapGroup>
        )}

        {tab === 'mrp' && (
          <SapGroup title="MRP Procedure & Lot-Size Data">
            <SapField label="MRP Type" value="PD" width="w-16" />
            <SapField label="MRP Controller" value="001" width="w-16" />
            <SapField label="Lot Sizing Procedure" value="EX  Lot-for-lot" />
            <SapField label="Procurement Type" value={material.type === 'FG' ? 'E  In-house production' : 'F  External procurement'} />
            <SapField label="Safety Stock" value="0" width="w-24" align="right" />
            <SapField label="Planning Time Fence" value="0" width="w-24" />
          </SapGroup>
        )}

        {tab === 'accounting' && (
          <SapGroup title="Valuation Data">
            <SapField label="Valuation Class" value={material.type === 'FG' ? '7920' : '3000'} width="w-20" />
            <SapField label="Price Control" value="S  Standard price" />
            <SapField label="Standard Price (real)" value={cost ? (editable ? form.price : material.price.toFixed(2)) : MASK} readOnly={!(editable && cost)} onChange={(v) => setForm({ ...form, price: v })} uom="USD" width="w-28" />
            <SapField label="Price Unit" value="1" width="w-16" />
            <SapField label="SAP Standard Price" value={PLACEHOLDER_PRICE.toFixed(2)} uom="USD (placeholder)" width="w-28" />
            <SapField label="Currency" value="USD" width="w-20" />
          </SapGroup>
        )}

        {tab === 'costing' && (
          <SapGroup title="Costing Data">
            <SapField label="Do Not Cost" value="No" mono={false} width="w-16" />
            <SapField label="With Qty Structure" value="Yes" mono={false} width="w-16" />
            <SapField label="Costing Lot Size" value="100" width="w-24" />
            <SapField label="Variance Key" value="000001" width="w-24" />
            <SapField label="Origin Group" value="" width="w-24" />
            <SapField label="Overhead Group" value="FS01" width="w-24" />
          </SapGroup>
        )}

        {tab === 'token' && (
          <SapGroup title="Formula Shield — Tokenization">
            <SapField label="Real Material Code" value={ing ? material.realCode : MASK} />
            <SapField label="Dummy SAP Material" value={material.sapCode} />
            <SapField label="Real Material Name" value={ing ? material.realName : MASK} mono={false} width="w-80" />
            <SapField label="Dummy Description" value={material.sapDescription} width="w-64" />
            <SapField label="Sensitivity Level" value={ing ? material.sensitivity : MASK} mono={false} />
            <SapField label="Mapping Status" value={(state.tokenMappings.find((t) => t.dummySapMaterialCode === material.sapCode) || {}).mappingStatus || 'Pending'} mono={false} />
            <SapField label="Lock Status" value={(state.tokenMappings.find((t) => t.dummySapMaterialCode === material.sapCode) || {}).lockStatus || 'Unlocked'} mono={false} />
            <SapSpan>
              <div className="mt-1 flex items-center gap-2 rounded-[2px] border border-warn-line bg-warn-bg px-2 py-1.5 text-[11.5px] text-amberacc">
                <KeyRound size={12} />
                {ing
                  ? 'Real ↔ dummy mapping is held in the Token Mapping Registry and never leaves Formula Shield.'
                  : 'Real identity withheld — this role receives the tokenized record only.'}
              </div>
            </SapSpan>
          </SapGroup>
        )}
      </SapTransaction>
    </div>
  );
}
