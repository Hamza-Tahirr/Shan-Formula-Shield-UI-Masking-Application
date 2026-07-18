import { useState, useMemo } from 'react';
import {
  Truck, EyeOff, Eye, Lock, ShieldCheck, ArrowRightLeft, Search, Filter, Download,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import SensitivityChip from '../components/common/SensitivityChip';
import { SUPPLIER_MAPPING } from '../data/mockData';
import { addAuditLog } from '../utils/audit';
import { canViewRealSupplier, canSeeDummyOnly, canExportRestrictedMapping } from '../utils/security';
import { formatCurrency } from '../utils/formatters';
import * as XLSX from 'xlsx';

export default function DummySupplierMapping({ currentUser, onAddToast }) {
  const role = currentUser.role;
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const [query, setQuery] = useState('');
  const [filterSensitive, setFilterSensitive] = useState('All');

  const showReal = canViewRealSupplier(role);
  const dummyOnly = canSeeDummyOnly(role);

  const filtered = useMemo(() => {
    return SUPPLIER_MAPPING.filter((s) => {
      const matchSens = filterSensitive === 'All' || s.sensitivity === filterSensitive;
      const haystack = `${s.dummyCode} ${s.dummyName} ${showReal ? s.realName : ''} ${s.realCountry}`.toLowerCase();
      const matchQuery = !query || haystack.includes(query.toLowerCase());
      return matchSens && matchQuery;
    });
  }, [query, filterSensitive, showReal]);

  const stats = useMemo(() => ({
    total: SUPPLIER_MAPPING.length,
    critical: SUPPLIER_MAPPING.filter((s) => s.sensitivity === 'Critical').length,
    restricted: SUPPLIER_MAPPING.filter((s) => s.sensitivity === 'Restricted').length,
    spend: SUPPLIER_MAPPING.reduce((s, x) => s + x.lifetimeSpend, 0),
  }), []);

  const exportMapping = () => {
    if (!canExportRestrictedMapping(role)) {
      return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Supplier mapping export is for authorized roles only.' });
    }
    const rows = SUPPLIER_MAPPING.map((s) => ({
      'Dummy SAP Code':  s.dummyCode,
      'Dummy SAP Name':  s.dummyName,
      'Real Supplier':   s.realName,
      'Country':         s.realCountry,
      'Contact':         s.realContact,
      'Sensitivity':     s.sensitivity,
      'Active Orders':   s.activeOrders,
      'Lifetime Spend':  s.lifetimeSpend,
      'Last Event':      s.lastEvent,
    }));
    const wb = XLSX.utils.book_new();
    wb.Props = { Title: 'Real-to-Dummy Supplier Mapping', Subject: 'CONFIDENTIAL', Author: 'Formula Shield' };
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = Object.keys(rows[0]).map((k) => ({ wch: Math.min(45, Math.max(12, k.length + 4)) }));
    XLSX.utils.book_append_sheet(wb, ws, 'Supplier Mapping');
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'Restricted_Supplier_Mapping.xlsx';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    log({ module: 'Supplier Mapping', action: 'Restricted supplier mapping exported', objectId: 'all', sensitive: true, details: `${SUPPLIER_MAPPING.length} supplier mappings exported` });
    onAddToast({ type: 'success', title: 'Mapping exported', message: 'CONFIDENTIAL — keep portal-side only.' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Truck}
        title="Dummy Supplier Mapping"
        subtitle="SAP only knows coded vendors (SUPP_*). Real identities, contacts and spend live in the portal."
        badge={<Badge color="gold" icon={ShieldCheck}>Confidential</Badge>}
        actions={
          <Button variant="fmcgGold" icon={Download} onClick={exportMapping} disabled={!canExportRestrictedMapping(role)}>
            Export Mapping (XLSX)
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile label="Mapped Suppliers"   value={stats.total} tone="gold" />
        <StatTile label="Critical Confid."   value={stats.critical} tone="red" />
        <StatTile label="Restricted"          value={stats.restricted} tone="amber" />
        <StatTile label="Lifetime Spend"      value={formatCurrency(stats.spend)} tone="emerald" small />
      </div>

      {/* Filters */}
      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by code, name, country…"
              className="bg-transparent outline-none text-[12.5px] text-slate-100 w-full placeholder:text-slate-500"
            />
          </div>
          <div className="flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            {['All', 'Critical', 'Restricted', 'Normal'].map((opt) => (
              <button key={opt} onClick={() => setFilterSensitive(opt)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                  filterSensitive === opt ? 'bg-amber-400/15 border-amber-400/40 text-amber-200' : 'border-slate-700 text-slate-400 hover:bg-slate-800/60'
                }`}>{opt}</button>
            ))}
          </div>
        </div>
      </Card>

      {/* Mapping table */}
      <Card title="Real ↔ Dummy supplier directory" subtitle="What SAP sees vs. what's actually behind it">
        <DataTable
          dense
          rows={filtered}
          columns={[
            { key: 'dummyCode', header: 'SAP Code', render: (r) => <code className="text-blue-300 text-[11px]">{r.dummyCode}</code> },
            { key: 'dummyName', header: 'SAP Name', render: (r) => <span className="text-slate-200">{r.dummyName}</span> },
            { key: 'arrow', header: '', render: () => <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" /> },
            { key: 'realName', header: 'Real Supplier', render: (r) => (
              <div className="flex items-center gap-1.5">
                {showReal && !dummyOnly ? <Eye className="w-3 h-3 text-emerald-400" /> : <EyeOff className="w-3 h-3 text-amber-400" />}
                <span className={showReal && !dummyOnly ? 'text-white font-medium' : 'text-amber-300 italic'}>
                  {showReal && !dummyOnly ? r.realName : '— Restricted —'}
                </span>
              </div>
            )},
            { key: 'realCountry', header: 'Country', render: (r) => (
              <Badge color="slate">{showReal && !dummyOnly ? r.realCountry : '••'}</Badge>
            )},
            { key: 'sensitivity', header: 'Sensitivity', render: (r) => <SensitivityChip level={r.sensitivity} /> },
            { key: 'activeOrders', header: 'Active POs', render: (r) => <span className="text-slate-200 font-medium">{r.activeOrders}</span> },
            { key: 'lifetimeSpend', header: 'Lifetime', render: (r) => (
              <span className={showReal && !dummyOnly ? 'text-emerald-200' : 'text-amber-300 italic'}>
                {showReal && !dummyOnly ? formatCurrency(r.lifetimeSpend) : 'Hidden'}
              </span>
            )},
            { key: 'lastEvent', header: 'Last Event' },
          ]}
        />
      </Card>

      <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-3 flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
        <div className="text-[11.5px] text-amber-100/90 leading-snug">
          <span className="font-semibold text-amber-200">SAP never sees the real supplier list.</span>{' '}
          SAP master data uses generic vendor codes (Vendor 0001 / Restricted Vendor X7). The reverse mapping is portal-only and exposed only to R&D, QA, Finance, and Admin. SAP Operations users see <span className="font-mono text-amber-300">— Restricted —</span> placeholders.
        </div>
      </div>
    </div>
  );
}

function StatTile({ label, value, tone, small }) {
  const tones = {
    gold:    'border-amber-300/40 bg-amber-400/10 text-amber-100',
    red:     'border-red-500/30 bg-red-500/10 text-red-100',
    amber:   'border-amber-500/30 bg-amber-500/10 text-amber-200',
    emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
  };
  return (
    <div className={`rounded-xl border px-3 py-3 ${tones[tone] || tones.gold}`}>
      <p className="text-[10.5px] uppercase tracking-wider font-bold opacity-80">{label}</p>
      <p className={`${small ? 'text-[18px]' : 'text-[26px]'} font-extrabold text-white leading-none mt-1.5`}>{value}</p>
    </div>
  );
}
