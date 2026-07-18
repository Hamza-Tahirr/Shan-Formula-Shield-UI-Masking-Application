import { useState } from 'react';
import { ShieldCheck, XCircle, Eye, ListChecks, Zap } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ApprovalGate from '../components/process/ApprovalGate';
import { canApproveReleaseGate } from '../utils/security';
import { ROLES } from '../data/mockData';
import { addAuditLog } from '../utils/audit';
import { formatDate } from '../utils/formatters';
import { apiClient } from '../utils/apiClient';

export default function RestrictedOrderGate({ currentUser, processOrders, onUpdateProcessOrders, recipes, onAddToast }) {
  const role = currentUser.role;
  const [selected, setSelected] = useState(null);
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const approve = (order) => {
    if (!canApproveReleaseGate(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Only required approvers can sign.' });
    if (!order.requiredApprovals.includes(role)) return onAddToast({ type: 'warning', title: 'Wrong role', message: 'Switch to a required approver.' });
    if (order.approvals.some((a) => a.role === role)) return onAddToast({ type: 'info', title: 'Already signed', message: `Approval for ${role} already captured.` });

    const newApprovals = [...order.approvals, { role, user: currentUser.name, at: new Date().toISOString().slice(0, 16).replace('T', ' ') }];
    const complete = order.requiredApprovals.every((r) => newApprovals.find((a) => a.role === r));
    const updated = {
      ...order,
      approvals: newApprovals,
      portalStatus: complete ? 'Approved' : 'Pending Approval',
      sapStatus: complete ? 'Ready for Release' : 'Z_PORTAL_PENDING',
    };
    const next = processOrders.map((o) => o.id === order.id ? updated : o);
    onUpdateProcessOrders(next);
    setSelected(updated);
    log({ module: 'Restricted Order Gate', action: 'Process order approved', objectId: order.id, sensitive: false, details: `${role} signed order ${order.sapOrder}` });
    if (complete) {
      apiClient.clearOrderGate({ order: order.sapOrder });
      log({ module: 'Restricted Order Gate', action: 'SAP status cleared', objectId: order.id, sensitive: false, details: `Z_PORTAL_PENDING cleared for order ${order.sapOrder}` });
      onAddToast({ type: 'success', title: 'Order released', message: `Triple sign-off complete. SAP status cleared.` });
    } else {
      onAddToast({ type: 'success', title: 'Approval captured', message: `${role} signed off.` });
    }
  };

  const reject = (order) => {
    const updated = { ...order, portalStatus: 'Rejected', sapStatus: 'Z_PORTAL_REJECTED' };
    onUpdateProcessOrders(processOrders.map((o) => o.id === order.id ? updated : o));
    setSelected(updated);
    log({ module: 'Restricted Order Gate', action: 'Process order rejected', objectId: order.id, sensitive: false, details: `Rejected by ${currentUser.name}` });
    onAddToast({ type: 'warning', title: 'Order rejected', message: `${order.id} blocked from SAP release.` });
  };

  const simulate = async () => {
    const events = await apiClient.events.processOrders();
    log({ module: 'Restricted Order Gate', action: 'Process order event simulated', objectId: 'event-listener', sensitive: false, details: `${events.length} events ingested` });
    onAddToast({ type: 'info', title: 'Process order events ingested', message: `${events.length} orders entered the gate.` });
  };

  const recipe = selected ? recipes.find((r) => r.id === selected.recipeId) : null;

  return (
    <div className="space-y-5">
      <PageHeader
        icon={ShieldCheck}
        title="Restricted Order Gate"
        subtitle="Orders born in SAP via MRP are blocked at Z_PORTAL_PENDING until 3 authorized users sign off"
        badge={<Badge color="amber" icon={ShieldCheck}>3-of-3 Sign-off</Badge>}
        actions={<Button variant="emerald" icon={Zap} onClick={simulate}>Simulate SAP Order Event</Button>}
      />

      <Card title="Process orders awaiting gate" subtitle="Tap a row to review and sign">
        <DataTable
          dense
          columns={[
            { key: 'sapOrder', header: 'SAP Order', render: (r) => <code className="text-blue-300 text-[11px]">{r.sapOrder}</code> },
            { key: 'product', header: 'Product', render: (r) => <span className="text-white font-medium">{r.product}</span> },
            { key: 'recipeVersion', header: 'Recipe' , render: (r) => <Badge color="slate">{r.recipeVersion}</Badge> },
            { key: 'batch', header: 'Batch', render: (r) => <code className="text-[11px] text-slate-300">{r.batch}</code> },
            { key: 'plant', header: 'Plant' },
            { key: 'qty', header: 'Qty', render: (r) => `${r.qty} ${r.uom}` },
            { key: 'approvals', header: 'Approvals', render: (r) => (
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-emerald-300">{r.approvals.length}</span>
                <span className="text-[11px] text-slate-500">/ {r.requiredApprovals.length}</span>
              </div>
            )},
            { key: 'sapStatus', header: 'SAP Status', render: (r) => <StatusPill status={r.sapStatus} /> },
            { key: 'portalStatus', header: 'Portal Status', render: (r) => <StatusPill status={r.portalStatus} /> },
            { key: 'actions', header: '', render: (r) => (
              <button onClick={() => setSelected(r)} className="text-[11px] text-blue-300 hover:text-blue-200 font-semibold flex items-center gap-1">Review <Eye className="w-3 h-3" /></button>
            )},
          ]}
          rows={processOrders}
          onRowClick={(row) => setSelected(row)}
        />
      </Card>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Order ${selected.sapOrder} · ${selected.product}` : ''} maxWidth="max-w-3xl">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Stat label="Batch" value={selected.batch} />
              <Stat label="Plant" value={selected.plant} />
              <Stat label="Qty" value={`${selected.qty} ${selected.uom}`} />
              <Stat label="Recipe" value={selected.recipeVersion} />
              <Stat label="SAP Status" value={<StatusPill status={selected.sapStatus} />} />
              <Stat label="Portal Status" value={<StatusPill status={selected.portalStatus} />} />
              <Stat label="Created" value={formatDate(selected.createdAt)} />
              <Stat label="Linked Recipe" value={recipe?.name || '—'} />
            </div>

            <ApprovalGate
              required={selected.requiredApprovals}
              approvals={selected.approvals}
              currentRole={role}
              onApprove={() => approve(selected)}
            />

            <div className="flex gap-2">
              <Button variant="red" icon={XCircle} onClick={() => reject(selected)}>Reject Release</Button>
              <Button variant="ghost" icon={ListChecks} onClick={() => onAddToast({ type: 'info', title: 'View Recipe Version', message: `Open Recipe Master to inspect ${selected.recipeVersion}.` })}>View Recipe Version</Button>
              <Button variant="ghost" icon={Eye} onClick={() => onAddToast({ type: 'info', title: 'Dummy BOM', message: 'Switch to SAP Operations User to see dummy BOM.' })}>View Dummy BOM</Button>
            </div>
            <p className="text-[11px] text-slate-400 text-center">Once all 3 approvals are captured, Formula Shield clears Z_PORTAL_PENDING via the SAP adapter — SAP then continues its standard release.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{label}</p>
      <div className="text-[13px] text-white mt-0.5">{value}</div>
    </div>
  );
}
