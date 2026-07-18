import { useState } from 'react';
import {
  ShoppingCart, Send, FileText, Truck, CheckCircle2, ArrowRight,
  Zap, ShieldCheck, AlertCircle,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import Timeline from '../components/common/Timeline';
import { sanitizeProcurementForRole } from '../utils/masking';
import { canResolveDummyPo, canSendSupplierDocument, canGenerateRealPoDocument, canSeeDummyOnly } from '../utils/security';
import { addAuditLog } from '../utils/audit';
import { formatCurrency, formatDate } from '../utils/formatters';
import { apiClient } from '../utils/apiClient';

const TIMELINE = [
  { id: 1, title: 'MRP run', sub: 'SAP creates purchase requisition for dummy material', ts: 'Step 1' },
  { id: 2, title: 'Buyer creates PO', sub: 'PO against dummy supplier', ts: 'Step 2' },
  { id: 3, title: 'PO released in SAP', sub: 'Dummy material + dummy supplier + placeholder price', ts: 'Step 3' },
  { id: 4, title: 'Event listener fires', sub: 'Released PO event sent to Formula Shield', ts: 'Step 4' },
  { id: 5, title: 'Portal resolves dummy → real', sub: 'Real ingredient + real supplier + real qty', ts: 'Step 5' },
  { id: 6, title: 'Real PO document generated', sub: 'Legal PO PDF sent via EDI/encrypted channel', ts: 'Step 6' },
  { id: 7, title: 'Goods receipt (SAP)', sub: 'Operator confirms GR against dummy material', ts: 'Step 7' },
  { id: 8, title: 'Invoice received', sub: 'Real price reconciled in portal — month-end variance', ts: 'Step 8' },
];

export default function ProcurementControl({ currentUser, procurementDocs, onUpdateProcurement, onAddToast }) {
  const role = currentUser.role;
  const [selected, setSelected] = useState(procurementDocs[0]);
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const sanitized = procurementDocs.map((d) => sanitizeProcurementForRole(d, role));

  const simulateEvent = async () => {
    const events = await apiClient.events.purchaseOrders();
    onAddToast({ type: 'info', title: 'SAP PO release event received', message: `${events.length} dummy POs picked up via Event Listener.` });
    log({ module: 'Procurement Control', action: 'SAP PO event simulated', objectId: 'event-listener', sensitive: false, details: `${events.length} events processed` });
  };

  const resolve = (po) => {
    if (!canResolveDummyPo(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Resolution requires authorized role.' });
    const updated = procurementDocs.map((d) => d.id === po.id ? { ...d, portalStatus: 'Real PO Generated' } : d);
    onUpdateProcurement(updated);
    setSelected(updated.find((d) => d.id === po.id));
    log({ module: 'Procurement Control', action: 'Dummy PO resolved', objectId: po.id, sensitive: true, details: `Resolved to ${po.realIngredient} / ${po.realSupplier}` });
    onAddToast({ type: 'success', title: 'Dummy PO resolved', message: `${po.id} → ${po.realIngredient}` });
  };

  const generateDocument = (po) => {
    if (!canGenerateRealPoDocument(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Document generation restricted.' });
    log({ module: 'Procurement Control', action: 'Real PO generated', objectId: po.id, sensitive: true, details: `Real PO PDF generated for ${po.realSupplier}` });
    onAddToast({ type: 'success', title: 'Real PO generated', message: `PDF prepared for ${po.realSupplier}.` });
  };

  const send = (po) => {
    if (!canSendSupplierDocument(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Sending restricted.' });
    const updated = procurementDocs.map((d) => d.id === po.id ? { ...d, portalStatus: 'Sent to Supplier', sentToSupplier: true } : d);
    onUpdateProcurement(updated);
    setSelected(updated.find((d) => d.id === po.id));
    log({ module: 'Procurement Control', action: 'Supplier document sent', objectId: po.id, sensitive: true, details: `Sent via encrypted EDI channel` });
    onAddToast({ type: 'success', title: 'Sent to supplier', message: `${po.realSupplier} notified.` });
  };

  const invoice = (po) => {
    const updated = procurementDocs.map((d) => d.id === po.id ? { ...d, invoiceStatus: 'Invoice Received' } : d);
    onUpdateProcurement(updated);
    setSelected(updated.find((d) => d.id === po.id));
    log({ module: 'Procurement Control', action: 'Invoice received', objectId: po.id, sensitive: true, details: `Real invoice price stored: ${po.realPrice}` });
    onAddToast({ type: 'success', title: 'Invoice received', message: `${po.id} marked invoice received.` });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={ShoppingCart}
        title="Procurement Control"
        subtitle="SAP runs procurement on dummy materials. Portal resolves dummy POs to real supplier documents."
        badge={<Badge color="blue" icon={ShieldCheck}>Dual ledger</Badge>}
        actions={<Button variant="emerald" icon={Zap} onClick={simulateEvent}>Simulate SAP PO Release Event</Button>}
      />

      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="SAP Dummy POs" subtitle="What SAP S/4HANA Public Cloud holds">
          <DataTable
            dense
            columns={[
              { key: 'sapPo', header: 'SAP PO', render: (r) => <code className="text-blue-300 text-[11px]">{r.sapPo}</code> },
              { key: 'dummyMaterial', header: 'Material', render: (r) => <code className="text-[11px] text-slate-200">{r.dummyMaterial}</code> },
              { key: 'dummySupplier', header: 'Supplier', render: (r) => <code className="text-[11px] text-slate-200">{r.dummySupplier}</code> },
              { key: 'placeholderPrice', header: 'Placeholder', render: (r) => formatCurrency(r.placeholderPrice) },
              { key: 'sapStatus', header: 'Status', render: (r) => <StatusPill status={r.sapStatus} /> },
            ]}
            rows={sanitized}
            onRowClick={(row) => setSelected(procurementDocs.find((d) => d.id === row.id))}
          />
        </Card>
        <Card title="Portal Real POs" subtitle="Resolved real supplier + real ingredient + real price">
          <DataTable
            dense
            columns={[
              { key: 'realIngredient', header: 'Real Ingredient', render: (r) => <span className={canSeeDummyOnly(role) ? 'text-amber-300 italic' : 'text-white'}>{r.realIngredient}</span> },
              { key: 'realSupplier', header: 'Real Supplier', render: (r) => <span className={canSeeDummyOnly(role) ? 'text-amber-300 italic' : 'text-slate-200'}>{r.realSupplier}</span> },
              { key: 'realQty', header: 'Qty', render: (r) => <span className={canSeeDummyOnly(role) ? 'text-amber-300 italic' : ''}>{r.realQty}</span> },
              { key: 'realPrice', header: 'Real Price', render: (r) => r.realPrice == null ? <span className="text-amber-300 italic">Hidden</span> : formatCurrency(r.realPrice) },
              { key: 'portalStatus', header: 'Portal Status', render: (r) => <StatusPill status={r.portalStatus} /> },
              { key: 'invoiceStatus', header: 'Invoice', render: (r) => <Badge color={r.invoiceStatus === 'Invoice Received' ? 'emerald' : 'amber'}>{r.invoiceStatus}</Badge> },
            ]}
            rows={sanitized}
            onRowClick={(row) => setSelected(procurementDocs.find((d) => d.id === row.id))}
          />
        </Card>
      </div>

      {selected && (
        <Card title={`PO drill-down · ${selected.id}`} subtitle={`SAP ${selected.sapPo} · ${formatDate(selected.date)}`}>
          <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-3 items-start">
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-3">
              <p className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold">SAP DUMMY VIEW</p>
              <p className="text-[12.5px] text-white mt-1.5">Material <code className="text-blue-200">{selected.dummyMaterial}</code></p>
              <p className="text-[12px] text-slate-300">Supplier <code className="text-blue-200">{selected.dummySupplier}</code></p>
              <p className="text-[12px] text-slate-300 mt-1">{selected.dummyQty} {selected.dummyUom} · {formatCurrency(selected.placeholderPrice)}</p>
              <StatusPill status={selected.sapStatus} className="mt-2 inline-flex" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 mx-auto mt-6" />
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
              <p className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold">PORTAL REAL VIEW</p>
              <p className="text-[12.5px] text-white mt-1.5">{canSeeDummyOnly(role) ? 'Hidden by policy' : selected.realIngredient}</p>
              <p className="text-[12px] text-slate-300">{canSeeDummyOnly(role) ? 'Hidden' : selected.realSupplier}</p>
              <p className="text-[12px] text-slate-300 mt-1">{canSeeDummyOnly(role) ? 'Hidden' : `${selected.realQty} · ${formatCurrency(selected.realPrice)}`}</p>
              <StatusPill status={selected.portalStatus} className="mt-2 inline-flex" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <Button variant="emerald" icon={CheckCircle2} onClick={() => resolve(selected)} disabled={!canResolveDummyPo(role)}>Resolve Dummy → Real</Button>
            <Button variant="ghost" icon={FileText} onClick={() => generateDocument(selected)} disabled={!canGenerateRealPoDocument(role)}>Generate Real PO Document</Button>
            <Button icon={Send} onClick={() => send(selected)} disabled={!canSendSupplierDocument(role)}>Send to Supplier Mock</Button>
            <Button variant="amber" icon={Truck} onClick={() => invoice(selected)}>Mark Invoice Received</Button>
          </div>
          <div className="mt-3 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/20 text-[11px] text-amber-200 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 mt-0.5" />
            <span>Real supplier identity, real quantity, and real price are stored only in the portal. SAP never sees this data.</span>
          </div>
        </Card>
      )}

      <Card title="Procurement timeline" subtitle="MRP → PR → SAP PO → Portal event → Real PO → Supplier → GR → Invoice">
        <Timeline items={TIMELINE} />
      </Card>
    </div>
  );
}
