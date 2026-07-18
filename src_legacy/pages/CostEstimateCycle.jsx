import { useState } from 'react';
import {
  Calculator, RefreshCw, UploadCloud, Lock, DollarSign, CheckCircle2, TrendingUp,
} from 'lucide-react';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import { canRunCostCycle, canViewRealCost } from '../utils/security';
import { addAuditLog } from '../utils/audit';
import { costWindows } from '../utils/costEngine';
import { formatCurrency } from '../utils/formatters';
import { apiClient } from '../utils/apiClient';

export default function CostEstimateCycle({ currentUser, costCycle, onUpdateCostCycle, onAddToast }) {
  const role = currentUser.role;
  const [activeWindow, setActiveWindow] = useState('w1');
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const windows = costWindows();
  const showReal = canViewRealCost(role);

  const guard = () => {
    if (!canRunCostCycle(role)) {
      onAddToast({ type: 'warning', title: 'Not authorized', message: 'Cost cycle is restricted to Finance / Admin.' });
      return false;
    }
    return true;
  };

  const pullInvoices = () => guard() && (log({ module: 'Cost Estimate', action: 'Real invoice prices pulled', objectId: 'mock-invoices', sensitive: true, details: 'Pulled invoices from portal ledger' }), onAddToast({ type: 'success', title: 'Invoices pulled', message: '5 supplier invoices ingested.' }));
  const recalc = () => guard() && (log({ module: 'Cost Estimate', action: 'Real cost recalculated', objectId: 'all', sensitive: true, details: 'Recipe real cost refreshed' }), onAddToast({ type: 'success', title: 'Real cost refreshed', message: 'Recipe real costs recalculated.' }));
  const generate = () => guard() && (log({ module: 'Cost Estimate', action: 'Placeholder cost generated', objectId: 'all', sensitive: true, details: 'Placeholder cost generated' }), onAddToast({ type: 'success', title: 'Placeholder generated', message: 'Placeholder costs ready for publish.' }));
  const publish = async () => {
    if (!guard()) return;
    await apiClient.publish.placeholderPrice({ rows: costCycle });
    log({ module: 'Cost Estimate', action: 'Placeholder price published', objectId: 'all', sensitive: false, details: 'Future planned price sent to SAP' });
    onAddToast({ type: 'success', title: 'Planned price published', message: 'Future planned prices sent to SAP for next costing run.' });
  };
  const confirm = () => guard() && (log({ module: 'Cost Estimate', action: 'SAP released price confirmed', objectId: 'all', sensitive: false, details: 'Released standard price reconciles' }), onAddToast({ type: 'success', title: 'Released price confirmed', message: 'SAP standard price matches portal placeholder.' }));
  const lock = () => guard() && (log({ module: 'Cost Estimate', action: 'Period placeholders locked', objectId: 'period', sensitive: false, details: 'Period locked' }), onAddToast({ type: 'success', title: 'Period locked', message: 'Placeholders sealed for the period.' }));

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Calculator}
        title="Cost Estimate Cycle"
        subtitle="Monthly windows that bridge real cost (portal) and placeholder cost (SAP standard price)"
        badge={<Badge color="amber" icon={TrendingUp}>4-window cycle</Badge>}
      />

      <div className="grid lg:grid-cols-4 gap-3">
        {windows.map((w, i) => (
          <button key={w.id} onClick={() => setActiveWindow(w.id)} className={`text-left rounded-xl border p-3 transition-all ${activeWindow === w.id ? 'bg-blue-600/15 border-blue-500/40' : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'}`}>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">{w.label}</p>
            <p className="text-[12.5px] text-white font-semibold mt-0.5">{w.period}</p>
            <ul className="mt-2 space-y-0.5 text-[11px] text-slate-300">
              {w.actions.map((a, j) => <li key={j}>• {a}</li>)}
            </ul>
            <Badge color={['emerald','blue','amber','purple'][i]} className="mt-2">Window {i + 1}</Badge>
          </button>
        ))}
      </div>

      <Card title="Action belt" subtitle={`Active: ${windows.find((w) => w.id === activeWindow)?.label}`}>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" icon={RefreshCw} onClick={pullInvoices}>Pull Real Invoice Prices Mock</Button>
          <Button variant="ghost" icon={Calculator} onClick={recalc}>Recalculate Real Cost</Button>
          <Button variant="emerald" icon={DollarSign} onClick={generate}>Generate Placeholder Cost</Button>
          <Button variant="primary" icon={UploadCloud} onClick={publish}>Publish Planned Price Mock</Button>
          <Button variant="ghost" icon={CheckCircle2} onClick={confirm}>Confirm SAP Released Price</Button>
          <Button variant="amber" icon={Lock} onClick={lock}>Lock Period</Button>
        </div>
      </Card>

      <Card title="Cost ledger" subtitle="Real cost (portal) vs placeholder/released (SAP)">
        <DataTable
          dense
          columns={[
            { key: 'product', header: 'Product', render: (r) => <span className="text-white font-medium">{r.product}</span> },
            { key: 'realCost', header: 'Real Cost', render: (r) => <span className={showReal ? 'text-emerald-200' : 'text-amber-300 italic'}>{showReal ? formatCurrency(r.realCost) : 'Hidden by policy'}</span> },
            { key: 'placeholderCost', header: 'Placeholder', render: (r) => formatCurrency(r.placeholderCost) },
            { key: 'diff', header: 'Difference', render: (r) => <span className={showReal ? 'text-amber-300' : 'text-amber-300 italic'}>{showReal ? formatCurrency(r.diff) : 'Hidden'}</span> },
            { key: 'futurePlanned', header: 'Future Planned', render: (r) => formatCurrency(r.futurePlanned) },
            { key: 'releasedStd', header: 'Released Std', render: (r) => r.releasedStd == null ? '—' : formatCurrency(r.releasedStd) },
            { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
          ]}
          rows={costCycle}
        />
      </Card>

      <Card title="Real vs SAP placeholder cost" subtitle="Confidential variance visible only to authorized roles">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={costCycle.map((c) => ({ product: c.product.split(' ')[0], real: showReal ? c.realCost : 0, placeholder: c.placeholderCost, diff: showReal ? c.diff : 0 }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="product" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="placeholder" name="Placeholder" fill="#3b82f6" />
              <Bar dataKey="real" name="Real (restricted)" fill="#10b981" />
              <Line type="monotone" dataKey="diff" name="Variance" stroke="#f59e0b" strokeWidth={2} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
