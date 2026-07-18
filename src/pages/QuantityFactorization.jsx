import { useMemo, useState } from 'react';
import { Lock, Save } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import Button from '../components/common/Button.jsx';
import AccessDenied from '../components/common/AccessDenied.jsx';
import FactorizationPanel from '../components/process/FactorizationPanel.jsx';
import { canViewFactorization } from '../utils/security.js';
import { computeSapQty, mappingStatement, FACTOR_TYPE_LABELS } from '../utils/factorizationEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

export default function QuantityFactorization() {
  const { state, update, role, addAudit, materialsById, currentUser, showToast } = useApp();
  const [bomId, setBomId] = useState(state.boms[0]?.id);
  const [itemNo, setItemNo] = useState(state.boms[0]?.items[0]?.itemNo);
  const [draft, setDraft] = useState(null);

  const allowed = canViewFactorization(role);
  const bom = state.boms.find((b) => b.id === bomId) || state.boms[0];
  const item = bom?.items.find((i) => i.itemNo === itemNo) || bom?.items[0];
  const comp = item ? materialsById[item.componentId] : null;

  const panelValue = useMemo(() => draft || (item && {
    realQty: item.realQty, realUom: item.realUom, factorType: item.factorType,
    factorValue: item.factorValue ?? 1, manualQty: item.sapFakeQty, manualUom: item.sapFakeUom,
  }), [draft, item]);

  if (!allowed) {
    return <AccessDenied module="Quantity Factorization Engine" message="Conversion mapping between real and SAP quantities is never disclosed to this role. SAP Operations sessions only ever see the resulting fake quantities." />;
  }
  if (!bom || !item) return null;

  const locked = item.mappingStatus === 'Locked';

  const apply = () => {
    const result = computeSapQty(panelValue);
    update('boms', (prev) => prev.map((b) => (b.id !== bom.id ? b : {
      ...b,
      items: b.items.map((i) => (i.itemNo !== item.itemNo ? i : {
        ...i, realQty: Number(panelValue.realQty), factorType: panelValue.factorType,
        factorValue: ['RATIO', 'BATCH_NORM'].includes(panelValue.factorType) ? Number(panelValue.factorValue) : null,
        sapFakeQty: result.sapFakeQty, sapFakeUom: result.sapFakeUom, mappingStatus: 'Mapped',
      })),
      lastChanged: new Date().toISOString(),
    })));
    addAudit({
      action: AUDIT_ACTIONS.FACTORIZATION_ASSIGNED, module: 'Quantity Factorization',
      objectId: `${bom.bomNumber}/${item.itemNo}`, sensitive: true,
      details: `${comp?.realName}: ${panelValue.realQty} ${panelValue.realUom} → ${result.sapFakeQty} ${result.sapFakeUom} (${FACTOR_TYPE_LABELS[panelValue.factorType]}).`,
    });
    setDraft(null);
    showToast(`Factorization applied — SAP will see ${result.sapFakeQty} ${result.sapFakeUom}.`);
  };

  const lockItem = () => {
    update('boms', (prev) => prev.map((b) => (b.id !== bom.id ? b : {
      ...b,
      items: b.items.map((i) => (i.itemNo !== item.itemNo ? i : { ...i, mappingStatus: 'Locked' })),
    })));
    addAudit({
      action: AUDIT_ACTIONS.MAPPING_LOCKED, module: 'Quantity Factorization',
      objectId: `${bom.bomNumber}/${item.itemNo}`, sensitive: true,
      details: `Reverse mapping locked by ${currentUser.name}: ${mappingStatement(item)}.`,
    });
    showToast('Mapping locked — reverse conversion sealed inside the portal.');
  };

  const allItems = state.boms.flatMap((b) => b.items.map((i) => ({
    ...i, id: `${b.id}-${i.itemNo}`, bomNumber: b.bomNumber, bomId: b.id,
    component: materialsById[i.componentId]?.realName || i.realComponent,
  })));

  return (
    <div>
      <PageHeader
        title="Quantity Factorization Engine"
        subtitle="Transforms real quantities into SAP-safe fake quantities. Four modes: Fixed 1 EA, Ratio, Batch Normalized, Manual Override. The reverse mapping stays locked inside the portal."
      />

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-mut">Bill of Material</span>
          <select
            value={bom.id}
            onChange={(e) => { setBomId(e.target.value); const b = state.boms.find((x) => x.id === e.target.value); setItemNo(b?.items[0]?.itemNo); setDraft(null); }}
            className="h-9 rounded border border-line bg-card px-2 text-[12.5px] outline-none focus:border-sapblue"
          >
            {state.boms.map((b) => (
              <option key={b.id} value={b.id}>{b.bomNumber} — {materialsById[b.fgMaterialId]?.realName} ({b.status})</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-mut">Component</span>
          <select
            value={item.itemNo}
            onChange={(e) => { setItemNo(e.target.value); setDraft(null); }}
            className="h-9 rounded border border-line bg-card px-2 text-[12.5px] outline-none focus:border-sapblue"
          >
            {bom.items.map((i) => (
              <option key={i.itemNo} value={i.itemNo}>
                {i.itemNo} — {materialsById[i.componentId]?.realName} ({i.realQty} {i.realUom} → {i.sapFakeQty} {i.sapFakeUom})
              </option>
            ))}
          </select>
        </label>
      </div>

      <FactorizationPanel value={panelValue} onChange={setDraft} locked={locked} />

      <div className="mt-3 flex items-center justify-between rounded-md border border-line bg-card px-4 py-3 shadow-sm">
        <div className="text-[11.5px] text-mut">
          Component <span className="font-semibold text-ink">{comp?.realName}</span> · SAP token <span className="font-mono text-sapblue">{item.dummyComponent}</span> ·
          <span className="ml-1">stored fields: realQty, realUom, sapFakeQty, sapFakeUom, factorType, factorValue, reverseMappingLocked, approvedBy, createdAt</span>
        </div>
        <div className="flex gap-2">
          <Button variant="primary" icon={Save} disabled={locked || !draft} onClick={apply}>Apply Factorization</Button>
          <Button icon={Lock} disabled={locked} onClick={lockItem}>Lock Mapping</Button>
        </div>
      </div>

      <h2 className="fs-section-title mb-2 mt-6">All Component Mappings</h2>
      <DataTable
        rows={allItems}
        onRowClick={(r) => { setBomId(r.bomId); setItemNo(r.itemNo); setDraft(null); }}
        columns={[
          { key: 'bomNumber', label: 'BOM', render: (r) => <span className="font-mono text-sapblue">{r.bomNumber}</span> },
          { key: 'itemNo', label: 'Item' },
          { key: 'component', label: 'Real Component', render: (r) => <span className="font-medium">{r.component}</span> },
          { key: 'realQty', label: 'Real Qty', align: 'right', render: (r) => <span className="font-semibold">{r.realQty} {r.realUom}</span> },
          { key: 'factorType', label: 'Factor Type', render: (r) => FACTOR_TYPE_LABELS[r.factorType] },
          { key: 'factorValue', label: 'Factor Value', align: 'right', render: (r) => r.factorValue ?? '—' },
          { key: 'sapFakeQty', label: 'SAP Fake Qty', align: 'right', render: (r) => <span className="font-semibold text-sapblue-dark">{r.sapFakeQty} {r.sapFakeUom}</span> },
          { key: 'mapping', label: 'Mapping Statement', render: (r) => <span className="text-[11px] text-mut">{mappingStatement(r)}</span> },
          { key: 'mappingStatus', label: 'Status', render: (r) => <StatusChip status={r.mappingStatus} /> },
        ]}
        footer="This table exists only inside Formula Shield. The SAP-safe export carries the right-hand quantities with no way back to the real values."
      />
    </div>
  );
}
