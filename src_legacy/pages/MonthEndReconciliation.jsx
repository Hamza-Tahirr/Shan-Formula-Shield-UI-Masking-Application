import { useState } from 'react';
import { FileBarChart2, RefreshCw, Calculator, FileSignature, Lock, AlertCircle } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import StatCard from '../components/common/StatCard';
import { canSignOffReconciliation, canViewRealCost } from '../utils/security';
import { addAuditLog } from '../utils/audit';
import { compareVariance } from '../utils/reconciliationEngine';
import { formatCurrency } from '../utils/formatters';
import { GL_VARIANCES } from '../data/mockData';

const PERIODS = ['2026-03', '2026-04'];

export default function MonthEndReconciliation({ currentUser, reconciliationPeriods, onUpdateReconciliation, onAddToast }) {
  const role = currentUser.role;
  const [period, setPeriod] = useState('2026-04');
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const periodRows = reconciliationPeriods.filter((r) => r.period === period);
  const sapTotal = periodRows.reduce((s, r) => s + r.sapVariance, 0);
  const expectedTotal = periodRows.reduce((s, r) => s + r.expectedVariance, 0);
  const totalDiff = sapTotal - expectedTotal;
  const allSignedOff = periodRows.every((r) => r.status === 'Signed Off');

  const guard = () => {
    if (!canSignOffReconciliation(role)) { onAddToast({ type: 'warning', title: 'Not authorized', message: 'Reconciliation actions are restricted.' }); return false; }
    return true;
  };

  const action = (label, sensitive = false) => {
    if (!guard()) return;
    log({ module: 'Month-End', action: label, objectId: period, sensitive, details: `${label} for ${period}` });
    onAddToast({ type: 'success', title: label, message: `Applied to ${period}` });
  };

  const signOff = () => {
    if (!guard()) return;
    const updated = reconciliationPeriods.map((r) => r.period === period ? { ...r, status: 'Signed Off', reviewer: currentUser.name } : r);
    onUpdateReconciliation(updated);
    log({ module: 'Month-End', action: 'Reconciliation signed off', objectId: period, sensitive: true, details: `Period ${period} signed off by ${currentUser.name}` });
    onAddToast({ type: 'success', title: 'Period signed off', message: `${period} closed.` });
  };

  const showReal = canViewRealCost(role);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={FileBarChart2}
        title="Month-End Reconciliation"
        subtitle="Statutory GL stays correct in SAP. Confidential ingredient-level explanation lives only in Formula Shield."
        badge={<Badge color={allSignedOff ? 'emerald' : 'amber'}>{allSignedOff ? 'Signed Off' : 'Under Review'}</Badge>}
        actions={
          <div className="flex gap-1.5">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition ${period === p ? 'bg-blue-600 text-white' : 'bg-slate-800/60 text-slate-300 hover:bg-slate-700'}`}>{p}</button>
            ))}
          </div>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="SAP variance balance" value={formatCurrency(sapTotal)} sub={`Period ${period}`} tone="blue" />
        <StatCard label="Portal expected variance" value={showReal ? formatCurrency(expectedTotal) : 'Hidden'} sub="Derived from real cost" tone="emerald" />
        <StatCard label="Difference" value={showReal ? formatCurrency(totalDiff) : 'Hidden'} sub={compareVariance(sapTotal, expectedTotal).status} tone={Math.abs(totalDiff) === 0 ? 'emerald' : 'amber'} />
        <StatCard label="Period status" value={allSignedOff ? 'Signed Off' : 'Open'} sub={`${periodRows.length} products`} tone={allSignedOff ? 'emerald' : 'amber'} />
      </div>

      <Card title="Action belt">
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" icon={RefreshCw} onClick={() => action('Pull SAP postings')}>Pull SAP Postings Mock</Button>
          <Button variant="ghost" icon={Calculator} onClick={() => action('Compute real cost', true)}>Compute Real Cost</Button>
          <Button variant="ghost" icon={Calculator} onClick={() => action('Derive expected variance', true)}>Derive Expected Variance</Button>
          <Button variant="emerald" icon={Calculator} onClick={() => action('Compare variance', true)}>Compare Variance</Button>
          <Button variant="primary" icon={FileSignature} onClick={() => action('Generate reconciliation report', true)}>Generate Reconciliation Report</Button>
          <Button variant="amber" icon={FileSignature} onClick={signOff}>Sign Off Period</Button>
          <Button variant="ghost" icon={Lock} onClick={() => action('Lock period')}>Lock Period</Button>
        </div>
      </Card>

      <Card title="Per-product reconciliation" subtitle={`Period ${period}`}>
        <DataTable
          dense
          columns={[
            { key: 'product', header: 'Product', render: (r) => <span className="text-white font-medium">{r.product}</span> },
            { key: 'placeholderCost', header: 'Placeholder', render: (r) => formatCurrency(r.placeholderCost) },
            { key: 'realCost', header: 'Real Cost', render: (r) => <span className={showReal ? 'text-emerald-200' : 'text-amber-300 italic'}>{showReal ? formatCurrency(r.realCost) : 'Hidden by policy'}</span> },
            { key: 'sapVariance', header: 'SAP Variance', render: (r) => formatCurrency(r.sapVariance) },
            { key: 'expectedVariance', header: 'Expected', render: (r) => <span className={showReal ? '' : 'text-amber-300 italic'}>{showReal ? formatCurrency(r.expectedVariance) : 'Hidden'}</span> },
            { key: 'diff', header: 'Difference', render: (r) => <Badge color={Math.abs(r.diff) === 0 ? 'emerald' : Math.abs(r.diff) < 2500 ? 'amber' : 'red'}>{formatCurrency(r.diff)}</Badge> },
            { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
            { key: 'reviewer', header: 'Reviewer' },
          ]}
          rows={periodRows}
        />
      </Card>

      <Card title="Restricted GL accounts" subtitle="Only confidential GLs that carry portal-derived variances">
        <DataTable
          dense
          columns={[
            { key: 'account', header: 'Account', render: (r) => <code className="text-amber-300 text-[11px]">{r.account}</code> },
            { key: 'desc', header: 'Description' },
            { key: 'period', header: 'Period' },
            { key: 'balance', header: 'Balance', render: (r) => formatCurrency(r.balance) },
          ]}
          rows={GL_VARIANCES}
        />
      </Card>

      <div className="px-4 py-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-[12px] text-amber-200 flex items-start gap-2">
        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <span><strong>Statutory note:</strong> Statutory GL remains complete and correct in SAP. Confidential ingredient-level explanation exists only in Formula Shield.</span>
      </div>
    </div>
  );
}
