import { useMemo, useState, useCallback } from 'react';
import {
  Workflow, ShieldCheck, FileSpreadsheet, UploadCloud, Download,
  AlertCircle, Sparkles, Eye, EyeOff, ArrowRight, Lock, FileKey,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import SwimlaneFlow from '../components/process/SwimlaneFlow';
import ThreeLaneArchitecture from '../components/process/ThreeLaneArchitecture';
import SapLikeStepper from '../components/process/SapLikeStepper';
import MaterialCreationStep from '../components/process/MaterialCreationStep';
import BomCreationStep from '../components/process/BomCreationStep';
import RoutingCreationStep from '../components/process/RoutingCreationStep';
import FactorizationPanel from '../components/process/FactorizationPanel';
import ApprovalChecklist from '../components/process/ApprovalChecklist';
import SapDummyPayloadPreview from '../components/process/SapDummyPayloadPreview';
import CreateMasterDataWizard from '../components/process/CreateMasterDataWizard';
import {
  buildFactorizationMap, factorizeAndValidate, buildModelAPublishPayload,
  validateNoRealDataLeakage, FACTOR_TYPES,
} from '../utils/factorizationEngine';
import {
  canRunModelAFlow, canPublishToSap, canExportDummyHandoff, canExportRestrictedMapping,
  canSeeDummyOnly,
} from '../utils/security';
import { addAuditLog } from '../utils/audit';
import {
  downloadSapDummyHandoff, downloadRestrictedMapping,
} from '../utils/excelExporter';
import { MODEL_A_MATERIALS } from '../data/mockData';

const STEPS = [
  { n: 1, label: 'Create Material' },
  { n: 2, label: 'Create BOM' },
  { n: 3, label: 'Create Routing' },
  { n: 4, label: 'Factorization' },
  { n: 5, label: 'Validate & Approve' },
  { n: 6, label: 'Publish to SAP' },
];

export default function ModelAFlow({ currentUser, recipes, onUpdateRecipe, onAddToast, onNavigate }) {
  const role = currentUser.role;
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const [mode, setMode] = useState('browse'); // 'browse' | 'create'
  const [activeStep, setActiveStep] = useState(1);
  const [selectedRecipeId, setSelectedRecipeId] = useState(recipes[0]?.id || 'r1');
  const [factorizationMap, setFactorizationMap] = useState(null);
  const [factorizationLocked, setFactorizationLocked] = useState(false);
  const [approvals, setApprovals] = useState([]);

  const handleCommitDraft = (finalRecipe) => {
    onUpdateRecipe(finalRecipe);
    onAddToast({ type: 'success', title: 'Recipe added to portal master', message: `${finalRecipe.code} now lives in Secure Recipe Master.` });
  };

  const selectedRecipe = recipes.find((r) => r.id === selectedRecipeId) || recipes[0];
  const modelAMaterial = useMemo(
    () => MODEL_A_MATERIALS.find((m) => m.recipeId === selectedRecipe?.id) || {
      id:                  `ma_${selectedRecipe?.id}`,
      recipeId:            selectedRecipe?.id,
      realMaterialCode:    `FS-${selectedRecipe?.code?.replace('FG-', '') || 'NEW'}`,
      realMaterialName:    selectedRecipe?.name || 'New Material',
      productCategory:     selectedRecipe?.category || 'Spice Blend',
      baseUom:             'KG',
      plant:               'PL01',
      version:             selectedRecipe?.version || 'v1.0',
      sensitivity:         selectedRecipe?.sensitivity || 'Restricted',
      dummySapMaterial:    `REF_FG_X7G9_001`,
      dummySapDescription: 'Finished Product Ref 001',
      createdBy:           selectedRecipe?.createdBy || currentUser.name,
      status:              selectedRecipe?.status || 'Draft',
    },
    [selectedRecipe, currentUser.name],
  );

  // Compute the effective factorization map and SAP payload
  const effectiveMap = useMemo(
    () => factorizationMap || buildFactorizationMap(selectedRecipe, FACTOR_TYPES.FIXED_ONE_EA),
    [factorizationMap, selectedRecipe],
  );
  const sapPayload = useMemo(
    () => buildModelAPublishPayload({
      material:         { dummySapMaterial: modelAMaterial.dummySapMaterial, dummySapDescription: modelAMaterial.dummySapDescription, sapMaster: selectedRecipe.sapMaster },
      factorizationMap: effectiveMap,
      routing:          selectedRecipe.operations,
    }),
    [effectiveMap, modelAMaterial, selectedRecipe],
  );
  const leakage = useMemo(
    () => validateNoRealDataLeakage(sapPayload, selectedRecipe),
    [sapPayload, selectedRecipe],
  );

  // Wizard step completion checks
  const completedSteps = useMemo(() => ({
    1: true,
    2: selectedRecipe.ingredients.length > 0,
    3: selectedRecipe.operations.length > 0,
    4: effectiveMap.length > 0,
    5: leakage.safe && approvals.length === 3,
    6: ['Published'].includes(selectedRecipe.status),
  }), [selectedRecipe, effectiveMap, leakage, approvals]);

  const checks = useMemo(() => ({
    material:      true,
    bom:           selectedRecipe.ingredients.length > 0,
    routing:       selectedRecipe.operations.length > 0,
    factorization: effectiveMap.length > 0,
    token:         effectiveMap.length > 0,
    leakage:       leakage.safe,
    audit:         true,
  }), [selectedRecipe, effectiveMap, leakage]);

  // ---- handlers ----
  const handleSignAs = (signRole) => {
    if (signRole !== role) return onAddToast({ type: 'warning', title: 'Switch role first', message: `Please switch to ${signRole} via the top bar to sign.` });
    if (approvals.find((a) => a.role === signRole)) return onAddToast({ type: 'info', title: 'Already signed', message: 'Approval already recorded for this role.' });
    const next = [...approvals, { role: signRole, user: currentUser.name, decision: 'Approved', at: new Date().toISOString().slice(0, 16).replace('T', ' '), comments: 'Signed via Model A Flow' }];
    setApprovals(next);
    log({ module: 'Model A Flow', action: 'Approval captured', objectId: selectedRecipe.id, sensitive: false, details: `${signRole} approved ${selectedRecipe.code}` });
    onAddToast({ type: 'success', title: 'Approval captured', message: `Signed as ${signRole}.` });
  };

  const handleLockToggle = () => {
    setFactorizationLocked((v) => !v);
    log({ module: 'Model A Flow', action: factorizationLocked ? 'Factorization unlocked' : 'Factorization locked', objectId: selectedRecipe.id, sensitive: true, details: `Locked=${!factorizationLocked}` });
    onAddToast({ type: 'success', title: factorizationLocked ? 'Mapping unlocked' : 'Mapping locked', message: '' });
  };

  const handleLeakScan = () => {
    log({ module: 'Model A Flow', action: 'Leakage scan re-run', objectId: selectedRecipe.id, sensitive: false, details: leakage.safe ? 'Clean' : `${leakage.violations.length} violations` });
    onAddToast({ type: leakage.safe ? 'success' : 'error', title: 'Leakage scan complete', message: leakage.safe ? 'No real data found in SAP payload.' : `${leakage.violations.length} violations.` });
  };

  const handlePublish = () => {
    if (!canPublishToSap(role)) return onAddToast({ type: 'warning', title: 'Admin only', message: 'Publish to SAP requires Admin role.' });
    if (!leakage.safe) return onAddToast({ type: 'error', title: 'Cannot publish', message: 'Resolve leakage violations first.' });
    if (approvals.length < 3 && !['Approved','Frozen','Published'].includes(selectedRecipe.status)) {
      return onAddToast({ type: 'warning', title: 'Approvals incomplete', message: 'All 3 sign-offs required before publish.' });
    }
    onUpdateRecipe({ ...selectedRecipe, status: 'Published', published: true });
    log({ module: 'Model A Flow', action: 'Published dummy payload', objectId: selectedRecipe.id, sensitive: false, details: `Dummy SAP payload published for ${selectedRecipe.code}` });
    onAddToast({ type: 'success', title: 'Published to SAP', message: 'Dummy master data is now in SAP.' });
  };

  const handleDummyExport = () => {
    if (!canExportDummyHandoff(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Dummy export blocked for your role.' });
    downloadSapDummyHandoff(selectedRecipe, leakage.safe ? 'CLEAN' : 'VIOLATIONS_PRESENT');
    log({ module: 'Model A Flow', action: 'SAP dummy handoff exported', objectId: selectedRecipe.id, sensitive: false, details: `Exported 7-sheet workbook (SAP-safe)` });
    onAddToast({ type: 'success', title: 'SAP dummy handoff downloaded', message: 'Multi-sheet XLSX ready for SAP team.' });
  };

  const handleRestrictedExport = () => {
    if (!canExportRestrictedMapping(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Restricted mapping export is portal-side only — not for SAP Ops / Auditor.' });
    downloadRestrictedMapping(selectedRecipe, modelAMaterial, leakage.safe ? 'CLEAN' : 'VIOLATIONS_PRESENT');
    log({ module: 'Model A Flow', action: 'Restricted mapping exported', objectId: selectedRecipe.id, sensitive: true, details: 'Confidential real <-> dummy mapping downloaded' });
    onAddToast({ type: 'success', title: 'Restricted mapping downloaded', message: 'CONFIDENTIAL workbook ready — do not share with SAP.' });
  };

  if (!canRunModelAFlow(role)) {
    return (
      <div className="space-y-5">
        <PageHeader icon={Workflow} title="Model A Flow" subtitle="Portal Creates Real Master Data, SAP Executes Dummy Operations" />
        <Card>
          <div className="px-4 py-6 text-center">
            <Lock className="w-8 h-8 text-amber-300 mx-auto mb-2" />
            <p className="text-[14px] font-semibold text-white">Restricted access</p>
            <p className="text-[12px] text-slate-400 mt-1">Your role ({role}) cannot drive the Model A authoring flow. Switch to R&D, QA, Finance, or Admin from the top bar.</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Workflow}
        title="Model A: Portal Creates, SAP Executes"
        subtitle="Portal authors confidential master data. SAP runs standard operations using dummy / tokenized records."
        badge={
          <div className="flex items-center gap-2">
            <Badge color="blue" icon={canSeeDummyOnly(role) ? EyeOff : Eye}>{canSeeDummyOnly(role) ? 'SAP dummy view' : 'Real portal view'}</Badge>
            <Badge color={leakage.safe ? 'emerald' : 'red'} icon={ShieldCheck}>{leakage.safe ? 'Leakage: 0' : `${leakage.violations.length} violation(s)`}</Badge>
          </div>
        }
        actions={
          <div className="flex gap-2">
            <Button variant="ghost" icon={FileSpreadsheet} onClick={handleDummyExport}>Export SAP Dummy</Button>
            <Button variant="primary" icon={FileKey} onClick={handleRestrictedExport} disabled={!canExportRestrictedMapping(role)}>Export Restricted Mapping</Button>
          </div>
        }
      />

      {/* SAP Object-page-style concept strip */}
      <div className="flex items-start gap-3 p-3.5" style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)', borderLeft: '3px solid #0a6ed1' }}>
        <div className="w-9 h-9 flex items-center justify-center shrink-0" style={{ background: 'var(--sap-info-bg)', border: '1px solid var(--sap-info-border)' }}>
          <ShieldCheck className="w-4.5 h-4.5" style={{ color: '#0a6ed1' }} strokeWidth={2} />
        </div>
        <div className="max-w-4xl">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: 'var(--sap-info-bg)', color: '#0a6ed1', border: '1px solid var(--sap-info-border)' }}>Model A</span>
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: 'var(--sap-bg-soft)', color: 'var(--sap-text-strong)', border: '1px solid var(--sap-border)' }}>Premium FMCG-grade secured process</span>
          </div>
          <p className="text-[16px] font-semibold leading-tight tracking-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>
            Real recipe in the portal. Coded operations in SAP.
          </p>
          <p className="text-[12.5px] mt-1 leading-snug m-0" style={{ color: 'var(--sap-text-muted)' }}>
            R&amp;D enters real ingredients, quantities, suppliers, and SOPs in the portal. The factorization engine converts every real quantity into a fake SAP quantity (typically <code>1 EA</code>). SAP gets a sanitized BOM, dummy material codes, and generic operation text — <span className="font-semibold" style={{ color: 'var(--sap-text-strong)' }}>the conversion mapping never leaves the portal.</span>
          </p>
        </div>
      </div>

      {/* SAP-style IconTabBar mode switcher */}
      <div className="flex items-end gap-0 flex-wrap" style={{ borderBottom: '1px solid var(--sap-border)' }}>
        <button
          onClick={() => setMode('browse')}
          className="px-4 py-2 text-[12.5px] font-semibold transition"
          style={{
            background: 'transparent',
            color: mode === 'browse' ? '#0a6ed1' : 'var(--sap-text)',
            borderBottom: mode === 'browse' ? '3px solid #0a6ed1' : '3px solid transparent',
            marginBottom: '-1px',
          }}
        >
          Browse Master Data
        </button>
        <button
          onClick={() => setMode('create')}
          className="px-4 py-2 text-[12.5px] font-semibold transition flex items-center gap-1.5"
          style={{
            background: 'transparent',
            color: mode === 'create' ? '#0a6ed1' : 'var(--sap-text)',
            borderBottom: mode === 'create' ? '3px solid #0a6ed1' : '3px solid transparent',
            marginBottom: '-1px',
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          + Create New Master Data (SAP-Sequential)
        </button>
        <span className="text-[11px] ml-3 mb-2" style={{ color: 'var(--sap-text-muted)' }}>
          {mode === 'create' ? 'Empty start · sequential locks · MM01 → CS01 → C201 → Factorize → Approve → Publish' : 'View any existing recipe and walk it through the 6-step flow.'}
        </span>
      </div>

      {mode === 'create' && (
        <CreateMasterDataWizard
          currentUser={currentUser}
          recipesCount={recipes.length}
          onCommit={handleCommitDraft}
          onAddToast={onAddToast}
        />
      )}

      {mode === 'browse' && (<>

      {/* Recipe picker + stepper */}
      <Card>
        <div className="flex items-center justify-between flex-wrap gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Recipe:</p>
            <select value={selectedRecipeId} onChange={(e) => { setSelectedRecipeId(e.target.value); setApprovals([]); setFactorizationMap(null); setActiveStep(1); }}
                    className="px-2.5 py-1 rounded-lg bg-slate-900/60 border border-slate-800 text-[12.5px] text-slate-100 outline-none focus:border-blue-500/60">
              {recipes.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.version} ({r.status})</option>)}
            </select>
            <StatusPill status={selectedRecipe.status} />
          </div>
          <SapLikeStepper activeStep={activeStep} completedSteps={completedSteps} onStep={setActiveStep} />
        </div>
      </Card>

      {/* 3-Lane Architecture (Portal / API Export / SAP) */}
      <ThreeLaneArchitecture />

      {/* Per-step swimlane visualization */}
      <SwimlaneFlow activeStep={activeStep} onStepClick={setActiveStep} />

      {/* Active step content */}
      <div>
        {activeStep === 1 && <MaterialCreationStep material={modelAMaterial} role={role} />}
        {activeStep === 2 && <BomCreationStep recipe={selectedRecipe} material={modelAMaterial} role={role} />}
        {activeStep === 3 && <RoutingCreationStep recipe={selectedRecipe} material={modelAMaterial} role={role} />}
        {activeStep === 4 && (
          <FactorizationPanel
            recipe={selectedRecipe}
            role={role}
            mappings={effectiveMap}
            onMappingsChange={setFactorizationMap}
            onAddToast={onAddToast}
            locked={factorizationLocked}
            onLockToggle={handleLockToggle}
          />
        )}
        {activeStep === 5 && (
          <ApprovalChecklist
            checks={checks}
            approvals={approvals}
            validation={leakage}
            currentRole={role}
            onSignAs={handleSignAs}
            onAddToast={onAddToast}
            onRunLeakScan={handleLeakScan}
          />
        )}
        {activeStep === 6 && (
          <div className="space-y-3">
            <SapDummyPayloadPreview payload={sapPayload} />
            <Card title="Publish & Export" subtitle="Push sanitized payload to SAP and download SAP-ready handoff files">
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" icon={UploadCloud} onClick={handlePublish} disabled={!canPublishToSap(role) || !leakage.safe}>Publish Dummy Master Data to SAP</Button>
                <Button variant="emerald" icon={Download} onClick={handleDummyExport}>Export SAP Dummy Handoff (XLSX)</Button>
                <Button variant="ghost" icon={FileKey} onClick={handleRestrictedExport} disabled={!canExportRestrictedMapping(role)}>Export Restricted Mapping (XLSX)</Button>
              </div>
              <div className="mt-3 grid sm:grid-cols-2 gap-2 text-[11.5px]">
                <div className="px-3 py-2 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-emerald-200 flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>SAP Dummy Handoff</strong> — sheets 1, 2, 3, 7. SAP-safe. Anyone can receive. Use this for SAP basis / migration cockpit upload.</span>
                </div>
                <div className="px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/20 text-amber-200 flex items-start gap-2">
                  <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>Restricted Mapping</strong> — sheets 4, 5, 6, 7. Confidential real ↔ dummy. Portal-side only — never share with SAP Ops or Auditor.</span>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Step nav */}
      <Card padded={false}>
        <div className="flex items-center justify-between px-4 py-3">
          <Button variant="ghost" onClick={() => setActiveStep(Math.max(1, activeStep - 1))} disabled={activeStep === 1}>← Previous Step</Button>
          <p className="text-[11.5px] text-slate-400">Step {activeStep} of 6 — {STEPS[activeStep - 1].label}</p>
          <Button variant="primary" icon={ArrowRight} onClick={() => setActiveStep(Math.min(6, activeStep + 1))} disabled={activeStep === 6}>Next Step</Button>
        </div>
      </Card>

      </>)}

      {/* Key takeaway — SAP MessageStrip */}
      <div className="sap-strip sap-strip-success">
        <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold m-0" style={{ color: 'var(--sap-text-strong)' }}>SAP never sees original material names or real quantities.</p>
          <p className="text-[12px] mt-0.5 m-0" style={{ color: 'var(--sap-text)' }}>End users only see dummy operational data. Formula Shield controls the real master data and factorization mapping — and is the only place the conversion can be reversed.</p>
        </div>
      </div>

      {/* Public Cloud note */}
      <div className="sap-card px-3 py-2.5 text-[11.5px]" style={{ color: 'var(--sap-text-muted)' }}>
        <p className="font-semibold m-0 mb-1" style={{ color: 'var(--sap-text-strong)' }}>SAP Public Cloud integration note</p>
        UI shows familiar SAP step names (Create Material, BOM, Routing, MRP, PR, PO, GR, Confirmation). For real S/4HANA Public Cloud the implementation uses <span style={{ color: 'var(--sap-info)' }}>Released APIs + Communication Arrangements + SAP Business Events + Integration Suite</span> with custom RAP APIs where needed. Today this flow is mock/demo mode plus Excel handoff — no direct BAPI from this app.
      </div>
    </div>
  );
}
