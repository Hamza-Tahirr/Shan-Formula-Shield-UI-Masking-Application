import { ArrowLeftRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import DataTable from '../components/common/DataTable.jsx';
import PortalRealDataPreview from '../components/process/PortalRealDataPreview.jsx';
import SapDummyPayloadPreview from '../components/process/SapDummyPayloadPreview.jsx';
import { canViewRealIngredient, canViewRealQuantity } from '../utils/security.js';
import { useFocusSelection } from '../utils/useFocusSelection.js';

export default function ProductionMirror() {
  const { state, role, materialsById } = useApp();
  const [selectedId, setSelectedId] = useFocusSelection(state.processOrders[0]?.id);
  const order = state.processOrders.find((o) => o.id === selectedId) || state.processOrders[0];
  const fg = order ? materialsById[order.fgMaterialId] : null;
  const ingOk = canViewRealIngredient(role);
  const qtyOk = canViewRealQuantity(role);

  if (!order) return null;

  const movements = [
    ...(order.confirmations.map((c) => ({
      id: `gi-${c.giMatDoc}`, doc: c.giMatDoc, type: 'Goods Issue for Order',
      portalValue: qtyOk ? `${c.actualQty} ${c.uom} real consumed` : 'Restricted',
      sapValue: `Coded components · factorized qty`, status: 'Posted', at: c.postedAt,
    }))),
    ...(order.fgReceipt ? [{
      id: `fg-${order.fgReceipt.matDoc}`, doc: order.fgReceipt.matDoc, type: 'FG Receipt for Order',
      portalValue: qtyOk ? `${order.fgReceipt.qty} ${order.fgReceipt.uom} real output` : 'Restricted',
      sapValue: `${order.fgReceipt.sapQty} ${order.fgReceipt.sapUom} coded FG stock`, status: 'Posted', at: order.fgReceipt.postedAt,
    }] : []),
  ];

  return (
    <div>
      <PageHeader
        title="Production Mirror"
        subtitle="Live side-by-side mirror of the same process order — the portal's real view and SAP's coded view. Numbers stay in sync through the locked factorization mapping."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {state.processOrders.map((o) => (
          <button
            key={o.id} type="button" onClick={() => setSelectedId(o.id)}
            className={`rounded-md border px-3 py-2 text-left transition-colors ${o.id === order.id ? 'border-sapblue bg-info-bg' : 'border-line bg-card hover:border-sapblue/60'}`}
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-[12px] font-semibold text-sapblue">{o.orderNumber}</span>
              <StatusChip status={o.status} />
            </div>
          </button>
        ))}
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <PortalRealDataPreview
          title="Portal — Real Process Order"
          restricted={!ingOk}
          entries={[
            { label: 'Process Order', value: order.orderNumber, mono: true },
            { label: 'Planned Order (synced)', value: order.plannedOrderNumber, mono: true },
            { label: 'Material', value: fg?.realName },
            { label: 'Order Quantity', value: qtyOk ? `${order.qty} ${order.uom}` : 'Restricted' },
            { label: 'Confirmed Output', value: order.confirmations[0] ? (qtyOk ? `${order.confirmations[0].actualQty} ${order.uom}` : 'Restricted') : '—' },
            { label: 'Gate Status', value: order.gateStatus },
            { label: 'Recipe', value: state.recipes.find((r) => r.id === order.recipeId)?.recipeNumber || '—', mono: true },
            { label: 'Status', value: order.status },
          ]}
          footer="Real order intelligence — only inside Formula Shield."
        />
        <div className="flex items-center justify-center">
          <div className="flex flex-col items-center gap-1 rounded-md border border-line bg-card px-3 py-3 shadow-sm">
            <ArrowLeftRight size={18} className="text-sapblue" />
            <span className="text-[9.5px] font-bold uppercase tracking-wide text-mut">Mirror Sync</span>
          </div>
        </div>
        <SapDummyPayloadPreview
          title="SAP — Coded Process Order"
          entries={[
            { label: 'Process Order', value: order.orderNumber, mono: true },
            { label: 'Planned Order', value: order.plannedOrderNumber, mono: true },
            { label: 'Material', value: `${fg?.sapCode} · ${fg?.sapDescription}`, mono: true },
            { label: 'Order Quantity', value: `${order.sapQty} ${order.sapUom}` },
            { label: 'Confirmed Output', value: order.fgReceipt ? `${order.fgReceipt.sapQty} ${order.fgReceipt.sapUom}` : '—' },
            { label: 'Release Status', value: order.sapStatus },
            { label: 'Cost Estimate', value: order.teco ? 'Settled (placeholder values)' : 'Run on placeholder cost' },
            { label: 'Status', value: order.sapStatus },
          ]}
          footer="SAP reports show these coded values only."
        />
      </div>

      <h2 className="fs-section-title mb-2 mt-6">Goods Movement Mirror</h2>
      <DataTable
        rows={movements}
        emptyText="No goods movements posted for this order yet."
        columns={[
          { key: 'doc', label: 'Material Document', render: (r) => <span className="font-mono font-semibold text-sapblue">{r.doc}</span> },
          { key: 'type', label: 'Movement' },
          { key: 'portalValue', label: 'Portal (Real)', render: (r) => <span className={qtyOk ? 'font-medium text-ink' : 'text-mut'}>{r.portalValue}</span> },
          { key: 'sapValue', label: 'SAP (Coded)', render: (r) => <span className="text-sapblue-dark">{r.sapValue}</span> },
          { key: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
          { key: 'at', label: 'Posted At', render: (r) => new Date(r.at).toLocaleString() },
        ]}
      />
    </div>
  );
}
