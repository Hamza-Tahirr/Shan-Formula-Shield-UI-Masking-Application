import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import FilterBar, { FilterField, FilterInput, FilterSelect } from '../components/common/FilterBar.jsx';
import DataTable from '../components/common/DataTable.jsx';
import Badge from '../components/common/Badge.jsx';

export default function FieldMapping() {
  const { state } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');

  const categories = ['All', ...new Set(state.fieldMappings.map((f) => f.category))];
  const rows = useMemo(() => state.fieldMappings
    .filter((f) => cat === 'All' || f.category === cat)
    .filter((f) => !q || `${f.portalView} ${f.sapView} ${f.rule}`.toLowerCase().includes(q.toLowerCase()))
    .map((f, i) => ({ ...f, id: i })),
  [state.fieldMappings, q, cat]);

  return (
    <div>
      <PageHeader
        title="Field Mapping Reference"
        subtitle="How every portal object translates into its SAP-coded twin — the contract between Formula Shield and SAP operations."
      />

      <FilterBar onReset={() => { setQ(''); setCat('All'); }}>
        <FilterField label="Search"><FilterInput value={q} onChange={setQ} placeholder="Object, rule…" /></FilterField>
        <FilterField label="Category"><FilterSelect value={cat} onChange={setCat} options={categories} /></FilterField>
      </FilterBar>

      <DataTable
        title="Portal ↔ SAP Mapping Rules"
        rows={rows}
        columns={[
          { key: 'category', label: 'Category', render: (r) => <Badge tone="navy">{r.category}</Badge> },
          { key: 'portalView', label: 'Portal / User View', render: (r) => <span className="font-medium text-ink">{r.portalView}</span> },
          { key: 'sapView', label: 'SAP / Coded View', render: (r) => <span className="text-sapblue-dark">{r.sapView}</span> },
          { key: 'rule', label: 'Mapping Rule' },
          { key: 'visibility', label: 'Visibility Rule', render: (r) => <span className="text-amberacc">{r.visibility}</span> },
          { key: 'notes', label: 'Notes', render: (r) => <span className="text-mut">{r.notes}</span> },
        ]}
        footer="Reference table — actual token values live in the Token Mapping Registry, never in SAP."
      />
    </div>
  );
}
