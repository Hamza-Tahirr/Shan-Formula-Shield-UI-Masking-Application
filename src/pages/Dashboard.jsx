import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical, KeyRound, PackageCheck, ShieldCheck, ScanSearch, ShieldAlert,
  FileSpreadsheet, Activity, ArrowRight, Lock,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import StatCard from '../components/common/StatCard.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import Button from '../components/common/Button.jsx';

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  return `${Math.floor(hrs / 24)} d ago`;
}

function PhaseCard({ title, steps, onClick }) {
  const done = steps.filter((s) => s.done).length;
  const pct = Math.round((done / steps.length) * 100);
  return (
    <button type="button" onClick={onClick} className="rounded-md border border-line bg-card p-4 text-left shadow-sm transition-colors hover:border-sapblue">
      <div className="flex items-center justify-between">
        <h3 className="text-[12.5px] font-semibold text-ink">{title}</h3>
        <span className="text-[11px] font-semibold text-mut">{pct}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded bg-page">
        <div className={`h-full rounded ${pct === 100 ? 'bg-ok' : 'bg-sapblue'}`} style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-3 space-y-1">
        {steps.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-2 text-[11px]">
            <span className="truncate text-body">{s.label}</span>
            <span className={`shrink-0 font-semibold ${s.done ? 'text-ok' : 'text-warn'}`}>{s.done ? 'Done' : 'Open'}</span>
          </li>
        ))}
      </ul>
    </button>
  );
}

