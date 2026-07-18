import { useState } from 'react';
import { PenLine } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ObjectHeader from '../components/common/ObjectHeader.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import Button from '../components/common/Button.jsx';
import { canSignOffReconciliation, canViewRealQuantity, canViewRealIngredient } from '../utils/security.js';
import { MASK_QTY } from '../utils/masking.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

export default function MonthEndReconciliation() {
  const { state, update, role, addAudit, materialsById, currentUser, showToast } = useApp();
  const [period, setPeriod] = useState(state.reconciliations[0]?.period);
  const rec = state.reconciliations.find((r) => r.period === period) || state.reconciliations[0];
  const qtyOk = canViewRealQuantity(role);
  const ingOk = canViewRealIngredient(role);

  if (!rec) return null;

  const signOff = () => {
    update('reconciliations', (prev) => prev.map((r) => (r.id === rec.id ? {
      ...r, status: 'Signed Off', signedOffBy: `${currentUser.name} (${currentUser.roleLabel})`,
      signedOffAt: new Date().toISOString(),
      closingSteps: r.closingSteps.map((s) => ({ ...s, status: 'Complete' })),
    } : r)));
    addAudit({ action: AUDIT_ACTIONS.RECON_SIGNED, module: 'Month-End Reconciliation', objectId: `Period ${rec.period}`, sensitive: true, details: 'SAP coded movements reconciled against portal real quantities; period closed.' });
    showToast(`Period ${rec.period} signed off.`);
  };

  return (
    <div>
      <PageHeader
        title="Month-End Reconciliation"
        subtitle="Because SAP runs on factorized quantities and placeholder costs, period close reconciles SAP's coded totals back to the portal's real figures through the locked mapping."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {state.reconciliations.map((r) => (
          <button
            key={r.id} type="button" onClick={() => setPeriod(r.period)}
            className={`rounded-md border px-3 py-2 text-left transition-colors ${r.period === rec.period ? 'border-sapblue bg-info-bg' : 'border-line bg-card hover:border-sapblue/60'}`}
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-[12px] font-semibold text-sapblue">Period {r.period}</span>
              <StatusChip status={r.status} />
            </div>
          </button>
        ))}
      </div>

      <ObjectHeader
        eyebrow="Period Close"
        title={`Reconciliation — Period ${rec.period}`}
        statuses={[rec.status]}
        subtitle="SAP coded movements vs. portal real quantities via the factorization mapping"
        attributes={[
          { label: 'Documents Reconciled', value: rec.items.length },
          { label: 'Within Tolerance', value: rec.items.filter((i) => i.status !== 'Variance').length },
          { label: 'Signed Off By', value: rec.signedOffBy || '—' },
          { label: 'Signed Off At', value: rec.signedOffAt ? new Date(rec.signedOffAt).toLocaleString() : '—' },
        ]}
        actions={canSignOffReconciliation(role) && rec.status !== 'Signed Off' && (
          <Button variant="positive" icon={PenLine} onClick={signOff}>Sign Off Period</Button>
        )}
      />

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <DataTable
          title="Reconciliation Items"
          rows={rec.items.map((i, idx) => ({ ...i, id: idx }))}
          columns={[
            { key: 'orderNumber', label: 'Document', render: (r) => <span className="font-mono font-semibold text-sapblue">{r.orderNumber}</span> },
            { key: 'material', label: 'Material', render: (r) => { const m = materialsById[r.materialId] || {}; return <span className={ingOk ? 'font-medium' : 'font-mono text-mut'}>{ingOk ? m.realName : m.sapCode}</span>; } },
            { key: 'sapQty', label: 'SAP Qty (Coded)', align: 'right', render: (r) => <span className="font-semibold text-sapblue-dark">{r.sapQty} {r.sapUom}</span> },
            { key: 'realQty', label: 'Portal Real Qty', align: 'right', render: (r) => <span className={qtyOk ? 'font-semibold' : 'text-mut'}>{qtyOk ? `${r.realQty} ${r.realUom}` : MASK_QTY}</span> },
            { key: 'expectedRealQty', label: 'Expected Real', align: 'right', render: (r) => (qtyOk ? `${r.expectedRealQty} ${r.realUom}` : MASK_QTY) },
            { key: 'variancePct', label: 'Variance', align: 'right', render: (r) => <span className={Math.abs(r.variancePct) > 1 ? 'font-semibold text-warn' : 'text-ok'}>{r.variancePct}%</span> },
            { key: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
          ]}
          footer={qtyOk ? 'Reverse mapping applied through the locked factorization registry.' : 'Real quantities are masked for this role; reconciliation status remains visible.'}
        />

        <div className="overflow-hidden rounded-md border border-line bg-card shadow-sm">
          <div className="border-b border-line px-4 py-2.5">
            <h3 className="text-[13px] font-semibold text-ink">SAP Closing Cycle — Period {rec.period}</h3>
          </div>
          <ul>
            {rec.closingSteps.map((s) => (
              <li key={s.step} className="flex items-center justify-between border-b border-line/60 px-4 py-2 last:border-b-0">
                <span className="text-[12px] text-body">{s.step}</span>
                <StatusChip status={s.status} />
              </li>
            ))}
          </ul>
          <div className="bg-page px-4 py-2 text-[11px] text-mut">
            Runs in SAP on coded orders and placeholder values (mock).
          </div>
        </div>
      </div>
    </div>
  );
}
