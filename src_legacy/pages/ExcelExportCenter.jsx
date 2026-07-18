import { useMemo, useState } from 'react';
import {
  FileSpreadsheet, Download, ShieldCheck, ShieldAlert, ShieldOff, Lock,
  CheckCircle2, AlertOctagon, Database, FileKey, EyeOff,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import {
  downloadSapSafeExport, downloadRestrictedMappingExport, validateExportLeakage,
} from '../utils/excelExporter';
import { addAuditLog, getAuditLogs } from '../utils/audit';
import {
  canExportDummyHandoff, canExportRestrictedMapping, canSeeDummyOnly,
} from '../utils/security';
import { SUPPLIER_MAPPING, MODEL_A_MATERIALS } from '../data/mockData';

const SAFE_SHEETS = [
  { name: 'Material_Master_Coded',   desc: 'Coded FG + raw materials. Generic descriptions only.' },
  { name: 'BOM_Coded',               desc: 'Component lines with SAP fake qty = 1 EA.' },
  { name: 'Master_Recipe_Generic',   desc: 'Operations use generic text + standard times.' },
  { name: 'Supplier_Dummy',          desc: 'Dummy vendor codes (SUPP_*) + generic names.' },
  { name: 'Purchase_Cycle',          desc: 'SAP POs against dummy materials + placeholder prices.' },
  { name: 'Production_Flow',         desc: 'Process orders + dummy consumption + yields.' },
  { name: 'SAP_Payload_Summary',     desc: 'Per-object leakage check and export readiness.' },
];

const RESTRICTED_SHEETS = [
  { name: 'Real_To_Dummy_Mapping',   desc: 'Tokenized real ↔ dummy material lookup.' },
  { name: 'Quantity_Factorization',  desc: 'Real qty ↔ SAP fake qty conversion (per component).' },
  { name: 'Real_Supplier_Mapping',   desc: 'Dummy vendor code ↔ real supplier identity + spend.' },
  { name: 'Approval_Log',            desc: 'R&D + QA + Finance sign-offs per material/version.' },
  { name: 'Audit_Log',               desc: 'Every sensitive action timestamped + IP-stamped.' },
];

const FORBIDDEN_IN_SAFE = [
  'Real material names', 'Real ingredient names', 'Real suppliers',
  'Real quantities', 'Real SOPs / process steps', 'Real costs',
];

export default function ExcelExportCenter({ currentUser, recipes, procurementDocs, productionMirror, onAddToast }) {
  const role = currentUser.role;
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const [lastSafeRun, setLastSafeRun] = useState(null);
  const [lastRestrictedRun, setLastRestrictedRun] = useState(null);

  const leak = useMemo(
    () => validateExportLeakage({ recipes, suppliers: SUPPLIER_MAPPING, procurementDocs, productionMirror }),
    [recipes, procurementDocs, productionMirror],
  );

  const runLeakScan = () => {
    log({
      module: 'Excel Export Center', action: 'Leakage validation run',
      objectId: 'safe-export', sensitive: false,
      details: leak.safe ? 'CLEAN — 0 violations' : `${leak.violations.length} violation(s) found`,
    });
    onAddToast({
      type: leak.safe ? 'success' : 'error',
      title: 'Leakage scan complete',
      message: leak.safe ? 'SAP-safe export is clean.' : `${leak.violations.length} violation(s) found — export blocked.`,
    });
  };

  const downloadSafe = () => {
    if (!canExportDummyHandoff(role)) {
      return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Your role cannot export SAP-safe handoff.' });
    }
    if (!leak.safe) {
      log({
        module: 'Excel Export Center', action: 'Leakage validation FAILED — export blocked',
        objectId: 'safe-export', sensitive: true, result: 'Blocked',
        details: `${leak.violations.length} violation(s): ${leak.violations.slice(0, 3).map((v) => v.type).join(', ')}…`,
      });
      onAddToast({
        type: 'error', title: 'Export blocked',
        message: `Leakage validation failed (${leak.violations.length} violations). Resolve before exporting.`,
      });
      setLastSafeRun({ ts: new Date(), safe: false, count: leak.violations.length });
      return;
    }
    log({
      module: 'Excel Export Center', action: 'Leakage validation PASSED',
      objectId: 'safe-export', sensitive: false,
      details: 'SAP-safe export pre-flight check: 0 violations',
    });
    downloadSapSafeExport({ recipes, suppliers: SUPPLIER_MAPPING, procurementDocs, productionMirror }, 'CLEAN');
    log({
      module: 'Excel Export Center', action: 'SAP Safe Export downloaded',
      objectId: 'safe-export', sensitive: false,
      details: `7-sheet SAP-safe workbook (${recipes.length} recipes, ${procurementDocs.length} POs)`,
    });
    onAddToast({ type: 'success', title: 'SAP Safe Export downloaded', message: 'Workbook delivered. No real data included.' });
    setLastSafeRun({ ts: new Date(), safe: true });
  };

  const downloadRestricted = () => {
    if (!canExportRestrictedMapping(role)) {
      log({
        module: 'Excel Export Center', action: 'Restricted export blocked',
        objectId: 'restricted-export', sensitive: true, result: 'Blocked',
        details: `Role ${role} attempted restricted export and was denied`,
      });
      return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Restricted mapping export is for R&D / QA / Finance / Admin only.' });
    }
    const auditLogs = getAuditLogs();
    downloadRestrictedMappingExport({
      recipes, suppliers: SUPPLIER_MAPPING, modelAMaterials: MODEL_A_MATERIALS, auditLogs,
    });
    log({
      module: 'Excel Export Center', action: 'Restricted Mapping Export downloaded',
      objectId: 'restricted-export', sensitive: true,
      details: `Confidential 5-sheet mapping (${recipes.length} recipes, ${SUPPLIER_MAPPING.length} suppliers)`,
    });
    onAddToast({ type: 'success', title: 'Restricted Mapping Export downloaded', message: 'CONFIDENTIAL — do not share outside the portal.' });
    setLastRestrictedRun({ ts: new Date() });
  };

  const dummyOnly = canSeeDummyOnly(role);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={FileSpreadsheet}
        title="Excel Export Center"
        subtitle="API / Export Layer — sanitized SAP handoff and (separately) restricted portal-side mapping"
        badge={<Badge color={leak.safe ? 'emerald' : 'red'} icon={leak.safe ? ShieldCheck : ShieldAlert}>
          {leak.safe ? 'Leakage: 0' : `${leak.violations.length} violation(s)`}
        </Badge>}
        actions={
          <Button variant="ghost" icon={ShieldCheck} onClick={runLeakScan}>Run Leakage Scan</Button>
        }
      />

      {/* Premium 3-card banner: status + 2 exports */}
      <div className="grid lg:grid-cols-3 gap-3">
        {/* Leakage gate */}
        <div className={`rounded-2xl border p-4 ${leak.safe ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/40 bg-red-500/10'}`}>
          <div className="flex items-center gap-2 mb-1.5">
            {leak.safe ? <CheckCircle2 className="w-5 h-5 text-emerald-300" /> : <AlertOctagon className="w-5 h-5 text-red-300" />}
            <p className="text-[14px] font-bold text-white tracking-tight">Leakage Gate</p>
          </div>
          {leak.safe ? (
            <p className="text-[12px] text-emerald-100/90 leading-snug">
              All real names, real ingredients, real suppliers, real quantities, real SOPs and real costs are absent from the SAP-safe export. Export unblocked.
            </p>
          ) : (
            <div>
              <p className="text-[12px] text-red-100/90 leading-snug">
                <span className="font-semibold">Export blocked.</span> {leak.violations.length} violation(s) detected:
              </p>
              <ul className="mt-1.5 space-y-1 max-h-32 overflow-y-auto">
                {leak.violations.slice(0, 8).map((v, i) => (
                  <li key={i} className="text-[11px] text-red-100/80">
                    • <code className="text-red-200">{v.type}</code> — {v.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {FORBIDDEN_IN_SAFE.map((label) => (
              <span key={label} className="text-[10.5px] text-slate-300 flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/50 border border-slate-800">
                <EyeOff className="w-3 h-3 text-amber-300" /> {label}
              </span>
            ))}
          </div>
        </div>

        {/* SAP Safe Export card */}
        <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-slate-900/40 p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-1.5">
            <Database className="w-5 h-5 text-blue-300" />
            <p className="text-[14px] font-bold text-white tracking-tight">SAP Safe Export</p>
            <Badge color="blue">SAP Ops · OK to share</Badge>
          </div>
          <p className="text-[12px] text-slate-300 leading-snug">7 sheets · Material / BOM / Recipe / Supplier / PO / Production / Summary. No real data — safe for SAP basis upload.</p>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {SAFE_SHEETS.map((s) => (
              <div key={s.name} className="rounded border border-blue-500/20 bg-slate-950/40 px-2 py-1.5">
                <code className="text-[10px] text-blue-200 font-semibold">{s.name}</code>
                <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-auto pt-3">
            <Button variant="primary" icon={Download} onClick={downloadSafe} disabled={!leak.safe || !canExportDummyHandoff(role)} className="w-full justify-center">
              Download SAP Safe Export
            </Button>
            {lastSafeRun && (
              <p className="text-[10.5px] mt-1.5 text-slate-400">
                Last run: {lastSafeRun.ts.toLocaleString()} · {lastSafeRun.safe ? <span className="text-emerald-300">OK</span> : <span className="text-red-300">Blocked</span>}
              </p>
            )}
          </div>
        </div>

        {/* Restricted Mapping card */}
        <div className={`rounded-2xl border p-4 flex flex-col ${dummyOnly ? 'border-red-500/40 bg-red-500/10' : 'border-amber-400/30 bg-gradient-to-br from-amber-400/10 to-slate-900/40'}`}>
          <div className="flex items-center gap-2 mb-1.5">
            <FileKey className="w-5 h-5 text-amber-300" />
            <p className="text-[14px] font-bold text-white tracking-tight">Restricted Mapping Export</p>
            <Badge color="gold">R&D / QA / Finance / Admin</Badge>
          </div>
          <p className="text-[12px] text-slate-300 leading-snug">5 sheets — confidential real ↔ dummy + factorization + supplier mapping + approvals + audit. Never share with SAP Ops.</p>
          <div className="mt-3 grid grid-cols-1 gap-1.5">
            {RESTRICTED_SHEETS.map((s) => (
              <div key={s.name} className="rounded border border-amber-400/30 bg-slate-950/40 px-2 py-1.5">
                <code className="text-[10px] text-amber-200 font-semibold">{s.name}</code>
                <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-auto pt-3">
            {dummyOnly ? (
              <div className="rounded border border-red-500/40 bg-red-500/10 px-2 py-2 text-[11px] text-red-200 flex items-center gap-1.5">
                <ShieldOff className="w-3.5 h-3.5" />
                <span>SAP Operations role cannot access restricted mapping.</span>
              </div>
            ) : (
              <Button variant="fmcgGold" icon={FileKey} onClick={downloadRestricted} disabled={!canExportRestrictedMapping(role)} className="w-full justify-center">
                Download Restricted Mapping
              </Button>
            )}
            {lastRestrictedRun && (
              <p className="text-[10.5px] mt-1.5 text-slate-400">Last run: {lastRestrictedRun.ts.toLocaleString()}</p>
            )}
          </div>
        </div>
      </div>

      {/* Export rules */}
      <Card title="Export rules" subtitle="What goes where, and who is allowed to download what">
        <div className="grid md:grid-cols-2 gap-3 text-[12px]">
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
            <p className="text-[12px] font-bold text-blue-200 mb-1.5 flex items-center gap-1.5"><Database className="w-4 h-4" />SAP Safe Export — what's allowed</p>
            <ul className="space-y-0.5 text-slate-200">
              <li>✓ Dummy material codes (e.g. <code className="text-blue-200">REF_X7G9_003</code>)</li>
              <li>✓ Generic descriptions ("Restricted Component 003")</li>
              <li>✓ SAP fake quantities (typically 1 EA)</li>
              <li>✓ Dummy vendor codes (SUPP_*)</li>
              <li>✓ Generic operation text ("Execute generic blending operation")</li>
              <li>✓ Placeholder costs / standard prices</li>
            </ul>
          </div>
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-3">
            <p className="text-[12px] font-bold text-amber-200 mb-1.5 flex items-center gap-1.5"><Lock className="w-4 h-4" />Restricted Mapping — portal only</p>
            <ul className="space-y-0.5 text-slate-200">
              <li>✓ Real material names (e.g. "Secret Spice Blend X7")</li>
              <li>✓ Real quantities (e.g. "32.5 KG real = 1 EA SAP")</li>
              <li>✓ Real supplier identities + contacts</li>
              <li>✓ Approval log (R&D + QA + Finance)</li>
              <li>✓ Full audit trail (every sensitive action)</li>
              <li>✗ Never sent to SAP. Never exposed to SAP Operations role.</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
