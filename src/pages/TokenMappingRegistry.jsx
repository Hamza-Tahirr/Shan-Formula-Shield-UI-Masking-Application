import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { KeyRound, Lock, RefreshCw, Download, Eye } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import FilterBar, { FilterField, FilterInput, FilterSelect } from '../components/common/FilterBar.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import Button from '../components/common/Button.jsx';
import AccessDenied from '../components/common/AccessDenied.jsx';
import { canViewTokenRegistry, canViewRealIngredient, canExportRestrictedMapping } from '../utils/security.js';
import { MASK } from '../utils/masking.js';
import { rotateToken } from '../utils/tokenEngine.js';
import { downloadRestrictedWorkbook } from '../utils/exportEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

export default function TokenMappingRegistry() {
  const { state, update, role, addAudit, currentUser, showToast } = useApp();
  const location = useLocation();
  const [q, setQ] = useState(() => location.state?.q || '');
  const [lockFilter, setLockFilter] = useState('All');
  const [sapOnly, setSapOnly] = useState(false);
  const logged = useRef(false);

  const allowed = canViewTokenRegistry(role);
  const realOk = canViewRealIngredient(role) && !sapOnly;

  useEffect(() => {
    if (!allowed || logged.current) return;
    logged.current = true;
    addAudit({
      action: AUDIT_ACTIONS.MAPPING_VIEWED, module: 'Token Mapping Registry',
      sensitive: canViewRealIngredient(role),
      details: `Registry opened in ${canViewRealIngredient(role) ? 'real' : 'masked'} mode.`,
    });
  }, [allowed, role, addAudit]);

  const rows = useMemo(() => (state.tokenMappings || [])
    .filter((t) => lockFilter === 'All' || t.lockStatus === lockFilter)
    .filter((t) => !q || `${t.realMaterialName} ${t.realMaterialCode} ${t.dummySapMaterialCode} ${t.dummyComponent}`.toLowerCase().includes(q.toLowerCase())),
  [state.tokenMappings, q, lockFilter]);

  if (!allowed) {
    return <AccessDenied module="Token Mapping Registry" message="The real-to-dummy mapping is the crown jewel of Formula Shield. SAP Operations sessions can never load this registry." />;
  }

  const generateTokens = () => {
    const pending = state.tokenMappings.filter((t) => t.mappingStatus === 'Pending');
    if (!pending.length) { showToast('No pending mappings — all tokens generated.', 'info'); return; }
    update('tokenMappings', (prev) => prev.map((t) => (t.mappingStatus === 'Pending'
      ? { ...t, mappingStatus: 'Mapped', lastUpdated: new Date().toISOString() } : t)));
    addAudit({ action: AUDIT_ACTIONS.TOKEN_GENERATED, module: 'Token Mapping Registry', objectId: pending.map((p) => p.dummySapMaterialCode).join(', '), details: `${pending.length} dummy token(s) generated.` });
    showToast(`${pending.length} dummy token(s) generated.`);
  };

  const lockAll = () => {
    const unlocked = state.tokenMappings.filter((t) => t.lockStatus !== 'Locked' && t.mappingStatus !== 'Pending');
    if (!unlocked.length) { showToast('Nothing to lock.', 'info'); return; }
    update('tokenMappings', (prev) => prev.map((t) => (t.lockStatus !== 'Locked' && t.mappingStatus !== 'Pending'
      ? { ...t, lockStatus: 'Locked', approvedBy: `${currentUser.name} (${currentUser.roleLabel})`, lastUpdated: new Date().toISOString() } : t)));
    addAudit({ action: AUDIT_ACTIONS.MAPPING_LOCKED, module: 'Token Mapping Registry', sensitive: true, details: `${unlocked.length} mapping(s) locked. Reverse mapping sealed.` });
    showToast(`${unlocked.length} mapping(s) locked.`);
  };

  const rotate = (row) => {
    if (row.lockStatus === 'Locked') { showToast('Locked mappings cannot be rotated — unlock via Admin first.', 'error'); return; }
    const next = rotateToken(row.dummyComponent);
    update('tokenMappings', (prev) => prev.map((t) => (t.id === row.id
      ? { ...t, dummyComponent: next, publishedToSap: false, mappingStatus: 'Mapped', lastUpdated: new Date().toISOString() } : t)));
    addAudit({ action: AUDIT_ACTIONS.TOKEN_ROTATED, module: 'Token Mapping Registry', objectId: row.dummySapMaterialCode, details: `Reference token rotated to ${next}; republish required.` });
    showToast(`Token rotated → ${next}. Republish to SAP required.`);
  };

  const exportMapping = () => {
    downloadRestrictedWorkbook(state, currentUser);
    addAudit({ action: AUDIT_ACTIONS.RESTRICTED_EXPORT, module: 'Token Mapping Registry', sensitive: true, details: 'Restricted mapping workbook exported from registry (watermarked).' });
    showToast('Restricted mapping export downloaded — watermarked and audit-logged.', 'warning');
  };

  const mask = (v) => (realOk ? v : MASK);

  return (
    <div>
      <PageHeader
        title="Token Mapping Registry"
        subtitle="The real ↔ dummy translation table. This registry never leaves Formula Shield — SAP only ever receives the right-hand side."
        actions={<>
          <Button icon={Eye} onClick={() => setSapOnly((v) => !v)}>{sapOnly ? 'View Portal Real View' : 'View SAP Dummy View'}</Button>
          <Button icon={KeyRound} onClick={generateTokens}>Generate Dummy Tokens</Button>
          <Button icon={Lock} onClick={lockAll}>Lock Mapping</Button>
          {canExportRestrictedMapping(role) && <Button variant="warning" icon={Download} onClick={exportMapping}>Export Mapping (Authorized)</Button>}
        </>}
      />

      {!canViewRealIngredient(role) && (
        <div className="mb-4 rounded border border-warn-line bg-warn-bg px-4 py-2.5 text-[12px] text-amberacc">
          Auditor mode — mapping status and history are visible, but real formula values are masked unless explicitly authorized.
        </div>
      )}

      <FilterBar onReset={() => { setQ(''); setLockFilter('All'); }}>
        <FilterField label="Search"><FilterInput value={q} onChange={setQ} placeholder="Material, token…" /></FilterField>
        <FilterField label="Lock Status"><FilterSelect value={lockFilter} onChange={setLockFilter} options={['All', 'Locked', 'Unlocked']} /></FilterField>
      </FilterBar>

      <DataTable
        title={sapOnly ? 'Registry — SAP Dummy View' : 'Registry — Portal Real View'}
        rows={rows}
        columns={[
          { key: 'realMaterialCode', label: 'Real Material', render: (r) => <span className={realOk ? 'font-mono font-semibold text-ink' : 'text-mut'}>{mask(r.realMaterialCode)}</span> },
          { key: 'realMaterialName', label: 'Real Name', render: (r) => <span className={realOk ? 'font-medium' : 'text-mut'}>{mask(r.realMaterialName)}</span> },
          { key: 'dummySapMaterialCode', label: 'Dummy SAP Material', render: (r) => <span className="font-mono font-semibold text-sapblue">{r.dummySapMaterialCode}</span> },
          { key: 'realComponent', label: 'Real Component', render: (r) => <span className={realOk ? '' : 'text-mut'}>{mask(r.realComponent)}</span> },
          { key: 'dummyComponent', label: 'Dummy Component', render: (r) => <span className="font-mono text-sapblue-dark">{r.dummyComponent}</span> },
          { key: 'realQty', label: 'Real Qty', align: 'right', render: (r) => <span className={realOk ? 'font-semibold' : 'text-mut'}>{realOk ? (r.realQty != null ? `${r.realQty} ${r.realUom}` : '—') : MASK}</span> },
          { key: 'sapFakeQty', label: 'SAP Fake Qty', align: 'right', render: (r) => <span className="font-semibold text-sapblue-dark">{r.sapFakeQty} {r.sapFakeUom}</span> },
          { key: 'factorType', label: 'Factor', render: (r) => (realOk ? `${r.factorType}${r.factorValue ? ` (${r.factorValue})` : ''}` : MASK) },
          { key: 'mappingStatus', label: 'Mapping', render: (r) => <StatusChip status={r.mappingStatus} /> },
          { key: 'lockStatus', label: 'Lock', render: (r) => <StatusChip status={r.lockStatus} /> },
          { key: 'recipeVersion', label: 'Recipe Ver.' },
          { key: 'approvedBy', label: 'Approved By', render: (r) => r.approvedBy || '—' },
          { key: 'publishedToSap', label: 'Published', render: (r) => <StatusChip status={r.publishedToSap ? 'Published' : 'Pending'} /> },
          { key: 'lastUpdated', label: 'Last Updated', render: (r) => new Date(r.lastUpdated).toLocaleDateString() },
          {
            key: 'actions', label: 'Actions', render: (r) => (
              <Button variant="ghost" icon={RefreshCw} className="!h-6 !px-2 !text-[11px]" onClick={(e) => { e.stopPropagation(); rotate(r); }}>
                Rotate
              </Button>
            ),
          },
        ]}
        footer="Every view, generation, rotation, lock and export of this registry is audit-logged. Locked rows are immutable in the demo."
      />
    </div>
  );
}
