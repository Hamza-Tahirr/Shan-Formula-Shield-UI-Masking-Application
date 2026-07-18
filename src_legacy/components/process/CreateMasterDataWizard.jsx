// =============================================================
// Create Master Data Wizard — SAP-style sequential creation
//   Step 1: Create Material   (MM01-style)   → generates FG code
//   Step 2: Create BOM         (CS01-style)   → locked until Step 1 saved
//   Step 3: Create Routing     (C201-style)   → locked until Step 2 saved
//   Step 4: Factorization                    → locked until Step 3 saved
//   Step 5: Validate & Approve               → locked until Step 4 saved
//   Step 6: Publish to SAP                   → locked until Step 5 done
// Each step has its own Save button. Future steps grey out until
// the current one is committed.
// =============================================================
import { useState, useMemo, useEffect } from 'react';
import {
  FlaskConical, Layers, ListChecks, Calculator, ShieldCheck, UploadCloud,
  Plus, Trash2, Lock, CheckCircle2, Save, Sparkles, ArrowRight, AlertCircle,
  Database, Factory, KeyRound, FileSpreadsheet, Download, FileKey,
} from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import SensitivityChip from '../common/SensitivityChip';
import StatusPill from '../common/StatusPill';
import FactorizationPanel from './FactorizationPanel';
import ApprovalChecklist from './ApprovalChecklist';
import SapDummyPayloadPreview from './SapDummyPayloadPreview';
import {
  SAP_MATERIAL_TYPES, SAP_MRP_TYPES, SAP_PROCUREMENT_TYPES, SAP_BOM_USAGE,
  SAP_BOM_STATUS, SAP_CONTROL_KEYS, SAP_VALUATION_CLASSES, SAP_PLANTS,
  SAP_DIVISIONS, SAP_MATERIAL_GROUPS, SAP_WORK_CENTERS, SAP_STORAGE_LOCS,
  DEFAULT_FG_SAP_MASTER, DEFAULT_INGREDIENT_SAP_MASTER, DEFAULT_OPERATION_SAP_MASTER,
} from '../../data/mockData';
import { addAuditLog } from '../../utils/audit';
import {
  buildFactorizationMap, FACTOR_TYPES, validateNoRealDataLeakage, buildModelAPublishPayload,
} from '../../utils/factorizationEngine';
import {
  canCreateMaterial, canCreateBom, canCreateRouting, canAssignFactorization,
  canPublishToSap, canExportDummyHandoff, canExportRestrictedMapping,
} from '../../utils/security';
import { downloadSapDummyHandoff, downloadRestrictedMapping } from '../../utils/excelExporter';

const STEPS = [
  { n: 1, label: 'Create Material',  icon: FlaskConical, sapTx: 'MM01' },
  { n: 2, label: 'Create BOM',        icon: Layers,        sapTx: 'CS01' },
  { n: 3, label: 'Create Routing',    icon: ListChecks,    sapTx: 'C201' },
  { n: 4, label: 'Factorization',     icon: Calculator,    sapTx: 'Portal' },
  { n: 5, label: 'Validate & Approve',icon: ShieldCheck,   sapTx: 'Portal' },
  { n: 6, label: 'Publish to SAP',    icon: UploadCloud,   sapTx: 'Migration' },
];

const EMPTY_DRAFT = () => ({
  id:                null,
  code:              null,
  name:              '',
  category:          'Spice Blend',
  sensitivity:       'Restricted',
  version:           'v0.1',
  status:            'Draft',
  createdBy:         '',
  createdAt:         null,
  realCost:          0,
  placeholderCost:   0,
  sapMaster:         { ...DEFAULT_FG_SAP_MASTER },
  ingredients:       [],
  operations:        [],
  dummyMaterialCode: null,
});

