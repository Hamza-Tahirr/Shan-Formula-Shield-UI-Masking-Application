import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import FilterBar, { FilterField, FilterInput, FilterSelect } from '../components/common/FilterBar.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import StatCard from '../components/common/StatCard.jsx';
import AccessDenied from '../components/common/AccessDenied.jsx';
import { canViewAuditLogs } from '../utils/security.js';

export default function AuditLogs() {
  const { state, role } = useApp();
  const [q, setQ] = useState('');
  const [module, setModule] = useState('All');
  const [sensitive, setSensitive] = useState('All');
  const [result, setResult] = useState('All');

  const modules = useMemo(() => ['All', ...new Set(state.auditLogs.map((l) => l.module))], [state.auditLogs]);

  const rows = useMemo(() => state.auditLogs
    .filter((l) => module === 'All' || l.module === module)
    .filter((l) => sensitive === 'All' || l.sensitiveDataAccessed === sensitive)
    .filter((l) => result === 'All' || l.result === result)
    .filter((l) => !q || `${l.user} ${l.action} ${l.objectId} ${l.details}`.toLowerCase().includes(q.toLowerCase())),
  [state.auditLogs, q, module, sensitive, result]);

  if (!canViewAuditLogs(role)) {
    return <AccessDenied module="Audit & Access Logs" message="Audit trail review is reserved for the Auditor and Admin roles." />;
  }

  const sensitiveCount = state.auditLogs.filter((l) => l.sensitiveDataAccessed === 'Yes').length;
  const deniedCount = state.auditLogs.filter((l) => l.result === 'Denied').length;
  const failedCount = state.auditLogs.filter((l) => l.result === 'Failed').length;

  return (
    <div>
      <PageHeader
        title="Audit & Access Logs"
        subtitle="Every sensitive access, approval, export, token operation and denial — immutable, timestamped, and attributable."
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total Events" value={state.auditLogs.length} />
        <StatCard label="Sensitive Data Accesses" value={sensitiveCount} tone="critical" icon={Lock} />
        <StatCard label="Access Denials" value={deniedCount} tone="negative" />
        <StatCard label="Failed Validations" value={failedCount} tone="negative" />
      </div>

      <FilterBar onReset={() => { setQ(''); setModule('All'); setSensitive('All'); setResult('All'); }}>
        <FilterField label="Search"><FilterInput value={q} onChange={setQ} placeholder="User, action, object…" /></FilterField>
        <FilterField label="Module"><FilterSelect value={module} onChange={setModule} options={modules} /></FilterField>
        <FilterField label="Sensitive Access"><FilterSelect value={sensitive} onChange={setSensitive} options={['All', 'Yes', 'No']} /></FilterField>
        <FilterField label="Result"><FilterSelect value={result} onChange={setResult} options={['All', 'Success', 'Denied', 'Failed', 'Warning']} /></FilterField>
      </FilterBar>

      <DataTable
        title="Audit Trail"
        rows={rows}
        columns={[
          { key: 'timestamp', label: 'Timestamp', render: (r) => <span className="whitespace-nowrap">{new Date(r.timestamp).toLocaleString()}</span> },
          { key: 'user', label: 'User', render: (r) => <span className="font-medium">{r.user}</span> },
          { key: 'role', label: 'Role' },
          { key: 'action', label: 'Action', render: (r) => <span className="font-medium text-ink">{r.action}</span> },
          { key: 'module', label: 'Module' },
          { key: 'objectId', label: 'Object', render: (r) => <span className="font-mono text-[11px]">{r.objectId}</span> },
          { key: 'sensitiveDataAccessed', label: 'Sensitive', render: (r) => (r.sensitiveDataAccessed === 'Yes'
            ? <span className="inline-flex items-center gap-1 rounded bg-warn-bg px-1.5 py-0.5 text-[10.5px] font-bold text-amberacc"><Lock size={10} /> YES</span>
            : <span className="text-[11px] text-mut">No</span>) },
          { key: 'result', label: 'Result', render: (r) => <StatusChip status={r.result} /> },
          { key: 'ip', label: 'IP / Device', render: (r) => <span className="text-[10.5px] text-mut">{r.ip}<br />{r.device}</span> },
          { key: 'details', label: 'Details / Reason', render: (r) => <span className="block max-w-sm truncate text-mut" title={r.details}>{r.details}</span> },
        ]}
        footer={`${rows.length} of ${state.auditLogs.length} events shown. Formula values themselves are never written into the audit log.`}
      />
    </div>
  );
}
