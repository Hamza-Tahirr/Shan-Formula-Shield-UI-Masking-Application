import { useState, useMemo } from 'react';
import {
  FlaskConical, Plus, Eye, EyeOff, Send, CheckCircle2, XCircle,
  Snowflake, UploadCloud, AlertCircle, Database, Factory, Cog, Layers,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import SensitivityChip from '../components/common/SensitivityChip';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { sanitizeRecipeForRole } from '../utils/masking';
import {
  canEditRecipe, canApproveRecipe, canApproveCosting, canPublishToSap,
  canSeeDummyOnly, isAuditor,
} from '../utils/security';
import { addAuditLog } from '../utils/audit';
import { formatCurrency, formatDate } from '../utils/formatters';
import {
  SAP_MATERIAL_TYPES, SAP_MRP_TYPES, SAP_PROCUREMENT_TYPES, SAP_BOM_USAGE,
  SAP_BOM_STATUS, SAP_CONTROL_KEYS, SAP_VALUATION_CLASSES, SAP_PLANTS,
  SAP_DIVISIONS, SAP_MATERIAL_GROUPS, SAP_WORK_CENTERS, SAP_STORAGE_LOCS,
  DEFAULT_FG_SAP_MASTER, DEFAULT_INGREDIENT_SAP_MASTER, DEFAULT_OPERATION_SAP_MASTER,
} from '../data/mockData';

export default function SecureRecipeMaster({ currentUser, recipes, onUpdateRecipe, selectedRecipeId, onSelectRecipe, onAddToast, onNavigate }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSapPanel, setShowSapPanel] = useState(false);
  const role = currentUser.role;

  const selected = recipes.find((r) => r.id === selectedRecipeId) || recipes[0];
  const sanitized = useMemo(() => sanitizeRecipeForRole(selected, role), [selected, role]);

  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const updateStatus = (status) => {
    const updated = { ...selected, status, lastUpdated: new Date().toISOString().slice(0, 10) };
    if (status === 'Approved') updated.approvedBy = currentUser.name;
    onUpdateRecipe(updated);
    log({ module: 'Recipe Master', action: `Recipe ${status.toLowerCase()}`, objectId: selected.id, sensitive: false, details: `${selected.name} ${selected.version}` });
    onAddToast({ type: 'success', title: 'Status updated', message: `${selected.name} → ${status}` });
  };

  const submitForReview = () => {
    if (!canEditRecipe(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Only R&D / Admin can submit for review.' });
    updateStatus('In Review');
  };
  const approve = () => {
    if (!canApproveRecipe(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Only QA / Admin can approve recipes.' });
    updateStatus('Approved');
  };
  const reject = () => {
    if (!canApproveRecipe(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Only QA / Admin can reject.' });
    updateStatus('Draft');
  };
  const freeze = () => {
    if (!canApproveCosting(role) && role !== 'Admin') return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Freeze requires Finance/Admin (post-costing).' });
    updateStatus('Frozen');
  };
  const goToPublish = () => {
    if (!canPublishToSap(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Publish to SAP is restricted to Admin.' });
    if (!['Approved', 'Frozen', 'Published'].includes(selected.status)) {
      return onAddToast({ type: 'warning', title: 'Cannot publish', message: 'Only Approved/Frozen recipes can be published.' });
    }
    onNavigate('publish');
  };

  const sapMaster = selected.sapMaster || DEFAULT_FG_SAP_MASTER;

  return (
    <div className="space-y-5">
      <PageHeader
        icon={FlaskConical}
        title="Secure Recipe Master"
        subtitle="Real recipes captured here + SAP master data fields (Material, BOM, Recipe) ready for migration export"
        badge={<Badge color={sanitized.viewBadge === 'Real portal view' ? 'emerald' : sanitized.viewBadge === 'Dummy SAP view' ? 'blue' : 'amber'} icon={sanitized.viewBadge === 'Real portal view' ? Eye : EyeOff}>{sanitized.viewBadge}</Badge>}
        actions={
          <Button icon={Plus} onClick={() => setShowCreateModal(true)} disabled={!canEditRecipe(role)}>Create Draft Recipe</Button>
        }
      />

      <div className="grid lg:grid-cols-[340px_1fr] gap-4">
        <Card title="Recipe Vault" subtitle={`${recipes.length} protected master recipes`} padded={false}>
          <ul className="divide-y divide-amber-400/10 max-h-[75vh] overflow-y-auto">
            {recipes.map((r) => {
              const active = r.id === selected.id;
              const accentDot = r.sensitivity === 'Critical' ? 'bg-red-500' : r.sensitivity === 'Restricted' ? 'bg-amber-400' : 'bg-emerald-400';
              return (
                <li key={r.id}>
                  <button onClick={() => { onSelectRecipe(r.id); log({ module: 'Recipe Master', action: 'Recipe viewed', objectId: r.id, sensitive: true, details: `Opened ${r.name} ${r.version}` }); }}
                    className={`fs-card-hover w-full text-left px-3.5 py-3 transition-all relative overflow-hidden ${active ? 'bg-gradient-to-r from-red-600/15 via-amber-500/10 to-transparent border-l-[3px] border-amber-400' : 'hover:bg-slate-800/40 border-l-[3px] border-transparent'}`}>
                    {/* subtle spice glow */}
                    {active && <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />}
                    <div className="relative flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${accentDot} ${active ? 'fs-glow-gold' : ''}`} />
                        <span className="text-[13.5px] text-white font-bold leading-tight tracking-tight truncate">{r.name}</span>
                      </div>
                      <StatusPill status={r.status} />
                    </div>
                    <p className="ml-3.5 text-[10.5px] font-mono text-slate-500">{r.code} · {r.version}</p>
                    <div className="ml-3.5 flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <Badge color="cream">{r.category}</Badge>
                      <SensitivityChip level={r.sensitivity} />
                      {r.published && <Badge color="gold" icon={UploadCloud}>SAP Published</Badge>}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="space-y-3">
          {/* Header card */}
          <Card padded={false}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-y-2 gap-x-4 px-4 py-3.5">
              <Field label="Recipe Name" value={selected.name} />
              <Field label="FG Code" value={selected.code} mono />
              <Field label="Version" value={selected.version} />
              <Field label="Category" value={selected.category} />
              <Field label="Status" value={<StatusPill status={selected.status} />} />
              <Field label="Sensitivity" value={<SensitivityChip level={selected.sensitivity} />} />
              <Field label="Created By" value={selected.createdBy} />
              <Field label="Approved By" value={selected.approvedBy || '—'} />
              <Field label="Effective Date" value={formatDate(selected.effectiveDate)} />
              <Field label="Real Cost" value={selected.realCost == null ? 'Hidden by policy' : formatCurrency(selected.realCost) + ' / KG'} masked={selected.realCost == null} />
              <Field label="Placeholder Cost" value={formatCurrency(selected.placeholderCost) + ' / EA'} />
              <Field label="Last Updated" value={formatDate(selected.lastUpdated)} />
            </div>
          </Card>

          {/* SAP Master Data section - collapsible */}
          {!canSeeDummyOnly(role) && !isAuditor(role) && (
            <Card
              title="SAP Master Data (for Migration Export)"
              subtitle="Fields R&D fills during draft → portal captures → publish generates SAP Excel files"
              icon={Database}
              actions={
                <Button variant="ghost" size="sm" onClick={() => setShowSapPanel((v) => !v)}>
                  {showSapPanel ? 'Hide' : 'Show'} fields
                </Button>
              }
            >
              {showSapPanel && (
                <div className="space-y-4">
                  <SapFieldGroup title="Material Master (Finished Good)" icon={Database} tone="blue">
                    <SapField label="Material Type" value={sapMaster.materialType} hint={SAP_MATERIAL_TYPES.find((m) => m.code === sapMaster.materialType)?.label.split('— ')[1]} />
                    <SapField label="Material Group" value={sapMaster.materialGroup} />
                    <SapField label="Division" value={sapMaster.division} />
                    <SapField label="Plant" value={sapMaster.plant} />
                    <SapField label="Base UoM" value={sapMaster.baseUom} />
                    <SapField label="MRP Type" value={sapMaster.mrpType} />
                    <SapField label="MRP Controller" value={sapMaster.mrpController} />
                    <SapField label="Procurement Type" value={sapMaster.procurementType} hint={SAP_PROCUREMENT_TYPES.find((p) => p.code === sapMaster.procurementType)?.label.split('— ')[1]} />
                    <SapField label="Lot Size Min" value={sapMaster.lotSizeMin} />
                    <SapField label="Lot Size Max" value={sapMaster.lotSizeMax} />
                    <SapField label="Valuation Class" value={sapMaster.valuationClass} />
                    <SapField label="Price Control" value={sapMaster.priceControl === 'S' ? 'S — Standard' : 'V — Moving avg.'} />
                    <SapField label="Standard Price" value={`${selected.placeholderCost || 100} ${sapMaster.currency}`} />
                    <SapField label="Storage Location" value={sapMaster.storageLocation} />
                  </SapFieldGroup>

                  <SapFieldGroup title="Bill of Material (BOM)" icon={Layers} tone="emerald">
                    <SapField label="BOM Usage" value={sapMaster.bomUsage} hint={SAP_BOM_USAGE.find((b) => b.code === sapMaster.bomUsage)?.label.split('— ')[1]} />
                    <SapField label="Alt. BOM" value={sapMaster.bomAltGroup} />
                    <SapField label="BOM Status" value={sapMaster.bomStatus} />
                    <SapField label="Base Quantity" value={`${sapMaster.bomBaseQty} ${sapMaster.bomBaseUom}`} />
                    <SapField label="Valid From" value={sapMaster.bomValidFrom} />
                    <SapField label="Valid To" value={sapMaster.bomValidTo} />
                  </SapFieldGroup>

                  <SapFieldGroup title="Master Recipe / Routing" icon={Factory} tone="purple">
                    <SapField label="Recipe Group" value={sapMaster.recipeGroup} mono />
                    <SapField label="Recipe Number" value={sapMaster.recipeNumber} />
                    <SapField label="Recipe Type" value={`${sapMaster.recipeType} — Master Recipe`} />
                    <SapField label="Recipe Status" value={`${sapMaster.recipeStatus} — Released`} />
                  </SapFieldGroup>

                  <div className="px-3 py-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-[11px] text-blue-200 flex items-start gap-2">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>Yeh fields portal pe real values ke saath capture hoti hain. Publish-to-SAP screen pe 3 XLSX files generate hote hain — SAP migration cockpit upload-ready, sirf dummy material codes ke saath.</span>
                  </div>
                </div>
              )}
              {!showSapPanel && (
                <div className="flex flex-wrap gap-2">
                  <Badge color="blue">Material: {sapMaster.materialType} · {sapMaster.materialGroup}</Badge>
                  <Badge color="emerald">BOM: {sapMaster.bomBaseQty} {sapMaster.bomBaseUom} · Usage {sapMaster.bomUsage}</Badge>
                  <Badge color="purple">Recipe: {sapMaster.recipeGroup}/{sapMaster.recipeNumber}</Badge>
                  <Badge color="amber">Plant: {sapMaster.plant} · Valuation {sapMaster.valuationClass}</Badge>
                </div>
              )}
            </Card>
          )}

          <Card title={canSeeDummyOnly(role) ? 'Generic Components (SAP view)' : isAuditor(role) ? 'Ingredients (audit view)' : 'Real Ingredients'} subtitle={canSeeDummyOnly(role) ? 'Only dummy material codes are visible in this role.' : `${sanitized.ingredients.length} items · click row to view SAP master fields`}>
            <DataTable
              dense
              columns={[
                { key: 'step', header: 'Step', width: 64 },
                { key: 'name', header: canSeeDummyOnly(role) ? 'Dummy Material' : 'Real Ingredient', render: (row) => <span className="font-medium text-white">{row.name}</span> },
                { key: 'qty', header: canSeeDummyOnly(role) ? 'Qty' : 'Real Qty', render: (row) => <span className={row.qty === 'Hidden by policy' ? 'text-amber-300 italic' : 'text-slate-200'}>{row.qty} {row.uom}</span> },
                { key: 'purpose', header: 'Purpose' },
                { key: 'supplier', header: canSeeDummyOnly(role) ? 'Dummy Supplier' : 'Supplier', render: (row) => <span className={row.supplierDisplay === 'Hidden by policy' ? 'text-amber-300 italic' : 'text-slate-300'}>{row.supplierDisplay}</span> },
                { key: 'sensitivity', header: 'Sensitivity', render: (row) => <SensitivityChip level={row.sensitivity} /> },
                { key: 'matType', header: 'SAP Mat. Type', render: (row) => <Badge color="blue">{row.sapMaster?.materialType || 'ROH'}</Badge> },
                { key: 'matGroup', header: 'SAP Mat. Group', render: (row) => <code className="text-[11px] text-emerald-300">{row.sapMaster?.materialGroup || 'RAW-SPICE'}</code> },
                { key: 'dummyMaterial', header: 'SAP Dummy', render: (row) => <code className="text-[11px] text-amber-300">{row.dummyMaterial}</code> },
              ]}
              rows={sanitized.ingredients}
            />
          </Card>

          <Card title={canSeeDummyOnly(role) ? 'Generic Operations (SAP view)' : isAuditor(role) ? 'SOPs (hidden)' : 'Real Operations & SOPs'} subtitle={`${sanitized.operations.length} steps · SAP work centers + control keys mapped`}>
            <DataTable
              dense
              columns={[
                { key: 'op', header: 'Op #', width: 64 },
                { key: 'step', header: 'Step', render: (row) => <span className={row.step === 'Protected Component' ? 'text-amber-300 italic' : 'text-slate-100 font-medium'}>{row.step}</span> },
                { key: 'time', header: 'Time' },
                { key: 'temp', header: 'Temp' },
                { key: 'speed', header: 'Speed' },
                { key: 'workCenter', header: 'SAP Work Ctr', render: (row) => <code className="text-[11px] text-emerald-300">{row.sapMaster?.workCenter || 'WC-MIX-01'}</code> },
                { key: 'ctrlKey', header: 'Ctrl Key', render: (row) => <Badge color="purple">{row.sapMaster?.controlKey || 'PI01'}</Badge> },
                { key: 'sop', header: 'SOP', render: (row) => <code className="text-[11px] text-slate-300">{row.sop}</code> },
                { key: 'sensitivity', header: 'Sensitivity', render: (row) => <SensitivityChip level={row.sensitivity} /> },
              ]}
              rows={sanitized.operations}
            />
          </Card>

          <Card title="Workflow actions" subtitle={`Current status: ${selected.status}`}>
            <div className="flex flex-wrap items-center gap-2">
              <Button icon={Send} onClick={submitForReview} disabled={selected.status !== 'Draft' || !canEditRecipe(role)}>Submit for Review</Button>
              <Button variant="emerald" icon={CheckCircle2} onClick={approve} disabled={selected.status !== 'In Review' || !canApproveRecipe(role)}>Approve</Button>
              <Button variant="red" icon={XCircle} onClick={reject} disabled={selected.status !== 'In Review' || !canApproveRecipe(role)}>Reject</Button>
              <Button variant="amber" icon={Snowflake} onClick={freeze} disabled={selected.status !== 'Approved' || (!canApproveCosting(role) && role !== 'Admin')}>Freeze Version</Button>
              <Button variant="primary" icon={UploadCloud} onClick={goToPublish} disabled={!['Approved', 'Frozen', 'Published'].includes(selected.status) || !canPublishToSap(role)}>Publish to SAP →</Button>
            </div>
            <div className="mt-3 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/20 text-[11px] text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5" />
              <span>Flow: R&D draft → submit → QA approve → Finance freeze → Admin publish. Publish step pe 3 Excel files download honge SAP migration cockpit ke liye (Material Master, BOM, Master Recipe).</span>
            </div>
          </Card>
        </div>
      </div>

      <CreateDraftModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        currentUser={currentUser}
        existingCount={recipes.length}
        onCreate={(draft) => {
          onUpdateRecipe(draft);
          log({ module: 'Recipe Master', action: 'Recipe created', objectId: draft.id, sensitive: true, details: `Draft ${draft.code} (${draft.name}) created with full SAP master data` });
          onSelectRecipe(draft.id);
          setShowCreateModal(false);
          onAddToast({ type: 'success', title: 'Draft created', message: `${draft.code} added with SAP master data captured.` });
        }}
      />
    </div>
  );
}

function Field({ label, value, mono, masked }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{label}</p>
      <p className={`text-[12.5px] mt-0.5 ${mono ? 'font-mono' : ''} ${masked ? 'text-amber-300 italic' : 'text-white'}`}>{value}</p>
    </div>
  );
}

function SapFieldGroup({ title, icon: Icon, tone = 'blue', children }) {
  const tones = {
    blue:    'border-blue-500/30 bg-blue-500/5',
    emerald: 'border-emerald-500/30 bg-emerald-500/5',
    purple:  'border-purple-500/30 bg-purple-500/5',
    amber:   'border-amber-500/30 bg-amber-500/5',
  };
  const iconColors = { blue: 'text-blue-300', emerald: 'text-emerald-300', purple: 'text-purple-300', amber: 'text-amber-300' };
  return (
    <div className={`rounded-xl border px-3 py-2.5 ${tones[tone]}`}>
      <div className="flex items-center gap-1.5 mb-2">
        <Icon className={`w-3.5 h-3.5 ${iconColors[tone]}`} />
        <p className="text-[12px] font-semibold text-white">{title}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-y-1.5 gap-x-3">{children}</div>
    </div>
  );
}

function SapField({ label, value, hint, mono }) {
  return (
    <div>
      <p className="text-[9.5px] uppercase tracking-wider text-slate-500 font-semibold">{label}</p>
      <p className={`text-[12px] mt-0.5 ${mono ? 'font-mono' : ''} text-slate-100`}>{value}</p>
      {hint && <p className="text-[10px] text-slate-500 mt-0.5">{hint}</p>}
    </div>
  );
}

// ---------------- Draft creation modal — full SAP capture wizard ----------------
function CreateDraftModal({ open, onClose, currentUser, existingCount, onCreate }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => ({
    name: '',
    category: 'Spice Blend',
    sensitivity: 'Restricted',
    realCost: 200,
    placeholderCost: 40,
    sap: { ...DEFAULT_FG_SAP_MASTER },
    ingredients: [
      { name: '', qty: 0, uom: 'KG', purpose: '', supplier: '', sensitivity: 'Normal', sap: { ...DEFAULT_INGREDIENT_SAP_MASTER } },
    ],
    operations: [
      { op: '0010', step: '', time: '5 min', temp: '24°C', speed: '60 RPM', sop: 'SOP-NEW-01', sensitivity: 'Normal', sap: { ...DEFAULT_OPERATION_SAP_MASTER } },
    ],
  }));

  const setSap = (k, v) => setForm((f) => ({ ...f, sap: { ...f.sap, [k]: v } }));
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const addIngredient = () => setForm((f) => ({
    ...f,
    ingredients: [...f.ingredients, { name: '', qty: 0, uom: 'KG', purpose: '', supplier: '', sensitivity: 'Normal', sap: { ...DEFAULT_INGREDIENT_SAP_MASTER } }],
  }));
  const removeIngredient = (i) => setForm((f) => ({ ...f, ingredients: f.ingredients.filter((_, idx) => idx !== i) }));
  const updateIngredient = (i, k, v) => setForm((f) => ({
    ...f,
    ingredients: f.ingredients.map((ing, idx) => idx === i ? { ...ing, [k]: v } : ing),
  }));

  const addOperation = () => setForm((f) => ({
    ...f,
    operations: [...f.operations, {
      op: String((f.operations.length + 1) * 10).padStart(4, '0'),
      step: '', time: '5 min', temp: '24°C', speed: '60 RPM',
      sop: `SOP-NEW-${String(f.operations.length + 1).padStart(2, '0')}`,
      sensitivity: 'Normal',
      sap: { ...DEFAULT_OPERATION_SAP_MASTER },
    }],
  }));
  const removeOperation = (i) => setForm((f) => ({ ...f, operations: f.operations.filter((_, idx) => idx !== i) }));
  const updateOperation = (i, k, v) => setForm((f) => ({
    ...f,
    operations: f.operations.map((op, idx) => idx === i ? { ...op, [k]: v } : op),
  }));

  const handleCreate = () => {
    const id = `r${Date.now()}`;
    const code = `FG-NEW-${String(existingCount + 1).padStart(3, '0')}`;
    const draft = {
      id, code,
      name: form.name || 'Custom Draft Recipe',
      category: form.category,
      version: 'v0.1',
      status: 'Draft',
      sensitivity: form.sensitivity,
      createdBy: currentUser.name,
      approvedBy: null,
      effectiveDate: new Date().toISOString().slice(0, 10),
      lastUpdated: new Date().toISOString().slice(0, 10),
      published: false,
      realCost: Number(form.realCost) || 200,
      placeholderCost: Number(form.placeholderCost) || 40,
      sapMaster: {
        ...form.sap,
        recipeGroup: `RG_NEW_${String(existingCount + 1).padStart(3, '0')}`,
        recipeNumber: '01',
      },
      ingredients: form.ingredients.map((ing, idx) => ({
        id: `i${Date.now()}_${idx}`,
        step: '0010',
        name: ing.name || `Ingredient ${idx + 1}`,
        qty: Number(ing.qty) || 0,
        uom: ing.uom,
        purpose: ing.purpose || '',
        supplier: ing.supplier || '',
        supplierCode: `SUPP_NEW${idx + 1}`,
        sensitivity: ing.sensitivity,
        dummyMaterial: `REF_NEW_${String(idx + 1).padStart(3, '0')}`,
        dummyQty: 1,
        dummyUom: 'EA',
        sapMaster: ing.sap,
      })),
      operations: form.operations.map((op) => ({ ...op, sapMaster: op.sap })),
    };
    onCreate(draft);
    setStep(1);
  };

  const titleMap = { 1: 'Step 1 of 4 — Recipe Header', 2: 'Step 2 of 4 — SAP Master Data', 3: 'Step 3 of 4 — Ingredients', 4: 'Step 4 of 4 — Operations & Routing' };

  return (
    <Modal
      open={open}
      onClose={() => { onClose(); setStep(1); }}
      title={`Create Draft Recipe — ${titleMap[step]}`}
      maxWidth="max-w-4xl"
      footer={
        <>
          {step > 1 && <Button variant="ghost" onClick={() => setStep(step - 1)}>← Back</Button>}
          {step < 4 ? (
            <Button onClick={() => setStep(step + 1)}>Next →</Button>
          ) : (
            <Button variant="emerald" icon={CheckCircle2} onClick={handleCreate}>Create Draft</Button>
          )}
        </>
      }
    >
      {step === 1 && (
        <div className="grid sm:grid-cols-2 gap-3">
          <FormInput label="Recipe Name" value={form.name} onChange={(v) => update('name', v)} placeholder="e.g. Spicy Chicken Premium" />
          <FormSelect label="Category" value={form.category} onChange={(v) => update('category', v)} options={[
            { code: 'Spice Blend', label: 'Spice Blend' },
            { code: 'Beverage', label: 'Beverage' },
            { code: 'Nutraceutical', label: 'Nutraceutical' },
            { code: 'Pharmaceutical', label: 'Pharmaceutical' },
            { code: 'Bakery', label: 'Bakery' },
          ]} />
          <FormSelect label="Sensitivity" value={form.sensitivity} onChange={(v) => update('sensitivity', v)} options={[
            { code: 'Normal', label: 'Normal' },
            { code: 'Restricted', label: 'Restricted' },
            { code: 'Critical', label: 'Critical' },
          ]} />
          <div />
          <FormInput label="Real Cost (per KG)" value={form.realCost} onChange={(v) => update('realCost', v)} type="number" />
          <FormInput label="Placeholder Cost (per EA, for SAP)" value={form.placeholderCost} onChange={(v) => update('placeholderCost', v)} type="number" />
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          <SectionTitle>Material Master (Finished Good)</SectionTitle>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <FormSelect label="Material Type" value={form.sap.materialType} onChange={(v) => setSap('materialType', v)} options={SAP_MATERIAL_TYPES} />
            <FormSelect label="Material Group" value={form.sap.materialGroup} onChange={(v) => setSap('materialGroup', v)} options={SAP_MATERIAL_GROUPS} />
            <FormSelect label="Division" value={form.sap.division} onChange={(v) => setSap('division', v)} options={SAP_DIVISIONS} />
            <FormSelect label="Plant" value={form.sap.plant} onChange={(v) => setSap('plant', v)} options={SAP_PLANTS} />
            <FormInput label="Base UoM" value={form.sap.baseUom} onChange={(v) => setSap('baseUom', v)} />
            <FormSelect label="MRP Type" value={form.sap.mrpType} onChange={(v) => setSap('mrpType', v)} options={SAP_MRP_TYPES} />
            <FormInput label="MRP Controller" value={form.sap.mrpController} onChange={(v) => setSap('mrpController', v)} />
            <FormSelect label="Procurement Type" value={form.sap.procurementType} onChange={(v) => setSap('procurementType', v)} options={SAP_PROCUREMENT_TYPES} />
            <FormSelect label="Valuation Class" value={form.sap.valuationClass} onChange={(v) => setSap('valuationClass', v)} options={SAP_VALUATION_CLASSES} />
            <FormInput label="Lot Size Min" value={form.sap.lotSizeMin} onChange={(v) => setSap('lotSizeMin', v)} type="number" />
            <FormInput label="Lot Size Max" value={form.sap.lotSizeMax} onChange={(v) => setSap('lotSizeMax', v)} type="number" />
            <FormSelect label="Storage Location" value={form.sap.storageLocation} onChange={(v) => setSap('storageLocation', v)} options={SAP_STORAGE_LOCS} />
          </div>

          <SectionTitle>BOM Header</SectionTitle>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <FormSelect label="BOM Usage" value={form.sap.bomUsage} onChange={(v) => setSap('bomUsage', v)} options={SAP_BOM_USAGE} />
            <FormInput label="Alternative BOM" value={form.sap.bomAltGroup} onChange={(v) => setSap('bomAltGroup', v)} />
            <FormSelect label="BOM Status" value={form.sap.bomStatus} onChange={(v) => setSap('bomStatus', v)} options={SAP_BOM_STATUS} />
            <FormInput label="Base Quantity" value={form.sap.bomBaseQty} onChange={(v) => setSap('bomBaseQty', v)} type="number" />
            <FormInput label="Base UoM" value={form.sap.bomBaseUom} onChange={(v) => setSap('bomBaseUom', v)} />
            <FormInput label="Valid From" value={form.sap.bomValidFrom} onChange={(v) => setSap('bomValidFrom', v)} type="date" />
            <FormInput label="Valid To" value={form.sap.bomValidTo} onChange={(v) => setSap('bomValidTo', v)} />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {form.ingredients.map((ing, i) => (
            <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold text-white">Ingredient {i + 1}</p>
                {form.ingredients.length > 1 && (
                  <button onClick={() => removeIngredient(i)} className="text-[11px] text-red-300 hover:text-red-200">Remove</button>
                )}
              </div>
              <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-2">
                <FormInput label="Real Name" value={ing.name} onChange={(v) => updateIngredient(i, 'name', v)} placeholder="e.g. Secret Spice X7" />
                <FormInput label="Real Qty" value={ing.qty} onChange={(v) => updateIngredient(i, 'qty', v)} type="number" />
                <FormInput label="UoM" value={ing.uom} onChange={(v) => updateIngredient(i, 'uom', v)} />
                <FormSelect label="Sensitivity" value={ing.sensitivity} onChange={(v) => updateIngredient(i, 'sensitivity', v)} options={[{ code: 'Normal', label: 'Normal' }, { code: 'Restricted', label: 'Restricted' }, { code: 'Critical', label: 'Critical' }]} />
                <FormInput label="Purpose" value={ing.purpose} onChange={(v) => updateIngredient(i, 'purpose', v)} />
                <FormInput label="Real Supplier" value={ing.supplier} onChange={(v) => updateIngredient(i, 'supplier', v)} />
                <FormSelect label="SAP Mat. Type" value={ing.sap.materialType} onChange={(v) => updateIngredient(i, 'sap', { ...ing.sap, materialType: v })} options={SAP_MATERIAL_TYPES.filter((m) => ['ROH','HALB','HIBE','VERP'].includes(m.code))} />
                <FormSelect label="SAP Mat. Group" value={ing.sap.materialGroup} onChange={(v) => updateIngredient(i, 'sap', { ...ing.sap, materialGroup: v })} options={SAP_MATERIAL_GROUPS} />
              </div>
            </div>
          ))}
          <Button variant="ghost" icon={Plus} onClick={addIngredient}>Add Ingredient</Button>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {form.operations.map((op, i) => (
            <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold text-white">Operation {op.op}</p>
                {form.operations.length > 1 && (
                  <button onClick={() => removeOperation(i)} className="text-[11px] text-red-300 hover:text-red-200">Remove</button>
                )}
              </div>
              <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-2">
                <FormInput label="Op Number" value={op.op} onChange={(v) => updateOperation(i, 'op', v)} />
                <FormInput label="Step Description" value={op.step} onChange={(v) => updateOperation(i, 'step', v)} placeholder="e.g. Pre-blend base spices" />
                <FormInput label="Time" value={op.time} onChange={(v) => updateOperation(i, 'time', v)} />
                <FormInput label="Temperature" value={op.temp} onChange={(v) => updateOperation(i, 'temp', v)} />
                <FormInput label="Mix Speed" value={op.speed} onChange={(v) => updateOperation(i, 'speed', v)} />
                <FormInput label="SOP Reference" value={op.sop} onChange={(v) => updateOperation(i, 'sop', v)} />
                <FormSelect label="SAP Work Center" value={op.sap.workCenter} onChange={(v) => updateOperation(i, 'sap', { ...op.sap, workCenter: v })} options={SAP_WORK_CENTERS} />
                <FormSelect label="Control Key" value={op.sap.controlKey} onChange={(v) => updateOperation(i, 'sap', { ...op.sap, controlKey: v })} options={SAP_CONTROL_KEYS} />
                <FormInput label="Setup (min)" value={op.sap.setupTimeMin} onChange={(v) => updateOperation(i, 'sap', { ...op.sap, setupTimeMin: Number(v) })} type="number" />
                <FormInput label="Machine (min)" value={op.sap.machineTimeMin} onChange={(v) => updateOperation(i, 'sap', { ...op.sap, machineTimeMin: Number(v) })} type="number" />
                <FormInput label="Labor (min)" value={op.sap.laborTimeMin} onChange={(v) => updateOperation(i, 'sap', { ...op.sap, laborTimeMin: Number(v) })} type="number" />
              </div>
            </div>
          ))}
          <Button variant="ghost" icon={Plus} onClick={addOperation}>Add Operation</Button>
        </div>
      )}
    </Modal>
  );
}

function SectionTitle({ children }) {
  return <p className="text-[11px] uppercase tracking-wider text-blue-300 font-semibold border-b border-blue-500/20 pb-1">{children}</p>;
}

function FormInput({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">{label}</p>
      <input type={type} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12.5px] text-slate-100 outline-none focus:border-blue-500/60 placeholder:text-slate-600" />
    </div>
  );
}

function FormSelect({ label, value, onChange, options }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">{label}</p>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12.5px] text-slate-100 outline-none focus:border-blue-500/60">
        {options.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
      </select>
    </div>
  );
}
