import { PlugZap, Cable, Radio, Boxes, Webhook, ServerCog } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';

const ADAPTER_ICONS = {
  'Excel Handoff': Boxes,
  'SAP Integration Suite': Cable,
  'Released SAP APIs': PlugZap,
  'SAP Business Events': Radio,
  'Custom CDS / RAP APIs': Webhook,
  'Backend Proxy Adapter': ServerCog,
};

export default function IntegrationMonitor() {
  const { state } = useApp();

  return (
    <div>
      <PageHeader
        title="Integration Monitor"
        subtitle="Current phase runs on validated Excel handoffs — SAP is not connected. Future adapters use released SAP APIs behind Communication Arrangements, never direct table access."
      />

      <div className="mb-4 rounded border border-warn-line bg-warn-bg px-4 py-2.5 text-[12px] text-amberacc">
        Mock mode: no live SAP connection exists. All outbound traffic is a leakage-validated Excel workbook handed to the SAP team. No BAPI/transaction-level integration is used or claimed.
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {state.adapters.map((a) => {
          const Icon = ADAPTER_ICONS[a.name] || PlugZap;
          const active = a.status === 'Active';
          return (
            <div key={a.name} className={`rounded-md border p-4 shadow-sm ${active ? 'border-ok-line bg-card' : 'border-line bg-card'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className={`flex h-9 w-9 items-center justify-center rounded ${active ? 'bg-ok-bg text-ok' : 'bg-page text-mut'}`}>
                  <Icon size={17} />
                </div>
                <StatusChip status={a.status} />
              </div>
              <h3 className="mt-3 text-[13px] font-semibold text-ink">{a.name}</h3>
              <div className="text-[10.5px] font-semibold uppercase tracking-wide text-mut">{a.mode}</div>
              <p className="mt-1.5 text-[11.5px] leading-4.5 text-mut">{a.detail}</p>
            </div>
          );
        })}
      </div>

      <h2 className="fs-section-title mb-2 mt-6">Adapter Event Log</h2>
      <DataTable
        rows={state.integrationEvents.map((e) => ({ ...e, id: e.id }))}
        columns={[
          { key: 'timestamp', label: 'Timestamp', render: (r) => new Date(r.timestamp).toLocaleString() },
          { key: 'direction', label: 'Direction', render: (r) => <StatusChip status={r.direction} /> },
          { key: 'adapter', label: 'Adapter', render: (r) => <span className="font-medium">{r.adapter}</span> },
          { key: 'object', label: 'Object', render: (r) => <span className="font-mono text-[11.5px] text-sapblue-dark">{r.object}</span> },
          { key: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
          { key: 'message', label: 'Message', render: (r) => <span className="block max-w-lg truncate text-mut" title={r.message}>{r.message}</span> },
        ]}
        footer="Every outbound object passes leakage validation before it appears here."
      />
    </div>
  );
}
