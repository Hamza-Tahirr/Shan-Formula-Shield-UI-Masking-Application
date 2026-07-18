import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ClipboardCheck, ArrowLeft, Check, Scale } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SapTransaction, { SapBtn, SapSep, SapModeToggle, SapDocSelect, useSapMessage } from '../components/sapgui/SapShell.jsx';
import { SapGroup, SapField, SapTabs, SapSpan } from '../components/sapgui/SapForm.jsx';
import SapGrid from '../components/sapgui/SapGrid.jsx';
import { sanitizeCostForRole, canApproveCosting, canViewRealCost, canViewRealIngredient } from '../utils/security.js';
import { MASK, MASK_QTY } from '../utils/masking.js';
import { nextSequence } from '../utils/tokenEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';
import { useFocusSelection } from '../utils/useFocusSelection.js';

const TABS = [
  { key: 'split', label: 'Cost Component Split' },
  { key: 'items', label: 'Itemization' },
  { key: 'qty', label: 'Quantity Structure' },
  { key: 'valuation', label: 'Valuation' },
  { key: 'recon', label: 'Reconciliation' },
];

export default function CostEstimateCycle() {
  const { state, update, role, addAudit, materialsById, showToast } = useApp();
  const nav = useNavigate();
  const [selectedId, setSelectedId] = useFocusSelection(state.costEstimates[0]?.id);
  const [mode, setMode] = useState('display');
  const [tab, setTab] = useState('split');
  const [createMatId, setCreateMatId] = useState('');
  const [message, say] = useSapMessage();
  const logged = useRef(new Set());

  const ce = state.costEstimates.find((c) => c.id === selectedId) || state.costEstimates[0];
  const fg = ce ? materialsById[ce.materialId] : null;
  const costOk = canViewRealCost(role);
  const ing = canViewRealIngredient(role);
  const view = ce ? sanitizeCostForRole(ce, role) : null;
  const isCreate = mode === 'create';

  useEffect(() => {
    if (!ce || !costOk) return;
    const key = `${role}-${ce.id}`;
    if (logged.current.has(key)) return;
    logged.current.add(key);
    addAudit({
      action: AUDIT_ACTIONS.REAL_COST_VIEWED, module: 'Cost Estimate Cycle',
      objectId: ce.ceNumber, sensitive: true,
      details: 'Component-level real cost breakdown rendered.',
    });
  }, [ce, costOk, role, addAudit]);

  const onMode = (next) => {
    if (next === 'change') { say('Cost estimates are recalculated, not changed — use Create for a new estimate.', 'warning'); return; }
    if (next === 'create' && !canApproveCosting(role)) {
      say(`You are not authorized to create cost estimates (role ${role}).`, 'error');
      return;
    }
    if (next === 'create') {
      const candidate = state.boms.find((b) => ['Approved', 'Locked'].includes(b.status))?.fgMaterialId;
      setCreateMatId(candidate || state.boms[0]?.fgMaterialId || '');
    }
    setMode(next);
    say(`${next.charAt(0).toUpperCase() + next.slice(1)} mode active.`, 'info');
  };

  const saveCreate = () => {
    const bom = state.boms.find((b) => b.fgMaterialId === createMatId);
    if (!bom) { say('Selected material has no BOM — quantity structure missing.', 'error'); return; }
    const components = bom.items.map((it) => {
      const comp = materialsById[it.componentId] || {};
      return {
        componentId: it.componentId, qty: it.realQty, uom: it.realUom,
        unitCost: comp.price || 0, totalCost: Math.round((comp.price || 0) * it.realQty * 100) / 100,
      };
    });
    const matCost = components.reduce((s, c) => s + c.totalCost, 0);
    const overhead = Math.round(matCost * 0.09 * 100) / 100;
    const activityCost = Math.round(matCost * 0.075 * 100) / 100;
    const total = Math.round((matCost + overhead + activityCost) * 100) / 100;
    const ceNumber = `CE-2026-00${nextSequence(state.costEstimates.map((c) => c.ceNumber), 2)}`;
    const id = `CE-${Date.now()}`;
    update('costEstimates', (prev) => [...prev, {
      id, ceNumber, materialId: createMatId, bomId: bom.id, version: bom.version,
      lotSize: bom.baseQty, lotUom: bom.baseUom, status: 'Pending Approval', approvedBy: null, approvedAt: null,
      components, overhead, activityCost, totalRealCost: total,
      realUnitCost: Math.round((total / bom.baseQty) * 100) / 100,
      sapPlaceholderUnitCost: 1.0, currency: 'USD',
    }]);
    addAudit({ action: 'Cost estimate created', module: 'Cost Estimate Cycle', objectId: ceNumber, sensitive: true, details: `Costing run on quantity structure ${bom.bomNumber} — total real cost ${total.toFixed(2)} USD.` });
    setSelectedId(id);
    setMode('display');
    say(`Cost estimate ${ceNumber} created — real unit cost computed from quantity structure.`, 'success');
    showToast(`${ceNumber} created.`);
  };

  const approve = () => {
    update('costEstimates', (prev) => prev.map((c) => (c.id === ce.id
      ? { ...c, status: 'Approved', approvedBy: 'Finance (via workflow)', approvedAt: new Date().toISOString() } : c)));
    addAudit({ action: AUDIT_ACTIONS.COSTING_APPROVED, module: 'Cost Estimate Cycle', objectId: ce.ceNumber, sensitive: true, details: `Real unit cost approved; SAP keeps placeholder standard price ${ce.sapPlaceholderUnitCost.toFixed(2)} USD.` });
    say(`Cost estimate ${ce.ceNumber} marked and released. SAP retains placeholder price.`, 'success');
  };

  if (!ce && !isCreate) return null;
  const matCost = ce ? ce.totalRealCost - ce.overhead - ce.activityCost : 0;
  const recon = state.reconciliations[0];

  const title = isCreate
    ? 'Create Material Cost Estimate with Quantity Structure'
    : `Display Material Cost Estimate with Quantity Structure — ${ce.ceNumber}`;

  return (
    <div>
      <PageHeader
        title="Cost Estimate Cycle"
        subtitle="CK-style product costing. True costing runs in the portal on real prices; SAP costing runs on the placeholder standard price."
      />
      <SapTransaction
        title={title}
        transaction={isCreate ? 'FSCK11N' : 'FSCK13N'}
        message={message}
        toolbar={<>
          <SapModeToggle mode={mode} onMode={onMode} />
          <SapSep />
          {!isCreate && (
            <SapDocSelect
              label="Estimate" value={selectedId}
              onChange={(v) => { setSelectedId(v); setMode('display'); }}
              options={state.costEstimates.map((c) => ({ value: c.id, label: `${c.ceNumber} — ${ing ? materialsById[c.materialId]?.realName : materialsById[c.materialId]?.sapCode} (${c.status})` }))}
              width="w-80"
            />
          )}
          <SapSep />
          {isCreate && <SapBtn icon={Save} onClick={saveCreate}>Save</SapBtn>}
          <SapBtn icon={ClipboardCheck} onClick={() => say('Costing data checked — quantity structure consistent.', 'success')}>Check</SapBtn>
          {!isCreate && canApproveCosting(role) && ce?.status !== 'Approved' && (
            <SapBtn icon={Check} tone="positive" onClick={approve}>Mark & Release</SapBtn>
          )}
          <SapBtn icon={ArrowLeft} onClick={() => window.history.back()}>Back</SapBtn>
        </>}
      >
        <SapGroup>
          <SapField label="Cost Estimate" value={isCreate ? '(internal assignment)' : ce.ceNumber} />
          {isCreate ? (
            <SapField label="Material" required value={createMatId} readOnly={false}
              options={state.boms.map((b) => ({ value: b.fgMaterialId, label: `${materialsById[b.fgMaterialId]?.realCode} — ${materialsById[b.fgMaterialId]?.realName} (${b.bomNumber})` }))}
              onChange={setCreateMatId} width="w-96" />
          ) : (
            <SapField label="Material" value={`${ing ? fg?.realCode : fg?.sapCode}  ${ing ? fg?.realName : fg?.sapDescription}`} mono={!ing} width="w-96" />
          )}
          <SapField label="Plant" value={fg?.plant || '1100'} width="w-24" />
          <SapField label="Costing Variant" value="PPC1" width="w-24" />
          <SapField label="Costing Version" value="1" width="w-16" />
          <SapField label="Costing Date" value={(ce?.approvedAt || new Date().toISOString()).slice(0, 10)} width="w-32" />
          <SapField label="Costing Lot Size" value={isCreate ? (state.boms.find((b) => b.fgMaterialId === createMatId)?.baseQty ?? '') : `${ce.lotSize}`} uom={isCreate ? state.boms.find((b) => b.fgMaterialId === createMatId)?.baseUom : ce.lotUom} width="w-28" />
          <SapField label="Status" value={isCreate ? 'KA  Not yet costed' : ce.status} mono={false} />
        </SapGroup>

        {!isCreate && (
          <>
            <SapTabs tabs={TABS} active={tab} onChange={setTab} />

            {tab === 'split' && (
              <SapGrid
                columns={[
                  { key: 'comp', label: 'Cost Component', width: 220, className: 'font-medium' },
                  { key: 'fixed', label: 'Fixed', width: 100, align: 'right', mono: true },
                  { key: 'variable', label: 'Variable', width: 100, align: 'right', mono: true },
                  { key: 'total', label: 'Total', width: 110, align: 'right', mono: true, className: 'font-semibold' },
                  { key: 'curr', label: 'Crcy', width: 50 },
                ]}
                rows={[
                  { id: 1, comp: 'Raw Materials', fixed: '0.00', variable: costOk ? matCost.toFixed(2) : MASK_QTY, total: costOk ? matCost.toFixed(2) : MASK_QTY, curr: 'USD' },
                  { id: 2, comp: 'Production Overhead', fixed: costOk ? ce.overhead.toFixed(2) : MASK_QTY, variable: '0.00', total: costOk ? ce.overhead.toFixed(2) : MASK_QTY, curr: 'USD' },
                  { id: 3, comp: 'Internal Activities', fixed: '0.00', variable: costOk ? ce.activityCost.toFixed(2) : MASK_QTY, total: costOk ? ce.activityCost.toFixed(2) : MASK_QTY, curr: 'USD' },
                  { id: 4, comp: 'Cost of Goods Manufactured', fixed: '—', variable: '—', total: costOk ? ce.totalRealCost.toFixed(2) : MASK_QTY, curr: 'USD' },
                ]}
                minRows={5}
                footer={costOk ? `Real unit cost ${ce.realUnitCost.toFixed(2)} USD / ${ce.lotUom} — Finance/Admin authorization, access audit-logged.` : 'Cost figures masked at the data layer for this role — SAP sees placeholder 1.00 USD.'}
              />
            )}

            {tab === 'items' && (
              <SapGrid
                columns={[
                  { key: 'item', label: 'Item', width: 50, mono: true },
                  { key: 'component', label: 'Component', width: 240, className: ing ? 'font-medium' : 'font-mono text-mut' },
                  { key: 'qty', label: 'Quantity', width: 90, align: 'right', mono: true },
                  { key: 'uom', label: 'UoM', width: 50 },
                  { key: 'unit', label: 'Price/Unit', width: 90, align: 'right', mono: true },
                  { key: 'total', label: 'Value', width: 100, align: 'right', mono: true, className: 'font-semibold' },
                  { key: 'curr', label: 'Crcy', width: 50 },
                ]}
                rows={view.components.map((c, i) => {
                  const m = materialsById[c.componentId] || {};
                  return {
                    id: i, item: String((i + 1) * 10).padStart(3, '0'),
                    component: ing ? m.realName : m.sapCode,
                    qty: c.qty, uom: c.uom,
                    unit: costOk ? Number(c.displayUnitCost).toFixed(2) : MASK_QTY,
                    total: costOk ? Number(c.displayTotalCost).toFixed(2) : MASK_QTY,
                    curr: 'USD',
                  };
                })}
                minRows={6}
                footer="Itemization from the portal quantity structure (real BOM)."
              />
            )}

            {tab === 'qty' && (
              <SapGroup title="Quantity Structure">
                <SapField label="BOM" value={state.boms.find((b) => b.id === ce.bomId)?.bomNumber || '—'} />
                <SapField label="BOM Alternative" value="1" width="w-16" />
                <SapField label="Recipe / Routing" value={state.recipes.find((r) => r.fgMaterialId === ce.materialId)?.recipeNumber || '—'} />
                <SapField label="Version" value={ce.version} width="w-20" />
                <SapField label="Lot Size" value={`${ce.lotSize} ${ce.lotUom}`} width="w-28" />
                <SapField label="With Qty Structure" value="Yes" mono={false} width="w-16" />
              </SapGroup>
            )}

            {tab === 'valuation' && (
              <SapGroup title="Valuation">
                <SapField label="Price Control" value="S  Standard price" />
                <SapField label="Real Unit Cost" value={costOk ? `${ce.realUnitCost.toFixed(2)}` : MASK} uom={costOk ? `USD / ${ce.lotUom}` : ''} width="w-32" />
                <SapField label="SAP Standard Price" value={ce.sapPlaceholderUnitCost.toFixed(2)} uom="USD / EA (placeholder)" width="w-32" />
                <SapField label="Approved By" value={ce.approvedBy || ''} mono={false} width="w-64" />
                <SapSpan>
                  <div className="rounded-[2px] border border-info-line bg-info-bg px-2 py-1.5 text-[11.5px] text-sapblue-dark">
                    SAP costing runs end-to-end on the placeholder — variance is expected and reconciled at period close through the locked factorization mapping.
                  </div>
                </SapSpan>
              </SapGroup>
            )}

            {tab === 'recon' && recon && (
              <SapGroup title={`Period Reconciliation — ${recon.period}`}>
                <SapField label="Period Status" value={recon.status} mono={false} />
                <SapField label="Documents Reconciled" value={String(recon.items.length)} width="w-16" />
                <SapField label="Signed Off By" value={recon.signedOffBy || ''} mono={false} width="w-64" />
                <SapField label="Closing Steps Done" value={`${recon.closingSteps.filter((s) => s.status === 'Complete').length} / ${recon.closingSteps.length}`} width="w-20" />
                <SapSpan>
                  <SapBtn icon={Scale} onClick={() => nav('/reconciliation')}>Open Month-End Reconciliation</SapBtn>
                </SapSpan>
              </SapGroup>
            )}
          </>
        )}

        {isCreate && (
          <SapGroup title="Costing Data">
            <SapField label="Transfer Control" value="PC01" width="w-24" />
            <SapField label="Valuation Date" value={new Date().toISOString().slice(0, 10)} width="w-32" />
            <SapSpan>
              <div className="text-[11.5px] text-mut">
                Saving executes the costing run on the real quantity structure (BOM + prices) inside the portal. SAP never receives the result — only the placeholder standard price.
              </div>
            </SapSpan>
          </SapGroup>
        )}
      </SapTransaction>
    </div>
  );
}
