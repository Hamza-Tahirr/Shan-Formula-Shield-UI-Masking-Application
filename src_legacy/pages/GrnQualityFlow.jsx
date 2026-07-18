import { useState, useMemo } from 'react';
import {
  Truck, FlaskRound, ShieldCheck, CheckCircle2, AlertOctagon,
  ArrowRight, Zap, Lock, ClipboardCheck, Beaker, Eye, EyeOff,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import StatusPill from '../components/common/StatusPill';
import SensitivityChip from '../components/common/SensitivityChip';
import { GRN_DOCUMENTS } from '../data/mockData';
import { addAuditLog } from '../utils/audit';
import { canSeeDummyOnly, canViewRealQuantity, canApproveRecipe } from '../utils/security';
import { formatDateTime, formatNumber } from '../utils/formatters';

const GRN_TIMELINE = [
  { n: 1, title: 'SAP GR Posted',          desc: 'Operator posts 101 movement against dummy material in S/4HANA' },
  { n: 2, title: 'Inspection Lot Created', desc: 'SAP creates quality inspection lot on dummy material' },
  { n: 3, title: 'Portal Mirror',          desc: 'Portal links dummy material → real ingredient, real lot, real qty' },
  { n: 4, title: 'QA Samples Drawn',       desc: 'Lab tests captured in portal — sensitive spec text never reaches SAP' },
  { n: 5, title: 'Usage Decision',         desc: 'Accept / Quarantine / Reject — written back as standard SAP UD' },
  { n: 6, title: 'Audit Trail',            desc: 'Every QC observation timestamped and exportable for compliance' },
];

export default function GrnQualityFlow({ currentUser, onAddToast }) {
  const role = currentUser.role;
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });
  const [docs, setDocs] = useState(GRN_DOCUMENTS);
  const [selectedId, setSelectedId] = useState(docs[0].id);
  const selected = useMemo(() => docs.find((d) => d.id === selectedId), [docs, selectedId]);

  const kpis = useMemo(() => ({
    open: docs.filter((d) => d.qcStatus !== 'Released').length,
    released: docs.filter((d) => d.qcStatus === 'Released').length,
    quarantine: docs.filter((d) => d.qcStatus === 'Quarantine').length,
    failures: docs.reduce((s, d) => s + d.qcResults.filter((r) => r.result !== 'Pass').length, 0),
  }), [docs]);

  const simulate = () => {
    log({ module: 'GRN & Quality', action: 'SAP GR event simulated', objectId: 'event-listener', sensitive: false, details: `${docs.length} GR events ingested from SAP` });
    onAddToast({ type: 'info', title: 'SAP GR events ingested', message: `${docs.length} goods receipts mirrored to portal.` });
  };

  const acceptLot = (doc) => {
    if (!canApproveRecipe(role)) {
      return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Usage Decision requires QA / Admin role.' });
    }
    const next = docs.map((d) => d.id === doc.id ? {
      ...d, qcStatus: 'Released', qcUsageDecision: 'Accepted',
      qcSignedBy: currentUser.name, qcSignedAt: formatDateTime(new Date()),
      portalStatus: 'GR Mirrored · Real Lot Stored',
    } : d);
    setDocs(next);
    log({ module: 'GRN & Quality', action: 'Usage decision: Accepted', objectId: doc.id, sensitive: true, details: `${doc.realIngredient} lot ${doc.realLotNumber} cleared for production` });
    onAddToast({ type: 'success', title: 'Lot released', message: `${doc.id} accepted.` });
  };

  const rejectLot = (doc) => {
    if (!canApproveRecipe(role)) {
      return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Usage Decision requires QA / Admin role.' });
    }
    const next = docs.map((d) => d.id === doc.id ? {
      ...d, qcStatus: 'Rejected', qcUsageDecision: 'Rejected',
      qcSignedBy: currentUser.name, qcSignedAt: formatDateTime(new Date()),
      portalStatus: 'Blocked — Reject Posting to SAP',
    } : d);
    setDocs(next);
    log({ module: 'GRN & Quality', action: 'Usage decision: Rejected', objectId: doc.id, sensitive: true, details: `${doc.realIngredient} lot ${doc.realLotNumber} rejected — supplier notified` });
    onAddToast({ type: 'error', title: 'Lot rejected', message: `${doc.id} rejected — supplier escalation triggered.` });
  };

  const dummyOnly = canSeeDummyOnly(role);
  const showReal = !dummyOnly;
  const showRealQty = canViewRealQuantity(role);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Truck}
        title="GRN + Quality Flow"
        subtitle="SAP posts goods receipts on dummy materials. Portal mirrors real lot + runs QC inspection lot."
        badge={<Badge color="gold" icon={ShieldCheck}>QC sealed</Badge>}
        actions={<Button variant="emerald" icon={Zap} onClick={simulate}>Simulate SAP GR Event</Button>}
      />

      {/* Stat tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile color="amber"   icon={ClipboardCheck} label="Open Inspections" value={kpis.open} />
        <StatTile color="emerald" icon={CheckCircle2}   label="Released Lots"    value={kpis.released} />
        <StatTile color="red"     icon={AlertOctagon}   label="In Quarantine"    value={kpis.quarantine} />
        <StatTile color="gold"    icon={Beaker}         label="QC Failures (4w)" value={kpis.failures} />
      </div>

      {/* GRN List */}
      <Card title="Goods receipts (SAP) ↔ inspection lots (Portal)" subtitle="Click a GRN row to drill into the inspection lot">
        <DataTable
          dense
          columns={[
            { key: 'id', header: 'GRN', render: (r) => <code className="text-amber-200 text-[11px]">{r.id}</code> },
            { key: 'sapMatDoc', header: 'SAP Mat Doc', render: (r) => <code className="text-blue-300 text-[11px]">{r.sapMatDoc}</code> },
            { key: 'dummyMaterial', header: 'SAP Material', render: (r) => <code className="text-[11px] text-slate-200">{r.dummyMaterial}</code> },
            { key: 'dummyQty', header: 'SAP Qty', render: (r) => <span className="text-slate-200">{r.dummyQty} {r.dummyUom}</span> },
            { key: 'realIngredient', header: 'Real Ingredient', render: (r) => (
              <span className={dummyOnly ? 'text-amber-300 italic' : 'text-white font-medium'}>
                {dummyOnly ? '— Restricted —' : r.realIngredient}
              </span>
            )},
            { key: 'realReceivedQty', header: 'Real Qty', render: (r) => (
              <span className={!showRealQty ? 'text-amber-300 italic' : 'text-emerald-200'}>
                {showRealQty ? `${formatNumber(r.realReceivedQty, 2)} ${r.realUom}` : 'Hidden'}
              </span>
            )},
            { key: 'realLotNumber', header: 'Lot', render: (r) => (
              <code className={dummyOnly ? 'text-amber-300 text-[11px] italic' : 'text-amber-200 text-[11px]'}>
                {dummyOnly ? 'Hidden' : r.realLotNumber}
              </code>
            )},
            { key: 'qcStatus', header: 'QC Status', render: (r) => <StatusPill status={r.qcStatus} /> },
            { key: 'qcUsageDecision', header: 'UD', render: (r) => <Badge color={r.qcUsageDecision === 'Accepted' ? 'emerald' : r.qcUsageDecision === 'Rejected' ? 'red' : 'amber'}>{r.qcUsageDecision}</Badge> },
          ]}
          rows={docs}
          onRowClick={(r) => setSelectedId(r.id)}
        />
      </Card>

      {/* Drill-down */}
      {selected && (
        <Card
          title={`Inspection lot · ${selected.qcInspectionLot}`}
          subtitle={`SAP material doc ${selected.sapMatDoc} → Real lot ${dummyOnly ? '[redacted]' : selected.realLotNumber}`}
          badge={<SensitivityChip level="Critical" />}
        >
          {/* Side-by-side SAP vs Portal */}
          <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-3 items-start">
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-3">
              <p className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold flex items-center gap-1">
                <EyeOff className="w-3 h-3" /> SAP DUMMY VIEW (what operators see)
              </p>
              <p className="text-[12.5px] text-white mt-2"><span className="text-slate-400">Material:</span> <code className="text-blue-200">{selected.dummyMaterial}</code></p>
              <p className="text-[12px] text-slate-300"><span className="text-slate-400">Supplier:</span> <code className="text-blue-200">{selected.dummySupplier}</code></p>
              <p className="text-[12px] text-slate-300 mt-0.5"><span className="text-slate-400">GR Qty:</span> {selected.dummyQty} {selected.dummyUom}</p>
              <p className="text-[12px] text-slate-300 mt-0.5"><span className="text-slate-400">Plant / Loc:</span> {selected.plant} / {selected.storageLoc}</p>
              <p className="text-[12px] text-slate-300 mt-0.5"><span className="text-slate-400">Posting:</span> {selected.grPostingDate}</p>
              <p className="text-[12px] text-slate-300 mt-0.5"><span className="text-slate-400">Insp Lot:</span> <code className="text-blue-200">{selected.qcInspectionLot}</code></p>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-400 mx-auto mt-12" />
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
              <p className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold flex items-center gap-1">
                <Eye className="w-3 h-3" /> PORTAL REAL VIEW (R&D / QA / Finance / Admin)
              </p>
              <p className="text-[12.5px] text-white mt-2">
                <span className="text-slate-400">Ingredient:</span>{' '}
                {showReal ? <span className="text-white font-semibold">{selected.realIngredient}</span> : <span className="text-amber-300 italic">Hidden</span>}
              </p>
              <p className="text-[12px] text-slate-300">
                <span className="text-slate-400">Supplier:</span>{' '}
                {showReal ? selected.realSupplier : <span className="text-amber-300 italic">Hidden</span>}
              </p>
              <p className="text-[12px] text-slate-300 mt-0.5">
                <span className="text-slate-400">Real Qty:</span>{' '}
                {showRealQty
                  ? <span className="text-emerald-200">{formatNumber(selected.realReceivedQty, 2)} {selected.realUom}</span>
                  : <span className="text-amber-300 italic">Hidden</span>}
              </p>
              <p className="text-[12px] text-slate-300 mt-0.5">
                <span className="text-slate-400">Real Lot:</span>{' '}
                {showReal ? <code className="text-amber-200">{selected.realLotNumber}</code> : <span className="text-amber-300 italic">Hidden</span>}
              </p>
              <p className="text-[12px] text-slate-300 mt-0.5"><span className="text-slate-400">Portal:</span> {selected.portalStatus}</p>
              <p className="text-[12px] text-slate-300 mt-0.5"><span className="text-slate-400">Signed by:</span> {selected.qcSignedBy || '— pending —'}</p>
            </div>
          </div>

          {/* QC Test Results */}
          <div className="mt-4">
            <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold mb-2 flex items-center gap-1.5">
              <FlaskRound className="w-3.5 h-3.5" /> Quality test results <span className="text-slate-500 normal-case font-medium ml-1">({selected.qcSampleSize} samples)</span>
            </p>
            <DataTable
              dense
              rows={selected.qcResults}
              columns={[
                { key: 'test',     header: 'Test',     render: (r) => <span className="text-white font-medium">{r.test}</span> },
                { key: 'spec',     header: 'Spec',     render: (r) => <code className="text-[11px] text-slate-300">{r.spec}</code> },
                { key: 'observed', header: 'Observed', render: (r) => <code className="text-[11px] text-amber-200">{r.observed}</code> },
                { key: 'result',   header: 'Result',   render: (r) => <Badge color={r.result === 'Pass' ? 'emerald' : 'red'}>{r.result}</Badge> },
              ]}
            />
          </div>

          {/* Actions */}
          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <Button variant="emerald" icon={CheckCircle2} onClick={() => acceptLot(selected)} disabled={!canApproveRecipe(role)}>
              Post Usage Decision: Accept
            </Button>
            <Button variant="red" icon={AlertOctagon} onClick={() => rejectLot(selected)} disabled={!canApproveRecipe(role)}>
              Reject Lot & Notify Supplier
            </Button>
            <span className="text-[11px] text-slate-400 ml-1 flex items-center gap-1.5">
              <Lock className="w-3 h-3" /> Real lot number, supplier and observed values are stored portal-side only.
            </span>
          </div>
        </Card>
      )}

      {/* Process Steps */}
      <Card title="GRN + Quality flow" subtitle="From SAP GR posting to portal usage decision">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {GRN_TIMELINE.map((s) => (
            <div key={s.n} className="rounded-xl border border-amber-400/20 bg-slate-950/40 px-2.5 py-2.5">
              <div className="w-6 h-6 rounded-md fs-gold-gradient text-[#0B2447] flex items-center justify-center text-[11px] font-bold">{s.n}</div>
              <p className="text-[12px] font-semibold text-white mt-1.5 leading-tight">{s.title}</p>
              <p className="text-[10.5px] text-slate-400 leading-snug mt-0.5">{s.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function StatTile({ color, icon: Icon, label, value }) {
  const tones = {
    amber:   'border-amber-400/30 bg-amber-500/10 text-amber-200',
    emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    red:     'border-red-500/30 bg-red-500/10 text-red-200',
    gold:    'border-amber-300/40 bg-amber-400/10 text-amber-100',
  };
  return (
    <div className={`rounded-xl border px-3 py-3 ${tones[color] || tones.amber}`}>
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" />
        <p className="text-[10.5px] uppercase tracking-wider font-bold opacity-80">{label}</p>
      </div>
      <p className="text-[26px] font-extrabold text-white leading-none mt-1.5">{value}</p>
    </div>
  );
}
