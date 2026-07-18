import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ClipboardCheck, ArrowLeft, PackageCheck, Flag, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SapTransaction, { SapBtn, SapSep, SapDocSelect, useSapMessage } from '../components/sapgui/SapShell.jsx';
import { SapGroup, SapField, SapTabs, SapSpan, SapStatusLine } from '../components/sapgui/SapForm.jsx';
import SapGrid from '../components/sapgui/SapGrid.jsx';
import { canViewRealIngredient, canViewRealQuantity, canPostGoodsMovement, canViewRealCost } from '../utils/security.js';
import { MASK, MASK_QTY } from '../utils/masking.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';
import { useFocusSelection } from '../utils/useFocusSelection.js';

const ORDER_TABS = [
  { key: 'header', label: 'Header' },
  { key: 'operations', label: 'Operations' },
  { key: 'components', label: 'Components' },
  { key: 'movements', label: 'Goods Movements' },
  { key: 'costs', label: 'Costs' },
  { key: 'gate', label: 'Release Gate' },
];

export default function ProductionOrders() {
  const { state, update, role, addAudit, materialsById, showToast } = useApp();
  const nav = useNavigate();
  const [selectedId, setSelectedId] = useFocusSelection(state.processOrders[0]?.id);
  const [txn, setTxn] = useState('order');
  const [tab, setTab] = useState('header');
  const [conf, setConf] = useState({ yield: '', scrap: '0', timeMin: '', remarks: '' });
  const [message, say] = useSapMessage();

  const order = state.processOrders.find((o) => o.id === selectedId) || state.processOrders[0];
  const fg = order ? materialsById[order.fgMaterialId] : null;
  const bom = order ? state.boms.find((b) => b.id === order.bomId) : null;
  const recipe = order ? state.recipes.find((r) => r.id === order.recipeId) : null;

  const ing = canViewRealIngredient(role);
  const qtyOk = canViewRealQuantity(role);
  const costOk = canViewRealCost(role);
  const released = order?.gateStatus === 'Approved for Release';

  const consumption = useMemo(() => {
    if (!order || !bom) return [];
    const batches = order.batches || 1;
    const ratio = order.confirmations.length ? (order.confirmations[0].actualQty / order.qty) : 0;
    return bom.items.map((item) => {
      const comp = materialsById[item.componentId] || {};
      const reqQty = Math.round(item.realQty * batches * 100) / 100;
      const wdQty = Math.round(reqQty * ratio * 100) / 100;
      return {
        id: item.itemNo, itemNo: item.itemNo,
        component: item.dummyComponent,
        description: ing ? comp.realName : item.dummyDescription,
        reqQty: qtyOk ? `${reqQty} ${item.realUom}` : `${Math.round(item.sapFakeQty * batches * 100) / 100} ${item.sapFakeUom}`,
        wdQty: ratio ? (qtyOk ? `${wdQty} ${item.realUom}` : MASK_QTY) : '—',
        uom: qtyOk ? item.realUom : item.sapFakeUom,
        batch: `B${String(order.orderNumber).slice(-4)}`,
        movement: '261 GI for Order',
      };
    });
  }, [order, bom, materialsById, ing, qtyOk]);

  if (!order) return null;

  const sysStatus = [
    released ? 'REL' : 'CRTD',
    order.confirmations.length ? 'CNF' : null,
    order.fgReceipt ? 'DLV' : null,
    order.teco ? 'TECO' : null,
    'PRC', 'MACM',
  ];

  const postConfirmation = () => {
    if (!canPostGoodsMovement(role)) { say(`You are not authorized to post confirmations (role ${role}).`, 'error'); return; }
    if (!released) { say(`Order ${order.orderNumber} is not released — approval gate pending. Confirmation blocked.`, 'error'); return; }
    if (order.confirmations.length) { say('Order already finally confirmed.', 'warning'); return; }
    const actualQty = Number(conf.yield) || order.qty;
    const giDoc = `49000022${40 + state.processOrders.length}`;
    update('processOrders', (prev) => prev.map((o) => (o.id !== order.id ? o : {
      ...o, status: 'Confirmed', sapStatus: 'Confirmed',
      confirmations: [{
        opSeq: 'All operations', actualQty, uom: o.uom,
        actualTimeMin: Number(conf.timeMin) || 0,
        remarks: conf.remarks || 'Standard run.',
        postedAt: new Date().toISOString(), goodsIssue: 'Posted', giMatDoc: giDoc,
      }],
    })));
    addAudit({ action: AUDIT_ACTIONS.CONFIRMATION_POSTED, module: 'Production Orders', objectId: order.orderNumber, sensitive: true, details: `Confirmation ${actualQty} ${order.uom} real · goods issue ${giDoc} posted, raw material consumption updated.` });
    setConf({ yield: '', scrap: '0', timeMin: '', remarks: '' });
    say(`Confirmation saved. Goods issue ${giDoc} posted — component stock reduced (backflush).`, 'success');
    showToast(`Confirmation posted for ${order.orderNumber}.`);
  };

  const postFgReceipt = () => {
    if (!canPostGoodsMovement(role) || !order.confirmations.length || order.fgReceipt) {
      say(order.fgReceipt ? 'FG receipt already posted.' : 'Confirmation required before FG receipt.', 'warning');
      return;
    }
    const matDoc = `50000013${60 + state.processOrders.length}`;
    const qty = order.confirmations[0]?.actualQty ?? order.qty;
    update('processOrders', (prev) => prev.map((o) => (o.id !== order.id ? o : {
      ...o, fgReceipt: { qty, uom: o.uom, sapQty: o.sapQty, sapUom: o.sapUom, matDoc, postedAt: new Date().toISOString() },
    })));
    addAudit({ action: AUDIT_ACTIONS.FG_RECEIPT_POSTED, module: 'Production Orders', objectId: order.orderNumber, details: `Coded FG receipt ${order.sapQty} ${order.sapUom} · material document ${matDoc} · stock updated.` });
    say(`FG receipt posted — material document ${matDoc}. Coded FG stock updated.`, 'success');
  };

  const setTeco = () => {
    if (!order.fgReceipt || order.teco) { say(order.teco ? 'Order already TECO.' : 'FG receipt required before TECO.', 'warning'); return; }
    update('processOrders', (prev) => prev.map((o) => (o.id !== order.id ? o : {
      ...o, teco: true, costClosingDone: true, status: 'TECO', sapStatus: 'TECO',
    })));
    addAudit({ action: AUDIT_ACTIONS.ORDER_TECO, module: 'Production Orders', objectId: order.orderNumber, details: 'Order technically completed; cost closing cycle executed (allocation → settlement → ML → COPA).' });
    say(`Order ${order.orderNumber} technically completed. Cost closing cycle executed.`, 'success');
  };

  const title = txn === 'order'
    ? `Display Process Order ${order.orderNumber}: Header — General Data`
    : `Enter Time Ticket for Process Order ${order.orderNumber}`;

  return (
    <div>
      <PageHeader
        title="Production / Process Order Flow"
        subtitle="COR-style process order management and time-ticket confirmation. SAP executes on coded records; authorized roles see the real mirror."
      />
      <SapTransaction
        title={title}
        transaction={txn === 'order' ? 'FSCOR3' : 'FSCOR6N'}
        message={message}
        toolbar={<>
          <div className="inline-flex overflow-hidden rounded-[3px] border border-[#B6C9D9]">
            {[{ k: 'order', l: 'Process Order' }, { k: 'confirm', l: 'Confirmation' }].map((t, i) => (
              <button key={t.k} type="button" onClick={() => setTxn(t.k)}
                className={`h-7 px-2.5 text-[11.5px] font-semibold ${txn === t.k ? 'bg-shell text-white' : 'bg-gradient-to-b from-white to-[#E9F0F6] text-body'} ${i ? 'border-l border-[#B6C9D9]' : ''}`}>
                {t.l}
              </button>
            ))}
          </div>
          <SapSep />
          <SapDocSelect
            label="Order" value={selectedId}
            onChange={(v) => { setSelectedId(v); }}
            options={state.processOrders.map((o) => ({ value: o.id, label: `${o.orderNumber} (${o.status})` }))} width="w-64"
          />
          <SapSep />
          {txn === 'confirm'
            ? <SapBtn icon={Save} onClick={postConfirmation}>Save</SapBtn>
            : <>
              {!released && <SapBtn icon={Flag} onClick={() => nav('/release-gate', { state: { focusId: order.id } })}>Release Gate</SapBtn>}
              <SapBtn icon={PackageCheck} onClick={postFgReceipt} disabled={!order.confirmations.length || !!order.fgReceipt}>Post FG Receipt</SapBtn>
              <SapBtn icon={ClipboardCheck} onClick={setTeco} disabled={!order.fgReceipt || order.teco}>TECO</SapBtn>
            </>}
          <SapBtn icon={ArrowLeft} onClick={() => window.history.back()}>Back</SapBtn>
        </>}
      >
        {/* Object header (both txns) */}
        <SapGroup>
          <SapField label="Process Order" value={order.orderNumber} />
          <SapField label="Type" value="YQ02" width="w-20" />
          <SapField label="Material" value={`${ing ? fg?.realCode : fg?.sapCode}  ${ing ? fg?.realName : fg?.sapDescription}`} mono={!ing} width="w-96" />
          <SapField label="Plant" value={order.plant} width="w-24" />
          <SapSpan><SapStatusLine statuses={sysStatus} /></SapSpan>
        </SapGroup>

        {txn === 'order' && (
          <>
            <SapTabs tabs={ORDER_TABS} active={tab} onChange={setTab} />

            {tab === 'header' && (
              <>
                <SapGroup title="Quantities">
                  <SapField label="Total Qty" value={qtyOk ? `${order.qty}` : `${order.sapQty}`} uom={qtyOk ? order.uom : order.sapUom} width="w-28" />
                  <SapField label="SAP Qty (coded)" value={`${order.sapQty} ${order.sapUom}`} width="w-28" />
                  <SapField label="Delivered" value={order.fgReceipt ? (qtyOk ? `${order.fgReceipt.qty}` : `${order.fgReceipt.sapQty}`) : '0'} width="w-28" />
                  <SapField label="Scrap" value="0" uom="%" width="w-20" />
                </SapGroup>
                <SapGroup title="Dates / Times">
                  <SapField label="Basic Start" value={order.startDate} width="w-32" />
                  <SapField label="Basic Finish" value={order.endDate} width="w-32" />
                  <SapField label="Planned Order" value={order.plannedOrderNumber} />
                  <SapField label="Release Status" value={order.sapStatus} mono={false} />
                </SapGroup>
              </>
            )}

            {tab === 'operations' && (
              <SapGrid
                columns={[
                  { key: 'opNo', label: 'Operation', width: 70, mono: true },
                  { key: 'phase', label: 'Phase', width: 55, mono: true },
                  { key: 'resource', label: 'Resource', width: 90, mono: true },
                  { key: 'control', label: 'Ctrl Key', width: 70, mono: true },
                  { key: 'desc', label: 'Short Text', className: ing ? 'font-medium' : 'font-mono text-mut' },
                  { key: 'status', label: 'System Status', width: 110, mono: true },
                  { key: 'time', label: 'Duration', width: 70, align: 'right', mono: true },
                ]}
                rows={(recipe?.operations || []).map((op, i) => ({
                  id: op.opNo, opNo: op.opNo, phase: String(i + 1).padStart(2, '0'),
                  resource: op.workCenter, control: 'PI01',
                  desc: ing ? op.realDescription : op.genericText,
                  status: released ? 'REL' : 'CRTD', time: `${op.timeMin} MIN`,
                }))}
                minRows={5}
                footer={ing ? 'Real operation texts — authorized session.' : 'Generic operation text only for this role.'}
              />
            )}

            {tab === 'components' && (
              <SapGrid
                columns={[
                  { key: 'itemNo', label: 'Item', width: 55, mono: true },
                  { key: 'component', label: 'Component', width: 110, mono: true, className: 'text-sapblue-dark font-semibold' },
                  { key: 'description', label: 'Description', width: 220, className: ing ? 'font-medium' : 'font-mono text-mut' },
                  { key: 'reqQty', label: 'Requirement Qty', width: 110, align: 'right', mono: true },
                  { key: 'wdQty', label: 'Withdrawn Qty', width: 110, align: 'right', mono: true },
                  { key: 'uom', label: 'UoM', width: 50 },
                  { key: 'batch', label: 'Batch', width: 80, mono: true },
                  { key: 'movement', label: 'Movement Type', width: 120 },
                ]}
                rows={consumption}
                minRows={6}
                footer={ing
                  ? 'Portal real mirror — real component names and consumption figures.'
                  : 'Coded components and factorized quantities only — real values withheld for this role.'}
              />
            )}

            {tab === 'movements' && (
              <SapGrid
                columns={[
                  { key: 'doc', label: 'Material Document', width: 130, mono: true, className: 'text-sapblue-dark font-semibold' },
                  { key: 'type', label: 'Movement', width: 190 },
                  { key: 'qty', label: 'Quantity', width: 130, align: 'right', mono: true },
                  { key: 'status', label: 'Status', width: 80 },
                  { key: 'at', label: 'Posted At', width: 160, mono: true },
                ]}
                rows={[
                  ...order.confirmations.map((c) => ({
                    id: c.giMatDoc, doc: c.giMatDoc, type: '261 Goods Issue for Order',
                    qty: qtyOk ? `${c.actualQty} ${c.uom} (real)` : 'coded backflush',
                    status: c.goodsIssue, at: new Date(c.postedAt).toLocaleString(),
                  })),
                  ...(order.fgReceipt ? [{
                    id: order.fgReceipt.matDoc, doc: order.fgReceipt.matDoc, type: '101 FG Receipt for Order',
                    qty: qtyOk ? `${order.fgReceipt.qty} ${order.fgReceipt.uom} (real)` : `${order.fgReceipt.sapQty} ${order.fgReceipt.sapUom}`,
                    status: 'Posted', at: new Date(order.fgReceipt.postedAt).toLocaleString(),
                  }] : []),
                ]}
                minRows={4}
                footer="Goods movements posted against this order (mock SAP documents)."
              />
            )}

            {tab === 'costs' && (
              <SapGroup title="Order Costs">
                <SapField label="Plan Cost (SAP)" value={`${order.sapQty}.00`} uom="USD (placeholder)" width="w-28" />
                <SapField label="Actual Cost (SAP)" value={order.confirmations.length ? `${order.sapQty}.00` : '0.00'} uom="USD (placeholder)" width="w-28" />
                <SapField label="Real Cost (portal)" value={costOk ? `${((state.costEstimates.find((c) => c.materialId === order.fgMaterialId)?.realUnitCost || 0) * order.qty).toFixed(2)}` : MASK} uom={costOk ? 'USD' : ''} width="w-32" />
                <SapField label="Settlement" value={order.teco ? 'Settled' : 'Open'} mono={false} />
                <SapSpan>
                  <div className="text-[11.5px] text-mut">
                    SAP costing runs end-to-end on placeholder values; true costing lives in the portal Cost Estimate Cycle.
                  </div>
                </SapSpan>
              </SapGroup>
            )}

            {tab === 'gate' && (
              <SapGroup title="Restricted Order Gate">
                <SapField label="Gate Status" value={order.gateStatus} mono={false} />
                <SapField label="SAP Mock Status" value={order.sapStatus} mono={false} />
                <SapField label="R&D Lane" value={order.gate.rnd.approved ? `Approved — ${order.gate.rnd.by}` : 'Open'} mono={false} width="w-72" />
                <SapField label="QA Lane" value={order.gate.qa.approved ? `Approved — ${order.gate.qa.by}` : 'Open'} mono={false} width="w-72" />
                <SapField label="Finance Lane" value={order.gate.finance.approved ? `Approved — ${order.gate.finance.by}` : 'Open'} mono={false} width="w-72" />
                <SapSpan>
                  <div className="flex items-center gap-3">
                    <SapBtn icon={ShieldCheck} onClick={() => nav('/release-gate', { state: { focusId: order.id } })}>Open Restricted Order Gate</SapBtn>
                    {!released && <span className="text-[11.5px] font-medium text-err">Order blocked — three-way approval and leakage validation required before release.</span>}
                  </div>
                </SapSpan>
              </SapGroup>
            )}
          </>
        )}

        {/* ============ CONFIRMATION (COR6N) ============ */}
        {txn === 'confirm' && (
          <>
            <SapGroup title="Confirmation">
              <SapField label="Confirmation" value={order.confirmations.length ? '1 (final)' : '(internal assignment)'} />
              <SapField label="Phase" value="0010 – all" width="w-28" />
              <SapField label="Posting Date" value={new Date().toISOString().slice(0, 10)} width="w-32" />
              <SapField label="Confirm. Type" value="1  Automatic final confirmation" mono={false} width="w-72" />
            </SapGroup>

            <SapGroup title="Quantities">
              {order.confirmations.length ? (
                <>
                  <SapField label="Yield (confirmed)" value={qtyOk ? `${order.confirmations[0].actualQty} ${order.uom}` : MASK_QTY} width="w-32" />
                  <SapField label="Actual Time" value={`${order.confirmations[0].actualTimeMin} MIN`} width="w-28" />
                  <SapField label="Goods Issue" value={order.confirmations[0].giMatDoc} />
                  <SapField label="Remarks" value={ing ? order.confirmations[0].remarks : MASK} mono={false} width="w-80" />
                </>
              ) : (
                <>
                  <SapField label="Yield" required value={conf.yield} readOnly={!canPostGoodsMovement(role)} type="number" onChange={(v) => setConf({ ...conf, yield: v })} uom={order.uom} width="w-32" placeholder={String(order.qty)} />
                  <SapField label="Scrap" value={conf.scrap} readOnly={!canPostGoodsMovement(role)} type="number" onChange={(v) => setConf({ ...conf, scrap: v })} uom={order.uom} width="w-28" />
                  <SapField label="Actual Time" value={conf.timeMin} readOnly={!canPostGoodsMovement(role)} type="number" onChange={(v) => setConf({ ...conf, timeMin: v })} uom="MIN" width="w-28" />
                  <SapField label="Remarks" value={conf.remarks} readOnly={!canPostGoodsMovement(role)} onChange={(v) => setConf({ ...conf, remarks: v })} mono={false} width="w-80" />
                </>
              )}
            </SapGroup>

            <SapGroup title="Goods Movements (backflush preview)">
              <SapSpan>
                <SapGrid
                  columns={[
                    { key: 'component', label: 'Component', width: 110, mono: true, className: 'text-sapblue-dark font-semibold' },
                    { key: 'description', label: 'Description', width: 220, className: ing ? 'font-medium' : 'font-mono text-mut' },
                    { key: 'reqQty', label: 'Backflush Qty', width: 120, align: 'right', mono: true },
                    { key: 'movement', label: 'Movement', width: 130 },
                  ]}
                  rows={consumption}
                  minRows={4}
                  footer={ing ? 'Real consumption mirror — authorized session.' : 'Coded backflush — dummy consumption only for this role.'}
                />
              </SapSpan>
            </SapGroup>

            {!released && (
              <div className="rounded-[2px] border border-err-line bg-err-bg px-2.5 py-1.5 text-[12px] font-medium text-err">
                Order not released — approval gate pending. Saving a confirmation will be blocked.
              </div>
            )}
          </>
        )}
      </SapTransaction>
    </div>
  );
}
