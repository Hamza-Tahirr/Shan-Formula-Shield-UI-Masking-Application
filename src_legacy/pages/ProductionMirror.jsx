import { Factory, Zap, ArrowRight, Activity, FlaskConical } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import Timeline from '../components/common/Timeline';
import { addAuditLog } from '../utils/audit';
import { canMirrorProduction, canSeeDummyOnly } from '../utils/security';
import { formatPercent, formatNumber } from '../utils/formatters';
import { apiClient } from '../utils/apiClient';

export default function ProductionMirror({ currentUser, productionMirror, onUpdateProduction, onAddToast }) {
  const role = currentUser.role;
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const simulate = async () => {
    const events = await apiClient.materialDocuments();
    log({ module: 'Production Mirror', action: 'SAP confirmation event simulated', objectId: 'mat-doc', sensitive: false, details: `${events.length} material docs received` });
    onAddToast({ type: 'info', title: 'SAP confirmations ingested', message: `${events.length} material documents.` });
  };

  const mirror = () => {
    if (!canMirrorProduction(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Mirroring restricted.' });
    log({ module: 'Production Mirror', action: 'Real consumption mirrored', objectId: 'all', sensitive: true, details: 'Dummy → real consumption mirrored' });
    onAddToast({ type: 'success', title: 'Mirror complete', message: 'Real ingredient ledger updated.' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Factory}
        title="Production Mirror"
        subtitle="Mirror dummy SAP consumption into the real portal ledger; calculate true yields and confidential production details"
        badge={<Badge color="emerald" icon={Activity}>Live mirror</Badge>}
        actions={
          <div className="flex gap-2">
            <Button variant="ghost" icon={Zap} onClick={simulate}>Simulate SAP Confirmation Event</Button>
            <Button variant="emerald" icon={FlaskConical} onClick={mirror}>Mirror Real Consumption</Button>
          </div>
        }
      />

      <Card title="Production confirmations" subtitle="SAP dummy consumption ↔ portal real consumption">
        <DataTable
          dense
          columns={[
            { key: 'sapOrder', header: 'SAP Order', render: (r) => <code className="text-blue-300 text-[11px]">{r.sapOrder}</code> },
            { key: 'batch', header: 'Batch', render: (r) => <code className="text-[11px] text-slate-300">{r.batch}</code> },
            { key: 'dummyMaterial', header: 'Dummy Material', render: (r) => <code className="text-[11px] text-blue-200">{r.dummyMaterial}</code> },
            { key: 'dummyQty', header: 'Dummy Qty', render: (r) => `${r.dummyQty} ${r.dummyUom}` },
            { key: 'realIngredient', header: 'Real Ingredient', render: (r) => <span className={canSeeDummyOnly(role) ? 'text-amber-300 italic' : 'text-white font-medium'}>{canSeeDummyOnly(role) ? 'Hidden by policy' : r.realIngredient}</span> },
            { key: 'realQty', header: 'Real Qty', render: (r) => <span className={canSeeDummyOnly(role) ? 'text-amber-300 italic' : 'text-emerald-200'}>{canSeeDummyOnly(role) ? 'Hidden' : `${r.realQty} ${r.realUom}`}</span> },
            { key: 'input', header: 'Input', render: (r) => formatNumber(r.input, 1) + ' KG' },
            { key: 'output', header: 'Output', render: (r) => formatNumber(r.output, 1) + ' KG' },
            { key: 'yieldPct', header: 'Yield', render: (r) => <Badge color={r.yieldPct >= 98 ? 'emerald' : 'amber'}>{formatPercent(r.yieldPct)}</Badge> },
            { key: 'loss', header: 'Loss', render: (r) => formatNumber(r.loss, 1) + ' KG' },
          ]}
          rows={productionMirror}
        />
      </Card>

      <Card title="Mirror flow" subtitle="How SAP dummy consumption becomes real portal yield">
        <div className="flex items-center justify-between gap-3 overflow-x-auto">
          <Step icon="①" title="SAP confirmation" desc="Operator confirms 261 movement on dummy material" />
          <ArrowRight className="w-4 h-4 text-slate-500" />
          <Step icon="②" title="Token resolver" desc="Dummy → real ingredient via Token Registry" />
          <ArrowRight className="w-4 h-4 text-slate-500" />
          <Step icon="③" title="Real ledger" desc="Portal updates real consumption + yield + loss" />
          <ArrowRight className="w-4 h-4 text-slate-500" />
          <Step icon="④" title="Audit trail" desc="Every mirror step recorded for compliance" />
        </div>
      </Card>

      <Card title="Recent mirror events" subtitle="Sensitive production data — restricted view">
        <Timeline items={productionMirror.map((p) => ({ ts: p.confirmedAt, title: `${canSeeDummyOnly(role) ? p.dummyMaterial : p.realIngredient} consumed on ${p.batch}`, sub: canSeeDummyOnly(role) ? `Dummy: ${p.dummyQty} ${p.dummyUom}` : `Real: ${p.realQty} ${p.realUom} · Yield ${formatPercent(p.yieldPct)}` }))} />
      </Card>
    </div>
  );
}

function Step({ icon, title, desc }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2.5 min-w-[180px]">
      <p className="text-[10px] text-slate-500 font-bold">{icon}</p>
      <p className="text-[12px] font-semibold text-white">{title}</p>
      <p className="text-[10.5px] text-slate-400 leading-snug">{desc}</p>
    </div>
  );
}
