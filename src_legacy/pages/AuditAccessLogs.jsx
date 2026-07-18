import { useMemo, useState } from 'react';
import { ScrollText, Download, FileJson, Search, Filter } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import { getAuditLogs, exportAuditLogsCSV, exportAuditLogsJSON } from '../utils/audit';
import { ROLES } from '../data/mockData';

export default function AuditAccessLogs() {
  const allLogs = getAuditLogs();
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterModule, setFilterModule] = useState('all');
  const [sensitiveOnly, setSensitiveOnly] = useState(false);

  const modules = useMemo(() => Array.from(new Set(allLogs.map((l) => l.module))), [allLogs]);
  const roles = ['all', ...Object.values(ROLES)];

  const filtered = useMemo(() => allLogs.filter((l) => {
    if (filterRole !== 'all' && l.role !== filterRole) return false;
    if (filterModule !== 'all' && l.module !== filterModule) return false;
    if (sensitiveOnly && !l.sensitive) return false;
    if (search && !(`${l.user} ${l.action} ${l.details} ${l.objectId}`.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }), [allLogs, filterRole, filterModule, sensitiveOnly, search]);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={ScrollText}
        title="Audit & Access Logs"
        subtitle="Every recipe view, mapping access, publish, approval, and SAP sync is recorded for compliance"
        badge={<Badge color="emerald">{allLogs.length} events</Badge>}
        actions={
          <div className="flex gap-2">
            <Button variant="ghost" icon={Download} onClick={() => exportAuditLogsCSV(filtered)}>CSV</Button>
            <Button variant="ghost" icon={FileJson} onClick={() => exportAuditLogsJSON(filtered)}>JSON</Button>
          </div>
        }
      />

      <Card title="Filters" icon={Filter}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search action, user, object…" className="flex-1 bg-transparent outline-none text-[12px] text-slate-200 placeholder:text-slate-600" />
          </div>
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12px] text-slate-200">
            {roles.map((r) => <option key={r} value={r}>{r === 'all' ? 'All roles' : r}</option>)}
          </select>
          <select value={filterModule} onChange={(e) => setFilterModule(e.target.value)} className="px-2 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12px] text-slate-200">
            <option value="all">All modules</option>
            {modules.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <label className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12px] text-slate-200">
            <input type="checkbox" checked={sensitiveOnly} onChange={(e) => setSensitiveOnly(e.target.checked)} />
            Sensitive only
          </label>
        </div>
      </Card>

      <Card title={`${filtered.length} matching events`}>
        <DataTable
          dense
          columns={[
            { key: 'ts', header: 'Timestamp', render: (r) => <code className="text-[11px] text-slate-300">{r.ts}</code> },
            { key: 'user', header: 'User' },
            { key: 'role', header: 'Role' },
            { key: 'module', header: 'Module' },
            { key: 'action', header: 'Action', render: (r) => <span className="text-white font-medium">{r.action}</span> },
            { key: 'objectId', header: 'Object', render: (r) => <code className="text-[11px] text-amber-300">{r.objectId}</code> },
            { key: 'sensitive', header: 'Sensitive', render: (r) => r.sensitive ? <Badge color="red">YES</Badge> : <Badge color="slate">No</Badge> },
            { key: 'result', header: 'Result', render: (r) => <Badge color={r.result === 'Success' ? 'emerald' : 'red'}>{r.result}</Badge> },
            { key: 'ip', header: 'IP', render: (r) => <code className="text-[10.5px] text-slate-400">{r.ip}</code> },
            { key: 'details', header: 'Details', render: (r) => <span className="text-slate-300">{r.details}</span> },
          ]}
          rows={filtered}
        />
      </Card>
    </div>
  );
}