export default function CreateMasterDataWizard({ currentUser, recipesCount = 0, onCommit, onAddToast }) {
  const role = currentUser.role;
  const [activeStep, setActiveStep] = useState(1);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [savedSteps, setSavedSteps] = useState({}); // { 1: true, 2: true, ... }
  const [factorMappings, setFactorMappings] = useState(null);
  const [factorLocked, setFactorLocked] = useState(false);
  const [approvals, setApprovals] = useState([]);

  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  // ---------- Step 1 — Create Material ----------
  const saveMaterial = () => {
    if (!canCreateMaterial(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Only R&D / Admin can create material.' });
    if (!draft.name.trim()) return onAddToast({ type: 'warning', title: 'Name required', message: 'Enter the real material name first.' });

    const seq = recipesCount + Object.keys(savedSteps).length + 1;
    const code = `FG-NEW-${String(seq).padStart(3, '0')}`;
    const id = `r_draft_${Date.now()}`;
    const dummy = `REF_FG_X7G9_${String(seq).padStart(3, '0')}`;
    const dummyDesc = `Finished Product Ref ${String(seq).padStart(3, '0')}`;

    setDraft((d) => ({
      ...d,
      id, code,
      dummyMaterialCode: dummy,
      dummyMaterialDesc: dummyDesc,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString().slice(0, 10),
    }));
    setSavedSteps((s) => ({ ...s, 1: true }));
    log({ module: 'Model A Flow', action: 'Material created in portal', objectId: id, sensitive: true, details: `Real "${draft.name}" → Dummy ${dummy}` });
    onAddToast({ type: 'success', title: 'Material created (MM01)', message: `${code} created · dummy ${dummy} generated. Step 2 unlocked.` });
    setActiveStep(2);
  };

  // ---------- Step 2 — Create BOM ----------
  const [newBomRow, setNewBomRow] = useState(emptyBomRow());
  function emptyBomRow() {
    return { name: '', qty: '', uom: 'KG', purpose: '', supplier: '', sensitivity: 'Normal', sap: { ...DEFAULT_INGREDIENT_SAP_MASTER } };
  }
  const addBomComponent = () => {
    if (!newBomRow.name.trim() || !newBomRow.qty) return onAddToast({ type: 'warning', title: 'Incomplete row', message: 'Name and quantity are required.' });
    const idx = draft.ingredients.length;
    const dummy = `REF_X7G9_${String(idx + 1).padStart(3, '0')}`;
    const newIng = {
      id: `i_draft_${Date.now()}_${idx}`,
      step: '0010',
      name: newBomRow.name,
      qty: Number(newBomRow.qty),
      uom: newBomRow.uom,
      purpose: newBomRow.purpose,
      supplier: newBomRow.supplier || 'Confidential Supplier',
      supplierCode: `SUPP_NEW${idx + 1}`,
      sensitivity: newBomRow.sensitivity,
      dummyMaterial: dummy,
      dummyQty: 1,
      dummyUom: 'EA',
      sapMaster: newBomRow.sap,
    };
    setDraft((d) => ({ ...d, ingredients: [...d.ingredients, newIng] }));
    setNewBomRow(emptyBomRow());
    log({ module: 'Model A Flow', action: 'BOM component added', objectId: draft.id, sensitive: true, details: `${newIng.name} (${newIng.qty} ${newIng.uom}) → ${dummy}` });
  };
  const removeBomComponent = (i) => {
    setDraft((d) => ({ ...d, ingredients: d.ingredients.filter((_, idx) => idx !== i) }));
  };
  const saveBom = () => {
    if (!canCreateBom(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Only R&D / Admin can save BOM.' });
    if (draft.ingredients.length === 0) return onAddToast({ type: 'warning', title: 'BOM is empty', message: 'Add at least 1 component before saving.' });
    setSavedSteps((s) => ({ ...s, 2: true }));
    log({ module: 'Model A Flow', action: 'BOM saved', objectId: draft.id, sensitive: true, details: `${draft.ingredients.length} components against ${draft.code}` });
    onAddToast({ type: 'success', title: 'BOM saved (CS01)', message: `${draft.ingredients.length} components attached to ${draft.code}. Step 3 unlocked.` });
    setActiveStep(3);
  };

  // ---------- Step 3 — Create Routing ----------
  const [newOpRow, setNewOpRow] = useState(emptyOpRow());
  function emptyOpRow() {
    return { op: '', step: '', time: '5 min', temp: '24°C', speed: '60 RPM', sop: 'SOP-NEW-01', sensitivity: 'Normal', sap: { ...DEFAULT_OPERATION_SAP_MASTER } };
  }
  const addOperation = () => {
    if (!newOpRow.step.trim()) return onAddToast({ type: 'warning', title: 'Step required', message: 'Enter the real operation description.' });
    const idx = draft.operations.length;
    const opNum = newOpRow.op || String((idx + 1) * 10).padStart(4, '0');
    const newOp = { ...newOpRow, op: opNum, sapMaster: newOpRow.sap };
    delete newOp.sap;
    setDraft((d) => ({ ...d, operations: [...d.operations, newOp] }));
    setNewOpRow({ ...emptyOpRow(), op: String((idx + 2) * 10).padStart(4, '0') });
    log({ module: 'Model A Flow', action: 'Operation added', objectId: draft.id, sensitive: true, details: `${opNum} — ${newOp.step}` });
  };
  const removeOp = (i) => setDraft((d) => ({ ...d, operations: d.operations.filter((_, idx) => idx !== i) }));
  const saveRouting = () => {
    if (!canCreateRouting(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Only R&D / QA / Admin can save routing.' });
    if (draft.operations.length === 0) return onAddToast({ type: 'warning', title: 'Routing empty', message: 'Add at least 1 operation.' });
    setSavedSteps((s) => ({ ...s, 3: true }));
    log({ module: 'Model A Flow', action: 'Routing saved', objectId: draft.id, sensitive: true, details: `${draft.operations.length} operations on ${draft.code}` });
    onAddToast({ type: 'success', title: 'Routing saved (C201)', message: `${draft.operations.length} operations attached. Step 4 unlocked.` });
    setActiveStep(4);
  };

  // ---------- Step 4 — Factorization ----------
  const effectiveMap = useMemo(
    () => factorMappings || (savedSteps[2] ? buildFactorizationMap(draft, FACTOR_TYPES.FIXED_ONE_EA) : []),
    [factorMappings, draft, savedSteps],
  );
  const saveFactorization = () => {
    if (!canAssignFactorization(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: '' });
    if (effectiveMap.length === 0) return onAddToast({ type: 'warning', title: 'No mapping', message: 'BOM must be saved before factorization.' });
    setSavedSteps((s) => ({ ...s, 4: true }));
    setFactorLocked(true);
    log({ module: 'Model A Flow', action: 'Factorization saved', objectId: draft.id, sensitive: true, details: `${effectiveMap.length} mappings locked` });
    onAddToast({ type: 'success', title: 'Factorization saved', message: `Mapping locked. Step 5 unlocked.` });
    setActiveStep(5);
  };

  // ---------- Step 5 — Validate & Approve ----------
  const sapPayload = useMemo(
    () => savedSteps[3]
      ? buildModelAPublishPayload({
          material: { dummySapMaterial: draft.dummyMaterialCode, dummySapDescription: draft.dummyMaterialDesc, sapMaster: draft.sapMaster },
          factorizationMap: effectiveMap,
          routing: draft.operations,
        })
      : null,
    [draft, effectiveMap, savedSteps],
  );
  const leakage = useMemo(() => sapPayload ? validateNoRealDataLeakage(sapPayload, draft) : { safe: true, violations: [], checkedAt: null }, [sapPayload, draft]);

  const checks = {
    material:      !!savedSteps[1],
    bom:           !!savedSteps[2],
    routing:       !!savedSteps[3],
    factorization: !!savedSteps[4],
    token:         !!savedSteps[4],
    leakage:       leakage.safe,
    audit:         true,
  };

  const signAs = (signRole) => {
    if (signRole !== role) return onAddToast({ type: 'warning', title: 'Switch role', message: `Switch to ${signRole} top bar pe.` });
    if (approvals.find((a) => a.role === signRole)) return;
    const next = [...approvals, { role: signRole, user: currentUser.name, decision: 'Approved', at: new Date().toISOString().slice(0, 16).replace('T', ' '), comments: 'Signed in wizard' }];
    setApprovals(next);
    log({ module: 'Model A Flow', action: 'Approval captured', objectId: draft.id, sensitive: false, details: `${signRole} approved ${draft.code}` });
    onAddToast({ type: 'success', title: 'Approval captured', message: `Signed as ${signRole}.` });
    if (next.length === 3 && leakage.safe) {
      setSavedSteps((s) => ({ ...s, 5: true }));
      setTimeout(() => setActiveStep(6), 300);
    }
  };

  // ---------- Step 6 — Publish ----------
  const publish = () => {
    if (!canPublishToSap(role)) return onAddToast({ type: 'warning', title: 'Admin only', message: 'Publish requires Admin.' });
    if (!leakage.safe) return onAddToast({ type: 'error', title: 'Blocked', message: 'Leakage violation present.' });
    if (approvals.length < 3) return onAddToast({ type: 'warning', title: 'Approvals incomplete', message: '3 sign-offs required.' });

    const finalRecipe = {
      ...draft,
      status:           'Published',
      published:        true,
      lastUpdated:      new Date().toISOString().slice(0, 10),
      effectiveDate:    new Date().toISOString().slice(0, 10),
      approvedBy:       'Triple sign-off',
      version:          'v1.0',
      realCost:         draft.ingredients.reduce((s, ing) => s + (ing.qty * (ing.sensitivity === 'Critical' ? 100 : 25)), 0).toFixed(2) * 1,
      placeholderCost:  100,
    };
    onCommit(finalRecipe);
    setSavedSteps((s) => ({ ...s, 6: true }));
    log({ module: 'Model A Flow', action: 'Published to SAP', objectId: finalRecipe.id, sensitive: false, details: `Dummy payload for ${finalRecipe.code} published` });
    onAddToast({ type: 'success', title: 'Published to SAP', message: `${finalRecipe.code} is now in portal master + SAP dummy data.` });
  };

  const handleDummyExport = () => {
    if (!canExportDummyHandoff(role)) return;
    downloadSapDummyHandoff(draft, leakage.safe ? 'CLEAN' : 'VIOLATIONS_PRESENT');
    log({ module: 'Model A Flow', action: 'SAP dummy handoff exported', objectId: draft.id, sensitive: false, details: '7-sheet workbook (SAP-safe)' });
    onAddToast({ type: 'success', title: 'SAP dummy handoff downloaded', message: '' });
  };
  const handleRestrictedExport = () => {
    if (!canExportRestrictedMapping(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Restricted export portal-side only.' });
    downloadRestrictedMapping(draft, null, leakage.safe ? 'CLEAN' : 'VIOLATIONS_PRESENT');
    log({ module: 'Model A Flow', action: 'Restricted mapping exported', objectId: draft.id, sensitive: true, details: 'Confidential real <-> dummy mapping' });
    onAddToast({ type: 'success', title: 'Restricted mapping downloaded', message: '' });
  };

  const reset = () => {
    setDraft(EMPTY_DRAFT());
    setSavedSteps({});
    setFactorMappings(null);
    setFactorLocked(false);
    setApprovals([]);
    setActiveStep(1);
    onAddToast({ type: 'info', title: 'Wizard reset', message: 'Start a fresh master data creation.' });
  };

  const isLocked = (step) => {
    if (step === 1) return false;
    return !savedSteps[step - 1];
  };

  return (
    <div className="space-y-4">
      {/* Progress strip */}
      <div className="rounded-xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-indigo-500/5 p-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-blue-300" />
            </div>
            <div>
              <p className="text-[13px] font-bold text-white leading-tight">Create New Master Data — SAP-Style Sequential</p>
              <p className="text-[10.5px] text-slate-400 leading-tight">MM01 → CS01 → C201 → Factorize → Approve → Publish (each step locked until previous saved)</p>
            </div>
          </div>
          {savedSteps[1] && (
            <div className="flex items-center gap-2 text-[11.5px]">
              <span className="text-slate-400">Material:</span>
              <code className="text-emerald-300 font-mono">{draft.code}</code>
              <span className="text-slate-500">·</span>
              <code className="text-blue-300 font-mono">{draft.dummyMaterialCode}</code>
              <Button variant="ghost" size="sm" onClick={reset}>Reset wizard</Button>
            </div>
          )}
        </div>

        {/* Step strip */}
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {STEPS.map((s) => {
            const isActive = activeStep === s.n;
            const isDone = !!savedSteps[s.n];
            const locked = isLocked(s.n);
            const Icon = s.icon;
            return (
              <button
                key={s.n}
                onClick={() => !locked && setActiveStep(s.n)}
                disabled={locked}
                className={`text-left rounded-lg border px-2 py-2 transition ${
                  isActive
                    ? 'border-blue-400/70 bg-blue-500/15 shadow-md shadow-blue-500/20'
                    : isDone
                      ? 'border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/15'
                      : locked
                        ? 'border-slate-800 bg-slate-900/30 opacity-50 cursor-not-allowed'
                        : 'border-slate-800 bg-slate-900/40 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-1 mb-0.5">
                  <span className={`text-[10px] font-bold ${isDone ? 'text-emerald-300' : isActive ? 'text-blue-300' : 'text-slate-500'}`}>
                    {isDone ? '✓' : s.n}
                  </span>
                  {locked && <Lock className="w-3 h-3 text-slate-500" />}
                  <Icon className="w-3 h-3 text-slate-500" />
                </div>
                <p className={`text-[11px] font-semibold leading-tight ${isDone ? 'text-emerald-200' : isActive ? 'text-white' : 'text-slate-400'}`}>{s.label}</p>
                <p className="text-[9.5px] text-slate-500 mt-0.5">{s.sapTx}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step content */}
      {activeStep === 1 && (
        <Step1Material draft={draft} setDraft={setDraft} onSave={saveMaterial} saved={savedSteps[1]} role={role} />
      )}
      {activeStep === 2 && (
        <Step2Bom
          draft={draft}
          newRow={newBomRow}
          setNewRow={setNewBomRow}
          onAdd={addBomComponent}
          onRemove={removeBomComponent}
          onSave={saveBom}
          saved={savedSteps[2]}
          role={role}
        />
      )}
      {activeStep === 3 && (
        <Step3Routing
          draft={draft}
          newRow={newOpRow}
          setNewRow={setNewOpRow}
          onAdd={addOperation}
          onRemove={removeOp}
          onSave={saveRouting}
          saved={savedSteps[3]}
          role={role}
        />
      )}
      {activeStep === 4 && (
        <div className="space-y-3">
          <FactorizationPanel
            recipe={draft}
            role={role}
            mappings={effectiveMap}
            onMappingsChange={setFactorMappings}
            onAddToast={onAddToast}
            locked={factorLocked}
            onLockToggle={() => setFactorLocked((v) => !v)}
          />
          <div className="flex justify-end">
            <Button variant="emerald" icon={Save} onClick={saveFactorization} disabled={!!savedSteps[4]}>
              {savedSteps[4] ? 'Factorization Saved ✓' : 'Save Factorization & Lock'}
            </Button>
          </div>
        </div>
      )}
      {activeStep === 5 && (
        <ApprovalChecklist
          checks={checks}
          approvals={approvals}
          validation={leakage}
          currentRole={role}
          onSignAs={signAs}
          onAddToast={onAddToast}
          onRunLeakScan={() => onAddToast({ type: leakage.safe ? 'success' : 'error', title: 'Leakage scan', message: leakage.safe ? 'Clean' : `${leakage.violations.length} violations` })}
        />
      )}
      {activeStep === 6 && (
        <div className="space-y-3">
          <SapDummyPayloadPreview payload={sapPayload} />
          <Card title="Publish & Excel Handoff">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Button variant="primary" icon={UploadCloud} onClick={publish} disabled={!canPublishToSap(role) || !leakage.safe || approvals.length < 3 || savedSteps[6]}>
                {savedSteps[6] ? 'Published ✓' : 'Publish Dummy Master Data to SAP'}
              </Button>
              <Button variant="emerald" icon={Download} onClick={handleDummyExport}>Export SAP Dummy Handoff</Button>
              <Button variant="ghost" icon={FileKey} onClick={handleRestrictedExport} disabled={!canExportRestrictedMapping(role)}>Export Restricted Mapping</Button>
            </div>
            {savedSteps[6] && (
              <div className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[12px] text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5" />
                <div>
                  <p className="font-semibold">{draft.code} ({draft.name}) published successfully.</p>
                  <p className="text-emerald-300/80 text-[11px]">Real master data stays in portal. Dummy master data ({draft.dummyMaterialCode}) is now in SAP. Reset wizard to create another.</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Bottom nav */}
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => setActiveStep(Math.max(1, activeStep - 1))} disabled={activeStep === 1}>← Back</Button>
        <p className="text-[11px] text-slate-500">Step {activeStep} of 6 · SAP Tx ref: {STEPS[activeStep - 1].sapTx}</p>
        <Button
          variant="primary"
          icon={ArrowRight}
          onClick={() => !isLocked(activeStep + 1) && setActiveStep(Math.min(6, activeStep + 1))}
          disabled={activeStep === 6 || isLocked(activeStep + 1)}
        >
          {isLocked(activeStep + 1) ? <><Lock className="w-3 h-3 mr-1" /> Save current step first</> : 'Next'}
        </Button>
      </div>
    </div>
  );
}

// ============================================================
// Step 1 — Material Creation Form (MM01-style)
// ============================================================
function Step1Material({ draft, setDraft, onSave, saved, role }) {
  const upd = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const updSap = (k, v) => setDraft((d) => ({ ...d, sapMaster: { ...d.sapMaster, [k]: v } }));

  return (
    <Card
      title="Step 1 — Create Material (MM01-style)"
      subtitle="First SAP transaction. Real material captured in portal; dummy FG code auto-generated for SAP."
      icon={FlaskConical}
      actions={
        saved
          ? <Badge color="emerald" icon={CheckCircle2}>Material created</Badge>
          : <Badge color="amber">Pending save</Badge>
      }
    >
      <div className="space-y-3">
        {/* Generated codes preview */}
        {saved && (
          <div className="grid sm:grid-cols-2 gap-2">
            <div className="px-3 py-2.5 rounded-xl border border-blue-500/30 bg-blue-500/10">
              <p className="text-[10px] uppercase tracking-wider text-blue-300 font-bold mb-1">Portal · Real FG Code</p>
              <code className="text-[14px] text-white font-mono">{draft.code}</code>
              <p className="text-[11px] text-slate-300 mt-0.5">{draft.name}</p>
            </div>
            <div className="px-3 py-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
              <p className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold mb-1">SAP · Dummy FG Code</p>
              <code className="text-[14px] text-white font-mono">{draft.dummyMaterialCode}</code>
              <p className="text-[11px] text-slate-300 mt-0.5">{draft.dummyMaterialDesc}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <SectionTitle>Real Material Master (Portal)</SectionTitle>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <FormInput label="Real Material Name" value={draft.name} onChange={(v) => upd('name', v)} placeholder="e.g. Spicy Snack Premium" disabled={saved} />
          <FormSelect label="Product Category" value={draft.category} onChange={(v) => upd('category', v)} disabled={saved} options={[
            { code: 'Spice Blend', label: 'Spice Blend' },
            { code: 'Beverage', label: 'Beverage' },
            { code: 'Nutraceutical', label: 'Nutraceutical' },
            { code: 'Pharmaceutical', label: 'Pharmaceutical' },
            { code: 'Bakery', label: 'Bakery' },
          ]} />
          <FormSelect label="Sensitivity" value={draft.sensitivity} onChange={(v) => upd('sensitivity', v)} disabled={saved} options={[
            { code: 'Normal', label: 'Normal' },
            { code: 'Restricted', label: 'Restricted' },
            { code: 'Critical', label: 'Critical' },
          ]} />
          <FormInput label="Version" value={draft.version} onChange={(v) => upd('version', v)} disabled={saved} />
        </div>

        <SectionTitle>SAP Master Data Defaults (Material Master)</SectionTitle>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <FormSelect label="Material Type" value={draft.sapMaster.materialType} onChange={(v) => updSap('materialType', v)} disabled={saved} options={SAP_MATERIAL_TYPES} />
          <FormSelect label="Material Group" value={draft.sapMaster.materialGroup} onChange={(v) => updSap('materialGroup', v)} disabled={saved} options={SAP_MATERIAL_GROUPS} />
          <FormSelect label="Division" value={draft.sapMaster.division} onChange={(v) => updSap('division', v)} disabled={saved} options={SAP_DIVISIONS} />
          <FormSelect label="Plant" value={draft.sapMaster.plant} onChange={(v) => updSap('plant', v)} disabled={saved} options={SAP_PLANTS} />
          <FormInput label="Base UoM" value={draft.sapMaster.baseUom} onChange={(v) => updSap('baseUom', v)} disabled={saved} />
          <FormSelect label="MRP Type" value={draft.sapMaster.mrpType} onChange={(v) => updSap('mrpType', v)} disabled={saved} options={SAP_MRP_TYPES} />
          <FormSelect label="Procurement Type" value={draft.sapMaster.procurementType} onChange={(v) => updSap('procurementType', v)} disabled={saved} options={SAP_PROCUREMENT_TYPES} />
          <FormSelect label="Valuation Class" value={draft.sapMaster.valuationClass} onChange={(v) => updSap('valuationClass', v)} disabled={saved} options={SAP_VALUATION_CLASSES} />
          <FormSelect label="Storage Location" value={draft.sapMaster.storageLocation} onChange={(v) => updSap('storageLocation', v)} disabled={saved} options={SAP_STORAGE_LOCS} />
        </div>

        <div className="flex justify-end pt-1">
          <Button variant="emerald" icon={saved ? CheckCircle2 : Save} onClick={onSave} disabled={saved || !canCreateMaterial(role)}>
            {saved ? 'Material Created — proceed to Step 2 →' : 'Create Material'}
          </Button>
        </div>

        {!saved && (
          <div className="px-3 py-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-[11px] text-blue-200 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 mt-0.5" />
            <span>Click <strong>Create Material</strong> to commit. FG code (FS-... portal) and dummy SAP code (REF_FG_...) will be auto-generated. Then Step 2 (Create BOM) unlocks.</span>
          </div>
        )}
      </div>
    </Card>
  );
}

// ============================================================
// Step 2 — BOM Creation (CS01-style)
// ============================================================
function Step2Bom({ draft, newRow, setNewRow, onAdd, onRemove, onSave, saved, role }) {
  const set = (k, v) => setNewRow((r) => ({ ...r, [k]: v }));
  return (
    <Card
      title="Step 2 — Create BOM (CS01-style)"
      subtitle={`Add components against material ${draft.code}. SAP gets all components as 1 EA with dummy codes.`}
      icon={Layers}
      actions={saved ? <Badge color="emerald" icon={CheckCircle2}>BOM saved · {draft.ingredients.length} items</Badge> : <Badge color="amber">{draft.ingredients.length} added · pending save</Badge>}
    >
      <div className="space-y-3">
        {/* Material reference card */}
        <div className="px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center gap-3 text-[11.5px]">
          <Database className="w-4 h-4 text-blue-300" />
          <span className="text-slate-400">Header Material:</span>
          <code className="text-emerald-300 font-mono">{draft.code}</code>
          <span className="text-slate-500">→</span>
          <code className="text-blue-300 font-mono">{draft.dummyMaterialCode}</code>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">{draft.name}</span>
        </div>

        {/* Add component form */}
        {!saved && (
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-3">
            <p className="text-[11px] uppercase tracking-wider text-blue-300 font-semibold mb-2">Add Component (Real Data → Auto-Generates Dummy)</p>
            <div className="grid sm:grid-cols-3 lg:grid-cols-7 gap-2 mb-2">
              <FormInput label="Real Name" value={newRow.name} onChange={(v) => set('name', v)} placeholder="e.g. Red Chili Powder" />
              <FormInput label="Real Qty" value={newRow.qty} onChange={(v) => set('qty', v)} type="number" placeholder="0" />
              <FormInput label="UoM" value={newRow.uom} onChange={(v) => set('uom', v)} />
              <FormInput label="Purpose" value={newRow.purpose} onChange={(v) => set('purpose', v)} placeholder="e.g. Base Spice" />
              <FormInput label="Real Supplier" value={newRow.supplier} onChange={(v) => set('supplier', v)} placeholder="optional" />
              <FormSelect label="Sensitivity" value={newRow.sensitivity} onChange={(v) => set('sensitivity', v)} options={[{ code: 'Normal', label: 'Normal' }, { code: 'Restricted', label: 'Restricted' }, { code: 'Critical', label: 'Critical' }]} />
              <FormSelect label="SAP Mat. Type" value={newRow.sap.materialType} onChange={(v) => set('sap', { ...newRow.sap, materialType: v })} options={SAP_MATERIAL_TYPES.filter((m) => ['ROH','HALB','HIBE','VERP'].includes(m.code))} />
            </div>
            <div className="flex justify-end">
              <Button variant="primary" icon={Plus} size="sm" onClick={onAdd}>Add Component</Button>
            </div>
          </div>
        )}

        {/* BOM table */}
        {draft.ingredients.length === 0 ? (
          <div className="px-4 py-6 text-center text-[12px] text-slate-500 border border-slate-800 rounded-lg">No components yet. Add at least 1 to save BOM.</div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-2.5">
              <p className="text-[10.5px] uppercase tracking-wider text-blue-300 font-bold mb-1.5">Portal — Real BOM</p>
              <table className="w-full text-[11px]">
                <thead className="text-slate-500"><tr><th className="text-left py-0.5">Component</th><th className="text-right">Real Qty</th><th className="text-left pl-2">Sup.</th><th></th></tr></thead>
                <tbody>
                  {draft.ingredients.map((ing, i) => (
                    <tr key={i} className="border-t border-slate-800/60">
                      <td className="py-1 text-white font-medium">{ing.name}</td>
                      <td className="text-right text-emerald-200">{ing.qty} {ing.uom}</td>
                      <td className="pl-2 text-slate-400 text-[10.5px]">{ing.supplier.slice(0, 14)}</td>
                      <td className="text-right">{!saved && <button onClick={() => onRemove(i)} className="text-red-300 hover:text-red-200"><Trash2 className="w-3 h-3" /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-2.5">
              <p className="text-[10.5px] uppercase tracking-wider text-emerald-300 font-bold mb-1.5">SAP — Dummy BOM (auto)</p>
              <table className="w-full text-[11px]">
                <thead className="text-slate-500"><tr><th className="text-left py-0.5">Pos</th><th className="text-left">Dummy Code</th><th className="text-right">Qty</th><th className="text-left pl-1">UoM</th></tr></thead>
                <tbody>
                  {draft.ingredients.map((ing, i) => (
                    <tr key={i} className="border-t border-slate-800/60">
                      <td className="py-1 font-mono text-purple-300">{String((i + 1) * 10).padStart(4, '0')}</td>
                      <td className="font-mono text-emerald-300">{ing.dummyMaterial}</td>
                      <td className="text-right text-amber-300 font-mono font-bold">1</td>
                      <td className="pl-1 text-slate-300">EA</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="emerald" icon={saved ? CheckCircle2 : Save} onClick={onSave} disabled={saved || draft.ingredients.length === 0}>
            {saved ? 'BOM Saved — proceed to Step 3 →' : `Save BOM (${draft.ingredients.length} items)`}
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ============================================================
// Step 3 — Routing/Master Recipe Creation (C201-style)
// ============================================================
function Step3Routing({ draft, newRow, setNewRow, onAdd, onRemove, onSave, saved, role }) {
  const set = (k, v) => setNewRow((r) => ({ ...r, [k]: v }));
  useEffect(() => {
    if (!newRow.op && draft.operations.length > 0) {
      setNewRow((r) => ({ ...r, op: String((draft.operations.length + 1) * 10).padStart(4, '0') }));
    } else if (!newRow.op) {
      setNewRow((r) => ({ ...r, op: '0010' }));
    }
    // eslint-disable-next-line
  }, [draft.operations.length]);
  return (
    <Card
      title="Step 3 — Create Routing / Master Recipe (C201-style)"
      subtitle={`Add operations against ${draft.code}. SAP only sees generic operation text.`}
      icon={ListChecks}
      actions={saved ? <Badge color="emerald" icon={CheckCircle2}>Routing saved · {draft.operations.length} ops</Badge> : <Badge color="amber">{draft.operations.length} ops · pending save</Badge>}
    >
      <div className="space-y-3">
        {/* Material + BOM reference */}
        <div className="px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center gap-3 text-[11.5px]">
          <Factory className="w-4 h-4 text-purple-300" />
          <span className="text-slate-400">Recipe Group:</span>
          <code className="text-purple-300 font-mono">RG_{draft.code?.replace('FG-', '').replace(/-/g, '_') || 'NEW'}/01</code>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">{draft.ingredients.length} components linked from BOM</span>
        </div>

        {/* Add operation form */}
        {!saved && (
          <div className="rounded-xl border border-purple-500/30 bg-purple-500/5 p-3">
            <p className="text-[11px] uppercase tracking-wider text-purple-300 font-semibold mb-2">Add Operation</p>
            <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-2">
              <FormInput label="Op Number" value={newRow.op} onChange={(v) => set('op', v)} />
              <div className="lg:col-span-2">
                <FormInput label="Real Operation Step" value={newRow.step} onChange={(v) => set('step', v)} placeholder="e.g. Add Secret Spice X7 and mix 18 min" />
              </div>
              <FormInput label="Time" value={newRow.time} onChange={(v) => set('time', v)} />
              <FormInput label="Temp" value={newRow.temp} onChange={(v) => set('temp', v)} />
              <FormInput label="Mix Speed" value={newRow.speed} onChange={(v) => set('speed', v)} />
              <FormInput label="SOP Ref" value={newRow.sop} onChange={(v) => set('sop', v)} />
              <FormSelect label="SAP Work Center" value={newRow.sap.workCenter} onChange={(v) => set('sap', { ...newRow.sap, workCenter: v })} options={SAP_WORK_CENTERS} />
              <FormSelect label="SAP Control Key" value={newRow.sap.controlKey} onChange={(v) => set('sap', { ...newRow.sap, controlKey: v })} options={SAP_CONTROL_KEYS} />
            </div>
            <div className="flex justify-end">
              <Button variant="primary" icon={Plus} size="sm" onClick={onAdd}>Add Operation</Button>
            </div>
          </div>
        )}

        {/* Routing table */}
        {draft.operations.length === 0 ? (
          <div className="px-4 py-6 text-center text-[12px] text-slate-500 border border-slate-800 rounded-lg">No operations yet. Add at least 1 to save routing.</div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-2.5">
              <p className="text-[10.5px] uppercase tracking-wider text-blue-300 font-bold mb-1.5">Portal — Real Routing</p>
              <table className="w-full text-[11px]">
                <thead className="text-slate-500"><tr><th className="text-left py-0.5">Op</th><th className="text-left">Step</th><th className="text-right">Time</th><th></th></tr></thead>
                <tbody>
                  {draft.operations.map((op, i) => (
                    <tr key={i} className="border-t border-slate-800/60">
                      <td className="py-1 font-mono text-purple-300">{op.op}</td>
                      <td className="text-white">{op.step}</td>
                      <td className="text-right text-emerald-200">{op.time}</td>
                      <td className="text-right">{!saved && <button onClick={() => onRemove(i)} className="text-red-300 hover:text-red-200"><Trash2 className="w-3 h-3" /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-2.5">
              <p className="text-[10.5px] uppercase tracking-wider text-emerald-300 font-bold mb-1.5">SAP — Generic Routing (auto)</p>
              <table className="w-full text-[11px]">
                <thead className="text-slate-500"><tr><th className="text-left py-0.5">Op</th><th className="text-left">Generic Text</th><th className="text-left">Ctrl</th><th className="text-left">Work Ctr</th></tr></thead>
                <tbody>
                  {draft.operations.map((op, i) => (
                    <tr key={i} className="border-t border-slate-800/60">
                      <td className="py-1 font-mono text-purple-300">{op.op}</td>
                      <td className="text-slate-200">{GENERIC_SAP_OPS[i % GENERIC_SAP_OPS.length]}</td>
                      <td><Badge color="purple">{op.sapMaster?.controlKey || 'PI01'}</Badge></td>
                      <td className="font-mono text-emerald-300">{op.sapMaster?.workCenter || 'WC-MIX-01'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="emerald" icon={saved ? CheckCircle2 : Save} onClick={onSave} disabled={saved || draft.operations.length === 0}>
            {saved ? 'Routing Saved — proceed to Step 4 →' : `Save Routing (${draft.operations.length} ops)`}
          </Button>
        </div>
      </div>
    </Card>
  );
}

const GENERIC_SAP_OPS = [
  'Validate coded material at staging',
  'Execute generic blending operation',
  'Execute controlled mixing operation',
  'Record process confirmation',
  'Perform QA sampling checkpoint',
  'Release batch for packing',
];

// ============================================================
// Form helpers
// ============================================================
function SectionTitle({ children }) {
  return <p className="text-[10.5px] uppercase tracking-wider text-blue-300 font-bold border-b border-blue-500/20 pb-1 mt-1">{children}</p>;
}
function FormInput({ label, value, onChange, type = 'text', placeholder, disabled }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">{label}</p>
      <input type={type} value={value ?? ''} placeholder={placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12px] text-slate-100 outline-none focus:border-blue-500/60 placeholder:text-slate-600 disabled:opacity-60" />
    </div>
  );
}
function FormSelect({ label, value, onChange, options, disabled }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">{label}</p>
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12px] text-slate-100 outline-none focus:border-blue-500/60 disabled:opacity-60">
        {options.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
      </select>
    </div>
  );
}