export default function Dashboard() {
  const { state, materialsById } = useApp();
  const nav = useNavigate();

  const kpi = useMemo(() => {
    const activeFormulas = state.boms.filter((b) => ['Approved', 'Locked'].includes(b.status)).length
      + state.recipes.filter((r) => r.status === 'Approved').length;
    const lockedMappings = state.tokenMappings.filter((t) => t.lockStatus === 'Locked').length;
    const payloads = state.auditLogs.filter((l) => l.action === 'SAP Safe Excel exported').length;
    const pendingGates = state.processOrders.filter((o) => o.gateStatus !== 'Approved for Release').length;
    const leakagePassed = state.auditLogs.filter((l) => l.action === 'Leakage validation passed').length;
    const restrictedEvents = state.auditLogs.filter((l) => l.result === 'Denied' || l.sensitiveDataAccessed === 'Yes').length;
    return { activeFormulas, lockedMappings, payloads, pendingGates, leakagePassed, restrictedEvents };
  }, [state]);

  const pendingApprovals = useMemo(() => {
    const rows = [];
    state.boms.filter((b) => b.status === 'Submitted').forEach((b) =>
      rows.push({ id: b.bomNumber, type: 'Bill of Material', object: b.bomNumber, status: 'Submitted', owner: 'QA', to: '/bom-formula' }));
    state.recipes.filter((r) => r.status === 'Submitted').forEach((r) =>
      rows.push({ id: r.recipeNumber, type: 'Master Recipe', object: r.recipeNumber, status: 'Submitted', owner: 'QA', to: '/master-recipe' }));
    state.costEstimates.filter((c) => c.status === 'Pending Approval').forEach((c) =>
      rows.push({ id: c.ceNumber, type: 'Cost Estimate', object: c.ceNumber, status: 'Pending Approval', owner: 'Finance', to: '/cost-estimate' }));
    state.processOrders.filter((o) => o.gateStatus !== 'Approved for Release').forEach((o) =>
      rows.push({ id: o.orderNumber, type: 'Release Gate', object: o.orderNumber, status: 'Pending Approvals', owner: 'R&D / QA / Finance', to: '/release-gate' }));
    state.reconciliations.filter((r) => r.status !== 'Signed Off').forEach((r) =>
      rows.push({ id: r.period, type: 'Period Close', object: `Period ${r.period}`, status: 'In Review', owner: 'Finance', to: '/reconciliation' }));
    return rows;
  }, [state]);

  const phase1Done = state.boms.some((b) => b.status === 'Locked');
  const grnPosted = state.grns.length > 0;
  const inspOpen = state.inspections.some((i) => !i.decision);
  const confirmed = state.processOrders.some((o) => o.confirmations.length > 0);
  const teco = state.processOrders.some((o) => o.teco);
  const recOpen = state.reconciliations.some((r) => r.status !== 'Signed Off');

  return (
    <div>
      <PageHeader
        title="Formula Shield ERP Control Tower"
        subtitle="Secure formula governance, tokenized SAP operations, and controlled end-to-end manufacturing execution."
        tagline="Real recipe stays protected. Operations execute safely."
        actions={<Button variant="primary" icon={FileSpreadsheet} onClick={() => nav('/export-center')}>Export Center</Button>}
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={FlaskConical} label="Active Secure Formulas" value={kpi.activeFormulas} sub="Approved BOMs & recipes" onClick={() => nav('/bom-formula')} />
        <StatCard icon={KeyRound} label="Locked Token Mappings" value={kpi.lockedMappings} sub={`${state.tokenMappings.length} total mappings`} onClick={() => nav('/token-registry')} />
        <StatCard icon={PackageCheck} label="SAP Safe Payloads" value={kpi.payloads} tone="info" sub="Validated exports generated" onClick={() => nav('/export-center')} />
        <StatCard icon={ShieldCheck} label="Pending Release Gates" value={kpi.pendingGates} tone={kpi.pendingGates ? 'critical' : 'positive'} sub="Orders awaiting 3-way approval" onClick={() => nav('/release-gate')} />
        <StatCard icon={ScanSearch} label="Leakage Checks Passed" value={kpi.leakagePassed} tone="positive" sub="Zero real-data exposures" onClick={() => nav('/export-center')} />
        <StatCard icon={ShieldAlert} label="Restricted Access Events" value={kpi.restrictedEvents} tone="critical" sub="Sensitive views & denials logged" onClick={() => nav('/audit-logs')} />
      </div>

      {/* Phase overview */}
      <h2 className="fs-section-title mb-2 mt-6">Process Status Overview</h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <PhaseCard title="Phase 1 — Master Data" onClick={() => nav('/material-master')} steps={[
          { label: 'Material Master tokenized', done: true },
          { label: 'BOM / Formula approved', done: phase1Done },
          { label: 'Master Recipe approved', done: state.recipes.some((r) => r.status === 'Approved') },
          { label: 'Factorization locked', done: phase1Done },
        ]} />
        <PhaseCard title="Phase 2 — Purchase" onClick={() => nav('/procurement')} steps={[
          { label: 'PR → PO conversion', done: state.purchaseOrders.length > 0 },
          { label: 'Goods Receipt posted', done: grnPosted },
          { label: 'Quality Inspection', done: !inspOpen },
          { label: 'Supplier Invoice posted', done: state.invoices.length > 0 },
        ]} />
        <PhaseCard title="Phase 3 — Production" onClick={() => nav('/production-orders')} steps={[
          { label: 'Release gate approved', done: state.processOrders.some((o) => o.gateStatus === 'Approved for Release') },
          { label: 'Confirmation + Goods Issue', done: confirmed },
          { label: 'FG Receipt posted', done: state.processOrders.some((o) => o.fgReceipt) },
          { label: 'TECO / Cost closing', done: teco },
        ]} />
        <PhaseCard title="Closing / Reconciliation" onClick={() => nav('/reconciliation')} steps={[
          { label: 'Prior period signed off', done: state.reconciliations.some((r) => r.status === 'Signed Off') },
          { label: 'Current period review', done: !recOpen },
          { label: 'Variance within tolerance', done: true },
          { label: 'COPA assessment', done: !recOpen },
        ]} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        {/* Pending approvals */}
        <div className="overflow-hidden rounded-md border border-line bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <h3 className="text-[13px] font-semibold text-ink">Pending Approvals</h3>
            <span className="rounded-full bg-warn-bg px-2 py-0.5 text-[11px] font-bold text-warn">{pendingApprovals.length}</span>
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {pendingApprovals.length === 0 && <li className="px-4 py-6 text-center text-[12px] text-mut">Nothing pending — all clear.</li>}
            {pendingApprovals.map((p) => (
              <li key={`${p.type}-${p.id}`}>
                <button type="button" onClick={() => nav(p.to)} className="flex w-full items-center justify-between gap-2 border-b border-line/60 px-4 py-2.5 text-left hover:bg-info-bg/60">
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-semibold text-ink">{p.object}</div>
                    <div className="text-[10.5px] text-mut">{p.type} · awaits {p.owner}</div>
                  </div>
                  <StatusChip status={p.status} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent audit events */}
        <div className="overflow-hidden rounded-md border border-line bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <h3 className="text-[13px] font-semibold text-ink">Recent Audit Events</h3>
            <Button variant="ghost" onClick={() => nav('/audit-logs')} className="!h-6 !px-2 !text-[11px]">View all <ArrowRight size={11} /></Button>
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {state.auditLogs.slice(0, 7).map((l) => (
              <li key={l.id} className="border-b border-line/60 px-4 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12px] font-medium text-ink">{l.action}</span>
                  <span className="shrink-0 text-[10px] text-mut">{timeAgo(l.timestamp)}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-mut">
                  <span>{l.user}</span>
                  <span>·</span>
                  <span className="truncate">{l.objectId}</span>
                  {l.sensitiveDataAccessed === 'Yes' && (
                    <span className="ml-auto inline-flex items-center gap-0.5 rounded bg-warn-bg px-1 py-px font-semibold text-amberacc"><Lock size={9} /> sensitive</span>
                  )}
                  {l.result === 'Denied' && <StatusChip status="Denied" />}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          {/* Integration monitor widget */}
          <div className="overflow-hidden rounded-md border border-line bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-ink"><Activity size={14} className="text-sapblue" /> Integration Monitor</h3>
              <StatusChip status="Mock Mode" />
            </div>
            <ul>
              {state.integrationEvents.slice(0, 3).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-2 border-b border-line/60 px-4 py-2">
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-medium text-ink">{e.object}</div>
                    <div className="truncate text-[10px] text-mut">{e.adapter} · {e.direction}</div>
                  </div>
                  <StatusChip status={e.status} />
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => nav('/integration-monitor')} className="w-full px-4 py-2 text-left text-[11px] font-semibold text-sapblue hover:bg-info-bg">
              Open Integration Monitor →
            </button>
          </div>

          {/* Export center widget */}
          <div className="rounded-md border border-line bg-card p-4 shadow-sm">
            <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-ink"><FileSpreadsheet size={14} className="text-sapblue" /> Export Center</h3>
            <p className="mt-1 text-[11px] leading-4 text-mut">
              SAP Safe Dummy Export (validated) and Restricted Mapping Export (authorized roles only).
            </p>
            <div className="mt-3 flex gap-2">
              <Button variant="primary" onClick={() => nav('/export-center')}>SAP Safe Export</Button>
              <Button onClick={() => nav('/export-center')}>Restricted Mapping</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Sample transformation strip */}
      <div className="mt-6 rounded-md border border-line bg-card p-4 shadow-sm">
        <h3 className="fs-section-title">Model A in one line — Portal Creates, SAP Executes</h3>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px]">
          <span className="rounded border border-line bg-page px-3 py-1.5 font-medium text-ink">
            {materialsById['M-RM1'] ? 'Secret Spice Blend X7 · 32.5 KG · Supplier Alpha Foods' : '—'}
          </span>
          <ArrowRight size={16} className="text-amberacc" />
          <span className="rounded border border-warn-line bg-warn-bg px-3 py-1.5 font-medium text-amberacc">
            Tokenize + Factorize + Validate
          </span>
          <ArrowRight size={16} className="text-sapblue" />
          <span className="rounded border border-info-line bg-info-bg px-3 py-1.5 font-mono font-medium text-sapblue-dark">
            RM-Z0003 / REF_X7G9_003 · 1 EA · VEN-90012
          </span>
          <span className="ml-auto text-[11px] text-mut">Mapping held in portal: 1 EA = 32.5 KG real</span>
        </div>
      </div>
    </div>
  );
}
