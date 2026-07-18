import { useMemo, useState } from 'react';
import {
  UploadCloud, FileSpreadsheet, Database, Layers, Factory, Download,
  CheckCircle2, AlertCircle, Eye, Lock, FileKey, KeyRound as KeyIcon,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import {
  downloadMaterialMaster, downloadBom, downloadRecipe, downloadAllThree,
  downloadPortalMapping, previewCounts,
  buildMaterialMasterWorkbook, buildBomWorkbook, buildRecipeWorkbook,
} from '../utils/excelExporter';
import { addAuditLog } from '../utils/audit';
import { canPublishToSap } from '../utils/security';
import * as XLSX from 'xlsx';

export default function PublishToSap({ currentUser, recipes, onUpdateRecipe, onAddToast }) {
  const role = currentUser.role;
  const eligible = recipes.filter((r) => ['Approved', 'Frozen', 'Published'].includes(r.status));
  const [selectedId, setSelectedId] = useState(eligible[0]?.id || recipes[0]?.id);
  const [previewFile, setPreviewFile] = useState(null);

  const selected = recipes.find((r) => r.id === selectedId) || recipes[0];
  const counts = useMemo(() => selected ? previewCounts(selected) : null, [selected]);

  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const handleDownload = (which) => {
    if (!canPublishToSap(role)) {
      return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Publish/Export is restricted to Admin.' });
    }
    if (!['Approved', 'Frozen', 'Published'].includes(selected.status)) {
      return onAddToast({ type: 'warning', title: 'Cannot publish', message: 'Only Approved/Frozen recipes can generate SAP files.' });
    }
    const map = {
      mm: { fn: downloadMaterialMaster, label: 'Material Master' },
      bom: { fn: downloadBom, label: 'BOM' },
      recipe: { fn: downloadRecipe, label: 'Master Recipe' },
      all: { fn: downloadAllThree, label: 'All 3 SAP files' },
      mapping: { fn: downloadPortalMapping, label: 'Portal Mapping (Confidential)' },
    };
    const target = map[which];
    target.fn(selected);
    if (which === 'all') {
      onUpdateRecipe({ ...selected, status: 'Published', published: true });
      log({ module: 'Publish to SAP', action: 'Publish to SAP', objectId: selected.id, sensitive: false, details: `3 migration files generated for ${selected.code}` });
    } else {
      log({ module: 'Publish to SAP', action: `${target.label} downloaded`, objectId: selected.id, sensitive: which === 'mapping', details: `${target.label} exported for ${selected.code}` });
    }
    onAddToast({ type: 'success', title: `${target.label} downloaded`, message: `Saved as XLSX. Ready for SAP migration cockpit upload.` });
  };

  const openPreview = (type) => {
    if (!selected) return;
    const builder = type === 'mm' ? buildMaterialMasterWorkbook : type === 'bom' ? buildBomWorkbook : buildRecipeWorkbook;
    const wb = builder(selected);
    const sheets = wb.SheetNames.map((name) => ({
      name,
      data: XLSX.utils.sheet_to_json(wb.Sheets[name]),
    }));
    setPreviewFile({ type, title: type === 'mm' ? 'Material Master' : type === 'bom' ? 'Bill of Material' : 'Master Recipe', sheets });
    log({ module: 'Publish to SAP', action: 'Payload previewed', objectId: selected.id, sensitive: false, details: `Previewed ${type} sheet` });
  };

  if (!selected) {
    return (
      <div className="space-y-5">
        <PageHeader icon={UploadCloud} title="Publish to SAP" />
        <Card>
          <p className="text-[13px] text-slate-300">No recipes available. Create a Draft Recipe first in Secure Recipe Master.</p>
        </Card>
      </div>
    );
  }

  const isPublishable = ['Approved', 'Frozen', 'Published'].includes(selected.status);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={UploadCloud}
        title="Publish to SAP"
        subtitle="Generate SAP migration-cockpit-ready Excel files (Material Master, BOM, Master Recipe). All data uses dummy material codes — real recipe stays in portal."
        badge={<Badge color="emerald" icon={FileSpreadsheet}>Excel Export Mode</Badge>}
      />

      {/* Recipe selector */}
      <Card title="Choose recipe to publish" subtitle="Only Approved / Frozen recipes can be exported">
        <div className="flex flex-wrap gap-2">
          {recipes.map((r) => {
            const active = r.id === selected.id;
            const canExport = ['Approved', 'Frozen', 'Published'].includes(r.status);
            return (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-all flex items-center gap-2 ${
                  active ? 'bg-blue-600/20 border-blue-500/40 text-blue-200' : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800/50'
                } ${!canExport ? 'opacity-60' : ''}`}
              >
                <span>{r.name} · {r.version}</span>
                <StatusPill status={r.status} />
              </button>
            );
          })}
        </div>
      </Card>

      {/* Recipe header */}
      <Card>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-y-2 gap-x-4">
          <Info label="Recipe" value={selected.name} />
          <Info label="Code (Portal)" value={selected.code} mono />
          <Info label="Version" value={selected.version} />
          <Info label="Status" value={<StatusPill status={selected.status} />} />
          <Info label="Plant" value={selected.sapMaster?.plant || 'PL01'} />
          <Info label="Material Group" value={selected.sapMaster?.materialGroup || 'FOOD-BLEND'} />
          <Info label="Recipe Group (SAP)" value={selected.sapMaster?.recipeGroup || `RG_${selected.code.replace('FG-', '').replace(/-/g, '_')}`} mono />
          <Info label="Dummy FG Code (SAP)" value={`FG_${selected.code.replace('FG-', '').replace(/-/g, '_')}`} mono />
        </div>
        {!isPublishable && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11.5px] text-amber-200 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 mt-0.5" />
            <span>This recipe is in <strong>{selected.status}</strong> status. Submit → QA approve → freeze first before publishing.</span>
          </div>
        )}
      </Card>

      {/* 3 file preview cards */}
      <div className="grid lg:grid-cols-3 gap-4">
        <FileCard
          icon={Database}
          tone="blue"
          title="File 1 — Material Master"
          filename={`${selected.code}_MaterialMaster.xlsx`}
          counts={[
            { label: 'Rows', value: counts.materialMaster.rows },
            { label: 'FG + Ingredients', value: `1 + ${counts.materialMaster.ingredientCount}` },
            { label: 'Sheets', value: '2 (Material + Cover)' },
          ]}
          columns={[
            'Material', 'Industry Sector', 'Material Type', 'Description (EN)',
            'Base UoM', 'Material Group', 'Division', 'Plant', 'Storage Location',
            'MRP Type', 'MRP Controller', 'Procurement Type', 'Valuation Class',
            'Price Control', 'Standard Price', 'Currency', 'Backflush',
          ]}
          fgCode={counts.materialMaster.fgCode}
          onPreview={() => openPreview('mm')}
          onDownload={() => handleDownload('mm')}
          disabled={!isPublishable}
        />
        <FileCard
          icon={Layers}
          tone="emerald"
          title="File 2 — Bill of Material"
          filename={`${selected.code}_BOM.xlsx`}
          counts={[
            { label: 'Header Rows', value: counts.bom.headerRows },
            { label: 'Item Rows', value: counts.bom.itemRows },
            { label: 'Base Qty', value: counts.bom.baseQty },
            { label: 'Sheets', value: '3 (Header + Items + Cover)' },
          ]}
          columns={[
            'BOM Material', 'Plant', 'BOM Usage', 'Alt. BOM', 'Status',
            'Base Quantity', 'Base Unit', 'Valid From', 'Valid To',
            'Item Number', 'Item Category', 'Component', 'Component Qty',
            'Component Unit', 'Backflush', 'Scrap %',
          ]}
          fgCode={counts.bom.fgCode}
          onPreview={() => openPreview('bom')}
          onDownload={() => handleDownload('bom')}
          disabled={!isPublishable}
        />
        <FileCard
          icon={Factory}
          tone="purple"
          title="File 3 — Master Recipe"
          filename={`${selected.code}_MasterRecipe.xlsx`}
          counts={[
            { label: 'Header', value: counts.recipe.headerRows },
            { label: 'Operations', value: counts.recipe.operationRows },
            { label: 'Material Assignments', value: counts.recipe.assignmentRows },
            { label: 'Sheets', value: '4 (Header + Ops + Asgnmt + Cover)' },
          ]}
          columns={[
            'Recipe Group', 'Recipe', 'Plant', 'Recipe Type', 'Status',
            'Material', 'Lot Size From/To', 'Base Quantity', 'Base Unit',
            'Valid From/To', 'Operation', 'Work Center', 'Control Key',
            'Setup Time', 'Machine Time', 'Labor Time',
          ]}
          fgCode={counts.recipe.recipeGroup}
          onPreview={() => openPreview('recipe')}
          onDownload={() => handleDownload('recipe')}
          disabled={!isPublishable}
        />
      </div>

      {/* Premium FMCG-grade enterprise handoff section */}
      <div className="rounded-2xl border border-amber-400/25 fs-navy-gradient fs-spice-pattern p-5 overflow-hidden relative">
        <div className="absolute -top-16 -right-12 w-72 h-72 rounded-full bg-red-600/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-12 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl fs-gold-gradient flex items-center justify-center shrink-0 shadow shadow-amber-700/30">
              <FileSpreadsheet className="w-5 h-5 text-[#0B2447]" strokeWidth={2.4} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-200 text-[9.5px] font-bold uppercase tracking-widest">Controlled Enterprise Handoff</span>
                <span className="px-2 py-0.5 rounded-full bg-red-600/15 border border-red-500/40 text-red-200 text-[9.5px] font-bold uppercase tracking-widest">SAP Migration Ready</span>
              </div>
              <h3 className="text-[18px] font-bold text-white leading-tight tracking-tight">Generate SAP Migration Files</h3>
              <p className="text-[12px] text-slate-300 mt-1">
                Two policy-bounded export paths — SAP-safe dummy handoff and portal-only restricted mapping.
              </p>
            </div>
          </div>

          {/* Two premium action cards */}
          <div className="grid lg:grid-cols-2 gap-3">
            {/* Path 1 — SAP Dummy Handoff (red/gold premium) */}
            <div className="rounded-xl border border-red-500/30 bg-gradient-to-br from-red-600/10 via-amber-500/5 to-red-900/10 p-4 backdrop-blur-sm flex flex-col">
              <div className="flex items-start gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-lg fs-red-gradient flex items-center justify-center shrink-0 shadow shadow-red-900/40 border border-red-300/30">
                  <Download className="w-4 h-4 text-white" strokeWidth={2.4} />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-white leading-tight">Export SAP Dummy Handoff File</p>
                  <p className="text-[11.5px] text-slate-300 mt-0.5 leading-snug">
                    Contains only dummy SAP-safe material, BOM, routing, and factorized quantities.
                  </p>
                </div>
              </div>
              <div className="text-[10.5px] text-slate-400 mb-3 leading-snug">
                <Badge color="emerald" icon={CheckCircle2}>SAP-safe</Badge>
                <span className="ml-1.5">No real ingredient · No real quantities · No real supplier</span>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <Button variant="fmcgRed" size="lg" icon={Download} onClick={() => handleDownload('all')} disabled={!isPublishable || !canPublishToSap(role)}>
                  Download All 3 SAP Files
                </Button>
                {!canPublishToSap(role) && <Badge color="amber" icon={Lock}>Admin only</Badge>}
              </div>
            </div>

            {/* Path 2 — Restricted Formula Mapping (navy lock premium) */}
            <div className="rounded-xl border border-amber-400/30 fs-navy-gradient p-4 backdrop-blur-sm flex flex-col relative overflow-hidden">
              <div className="absolute -top-10 -right-8 w-32 h-32 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />
              <div className="relative flex items-start gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-lg bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-amber-300" strokeWidth={2.4} />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-white leading-tight">Export Restricted Formula Mapping File</p>
                  <p className="text-[11.5px] text-slate-300 mt-0.5 leading-snug">
                    Real-to-dummy mapping. Portal-side only — never share with SAP basis or any non-authorized role.
                  </p>
                </div>
              </div>
              <div className="relative text-[10.5px] text-slate-400 mb-3 leading-snug">
                <Badge color="gold" icon={KeyIcon}>Confidential</Badge>
                <span className="ml-1.5">Available to R&amp;D / QA / Finance / Admin only</span>
              </div>
              <div className="relative mt-auto flex flex-wrap items-center gap-2">
                <Button variant="fmcgGold" size="lg" icon={FileKey} onClick={() => handleDownload('mapping')} disabled={!canPublishToSap(role)}>
                  Download Restricted Mapping
                </Button>
              </div>
            </div>
          </div>

          {/* Warning + audit notice */}
          <div className="mt-3 px-4 py-2.5 rounded-xl bg-red-900/20 border border-red-500/30 backdrop-blur-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-300 mt-0.5 shrink-0" />
            <p className="text-[11.5px] text-red-100 leading-snug">
              <strong className="text-red-200">Watermarked + audit-logged.</strong>
              <span className="text-red-100/85"> Every Restricted Mapping export records the user, timestamp, IP, and recipe ID in the audit trail. Files include a confidentiality watermark page. Distribution of the Restricted Mapping outside portal-authorized roles is a policy violation.</span>
            </p>
          </div>

          {/* File card row — what gets downloaded */}
          <div className="mt-3 grid sm:grid-cols-3 gap-2">
            {[
              { name: `${selected.code}_SAP_Dummy_Handoff.xlsx`,            tone: 'red',    desc: '7 sheets · SAP-safe handoff' },
              { name: `${selected.code}_Restricted_Mapping_CONFIDENTIAL.xlsx`, tone: 'amber',  desc: 'Real ↔ dummy resolver (portal only)' },
              { name: `${selected.code}_Approval_Audit_Log.xlsx`,           tone: 'cream',  desc: 'Triple sign-off audit trail' },
            ].map((f) => (
              <div key={f.name} className={`rounded-lg border px-3 py-2 backdrop-blur-sm flex items-start gap-2 ${
                f.tone === 'red' ? 'border-red-500/30 bg-red-600/10' : f.tone === 'amber' ? 'border-amber-400/30 bg-amber-400/10' : 'border-orange-200/25 bg-orange-200/5'
              }`}>
                <FileSpreadsheet className={`w-4 h-4 mt-0.5 shrink-0 ${
                  f.tone === 'red' ? 'text-red-300' : f.tone === 'amber' ? 'text-amber-300' : 'text-orange-200'
                }`} />
                <div>
                  <code className="text-[11px] text-white font-mono break-all">{f.name}</code>
                  <p className="text-[10px] text-slate-400 mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SAP integration design notes */}
      <Card title="How These Files Map to SAP" subtitle="Standard S/4HANA Migration Cockpit (LTMC) object templates">
        <div className="grid sm:grid-cols-3 gap-3">
          <Note title="MM — Material Master" tone="blue" desc="SAP MM object 'Product (S4_MM_PRODUCT)' / LSMW project ZMMMAT. Maps to MARA, MAKT, MARM, MARC, MBEW tables." />
          <Note title="MM — Bill of Material" tone="emerald" desc="SAP PP object 'Bill of Material (S4_PP_BOM)'. Maps to STKO header + STPO items." />
          <Note title="PP — Master Recipe" tone="purple" desc="SAP PP-PI object 'Master Recipe (S4_PP_RECIPE)'. Maps to PLKO (recipe), PLPO (operations), PLMZ (material assignment)." />
        </div>
        <p className="mt-3 text-[11px] text-slate-400">Files use SAP standard template column names so basis team can directly drop into Migration Cockpit without column re-mapping.</p>
      </Card>

      {/* Preview modal */}
      <Modal
        open={!!previewFile}
        onClose={() => setPreviewFile(null)}
        title={previewFile ? `Preview — ${previewFile.title}` : ''}
        maxWidth="max-w-6xl"
      >
        {previewFile && (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            {previewFile.sheets.map((sheet) => (
              <div key={sheet.name}>
                <p className="text-[12px] font-semibold text-blue-300 mb-1.5">Sheet: {sheet.name}</p>
                {sheet.data.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic">Empty sheet.</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-slate-800">
                    <table className="w-full text-[10.5px]">
                      <thead className="bg-slate-900/80">
                        <tr>
                          {Object.keys(sheet.data[0]).map((col) => (
                            <th key={col} className="text-left px-2 py-1.5 font-semibold text-[9.5px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sheet.data.slice(0, 20).map((row, i) => (
                          <tr key={i} className="border-b border-slate-800/60">
                            {Object.values(row).map((v, j) => (
                              <td key={j} className="px-2 py-1 text-slate-200">{String(v ?? '')}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {sheet.data.length > 20 && (
                      <p className="text-[10px] text-slate-500 italic px-2 py-1">… {sheet.data.length - 20} more rows in download</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value, mono }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{label}</p>
      <p className={`text-[12.5px] mt-0.5 ${mono ? 'font-mono' : ''} text-white`}>{value}</p>
    </div>
  );
}

function Note({ title, tone, desc }) {
  const tones = {
    blue:    'border-blue-500/30 bg-blue-500/5 text-blue-300',
    emerald: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300',
    purple:  'border-purple-500/30 bg-purple-500/5 text-purple-300',
  };
  return (
    <div className={`rounded-xl border px-3 py-3 ${tones[tone]}`}>
      <p className="text-[12px] font-semibold text-white mb-1">{title}</p>
      <p className="text-[11px] text-slate-300 leading-snug">{desc}</p>
    </div>
  );
}

function FileCard({ icon: Icon, tone = 'blue', title, filename, counts, columns, fgCode, onPreview, onDownload, disabled }) {
  const tones = {
    blue:    { border: 'border-blue-500/30',    bg: 'from-blue-500/10 to-blue-500/5',       icon: 'text-blue-300' },
    emerald: { border: 'border-emerald-500/30', bg: 'from-emerald-500/10 to-emerald-500/5', icon: 'text-emerald-300' },
    purple:  { border: 'border-purple-500/30',  bg: 'from-purple-500/10 to-purple-500/5',   icon: 'text-purple-300' },
  };
  const t = tones[tone];
  return (
    <div className={`rounded-xl border ${t.border} bg-gradient-to-br ${t.bg} p-4 backdrop-blur flex flex-col`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-5 h-5 ${t.icon}`} />
        <div>
          <p className="text-[13px] font-bold text-white leading-tight">{title}</p>
          <code className="text-[10.5px] text-amber-300">{filename}</code>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 mt-2 mb-3">
        {counts.map((c) => (
          <div key={c.label}>
            <p className="text-[9.5px] uppercase tracking-wider text-slate-500 font-semibold">{c.label}</p>
            <p className="text-[12px] text-white font-semibold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-3">
        <p className="text-[9.5px] uppercase tracking-wider text-slate-500 font-semibold mb-1">Anchor</p>
        <code className="text-[11px] text-emerald-300 font-mono">{fgCode}</code>
      </div>

      <div className="mb-3 flex-1">
        <p className="text-[9.5px] uppercase tracking-wider text-slate-500 font-semibold mb-1">SAP Columns ({columns.length})</p>
        <div className="flex flex-wrap gap-1">
          {columns.slice(0, 8).map((c) => (
            <span key={c} className="px-1.5 py-0.5 rounded text-[9.5px] bg-slate-800/60 text-slate-300 border border-slate-700/60">{c}</span>
          ))}
          {columns.length > 8 && <span className="px-1.5 py-0.5 rounded text-[9.5px] text-slate-500">+{columns.length - 8} more</span>}
        </div>
      </div>

      <div className="flex gap-2 mt-auto">
        <Button variant="ghost" icon={Eye} size="sm" onClick={onPreview}>Preview</Button>
        <Button variant="primary" icon={Download} size="sm" onClick={onDownload} disabled={disabled}>Download</Button>
      </div>
    </div>
  );
}
