import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import { buildSapSafePayload } from '../utils/exportEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

const TABS = [
  { key: 'Material_Master_Coded', label: 'Material Master' },
  { key: 'BOM_Coded', label: 'Bill of Material' },
  { key: 'Master_Recipe_Generic', label: 'Master Recipe' },
  { key: 'Supplier_Dummy', label: 'Vendors' },
  { key: 'Purchase_Cycle', label: 'Purchase Cycle' },
  { key: 'Production_Flow', label: 'Production Flow' },
];

export default function SapCodedPreview() {
  const { state, addAudit } = useApp();
  const [tab, setTab] = useState(TABS[0].key);
  const logged = useRef(false);

  const payload = useMemo(() => buildSapSafePayload(state), [state]);

  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    addAudit({
      action: AUDIT_ACTIONS.SAP_PREVIEW_VIEWED, module: 'SAP Coded Preview',
      details: 'Tokenized SAP payload preview rendered (safe for all roles).',
    });
  }, [addAudit]);

  const rows = (payload[tab] || []).map((r, i) => ({ ...r, id: i }));
  const columns = rows.length
    ? Object.keys(rows[0]).filter((k) => k !== 'id').map((k) => ({
        key: k, label: k,
        render: (r) => {
          const v = r[k];
          if (k === 'Status' || k === 'Gate') return <StatusChip status={v} />;
          if (/Material|Vendor|Component|Number|Recipe|Order|Document/i.test(k)) {
            return <span className="font-mono text-[11.5px] text-sapblue-dark">{String(v ?? '—')}</span>;
          }
          return String(v ?? '—');
        },
      }))
    : [];

  return (
    <div>
      <PageHeader
        title="SAP Coded Preview"
        subtitle="Exactly what SAP will receive — dummy materials, tokenized components, factorized quantities, generic operation text and placeholder costs. Safe for every role, including SAP Operations."
      />

      <div className="mb-4 rounded border border-info-line bg-info-bg px-4 py-2.5 text-[12px] text-sapblue-dark">
        This preview is generated live from the same payload builder used by the SAP Safe Export — if it isn't on this screen, it doesn't leave the portal.
      </div>

      <div className="mb-3 flex flex-wrap gap-1 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key} type="button" onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-3 py-2 text-[12.5px] font-semibold transition-colors ${tab === t.key ? 'border-sapblue text-sapblue' : 'border-transparent text-mut hover:text-ink'}`}
          >
            {t.label}
            <span className="ml-1.5 text-[10.5px] font-normal text-mut">({(payload[t.key] || []).length})</span>
          </button>
        ))}
      </div>

      <DataTable
        rows={rows}
        columns={columns}
        dark
        footer="Dark console = SAP-side view. Every value on this screen is a token, a factorized quantity, or generic text."
      />
    </div>
  );
}
