import { useState } from 'react';
import { Save, ClipboardCheck, ArrowLeft, PackagePlus, Receipt } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SapTransaction, { SapBtn, SapSep, SapDocSelect, useSapMessage } from '../components/sapgui/SapShell.jsx';
import { SapGroup, SapField, SapTabs, SapSpan } from '../components/sapgui/SapForm.jsx';
import SapGrid from '../components/sapgui/SapGrid.jsx';
import { canViewRealQuantity, canViewRealCost, canApproveRecipe, canPostGoodsMovement, canViewRealIngredient, canApproveCosting } from '../utils/security.js';
import { MASK_QTY } from '../utils/masking.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

const MIGO_TABS = [
  { key: 'where', label: 'Where' },
  { key: 'qty', label: 'Quantity' },
  { key: 'batch', label: 'Batch' },
  { key: 'account', label: 'Account Assignment' },
];

const DEFAULT_CHARS = [
  { char: 'Moisture content', spec: '≤ 5.0 %', result: '', valuation: '', inspector: '', remarks: '' },
  { char: 'Particle size (mesh 40)', spec: '≥ 98 % pass', result: '', valuation: '', inspector: '', remarks: '' },
  { char: 'CoA verification', spec: 'Matches batch', result: '', valuation: '', inspector: '', remarks: '' },
];

export default function GrnQuality() {
  const { state, update, role, addAudit, materialsById, suppliersById, showToast } = useApp();
  const [txn, setTxn] = useState('migo');
  const [migoTab, setMigoTab] = useState('where');
  const [openPoId, setOpenPoId] = useState('');
  const [grnId, setGrnId] = useState(state.grns[0]?.id);
  const [lotId, setLotId] = useState(state.inspections[0]?.id);
  const [decision, setDecision] = useState('Accepted');
  const [chars, setChars] = useState(DEFAULT_CHARS);
  const [invPoId, setInvPoId] = useState('');
  const [message, say] = useSapMessage();

  const qtyOk = canViewRealQuantity(role);
  const ing = canViewRealIngredient(role);
  const costOk = canViewRealCost(role);

  const openPos = state.purchaseOrders.filter((po) => !state.grns.some((g) => g.poNumber === po.poNumber));
  const grn = state.grns.find((g) => g.id === grnId) || state.grns[0];
  const lot = state.inspections.find((i) => i.id === lotId) || state.inspections[0];
  const invoiceReadyPos = state.purchaseOrders.filter((po) => po.invoiceStatus === 'Pending'
    && state.grns.some((g) => g.poNumber === po.poNumber && g.stockStatus === 'Unrestricted'));

  const matName = (id) => { const m = materialsById[id] || {}; return ing ? m.realName : m.sapDescription; };
  const matCode = (id) => { const m = materialsById[id] || {}; return ing ? m.realCode : m.sapCode; };

  const postGrn = () => {
    const po = state.purchaseOrders.find((p) => p.id === openPoId);
    if (!po) { say('Select an open purchase order first.', 'error'); return; }
    const grnNumber = `GRN-60012345${90 + state.grns.length}`;
    const matDoc = `50000013${30 + state.grns.length}`;
    const newLot = `IL-1000${10 + state.inspections.length}`;
    const gid = `GRN-${Date.now()}`;
    update('grns', (prev) => [...prev, {
      id: gid, grnNumber, poNumber: po.poNumber, materialId: po.materialId,
      qty: po.qty, uom: po.uom, sapQty: po.sapQty, sapUom: po.sapUom, matDoc,
      movementLabel: 'Goods Receipt for Purchase Order', stockStatus: 'Quality Inspection',
      inspectionLot: newLot, date: new Date().toISOString().slice(0, 10), plant: po.plant,
    }]);
    update('inspections', (prev) => [...prev, {
      id: `IL-${Date.now()}`, lotNumber: newLot, grnNumber, materialId: po.materialId,
      result: 'Pending', decision: null, decidedBy: null, comments: '',
      attachments: [`CoA_Batch_${Math.floor(8000 + Math.random() * 999)}.pdf`],
      date: new Date().toISOString().slice(0, 10), stockMove: null,
    }]);
    update('purchaseOrders', (prev) => prev.map((p) => (p.id === po.id ? { ...p, sapStatus: 'GR Posted', invoiceStatus: 'Pending' } : p)));
    addAudit({ action: AUDIT_ACTIONS.GRN_POSTED, module: 'GRN & Quality', objectId: grnNumber, details: `Coded receipt ${po.sapQty} ${po.sapUom} · material document ${matDoc} · stock to Quality Inspection.` });
    setGrnId(gid);
    setOpenPoId('');
    say(`Material document ${matDoc} posted. Stock moved to Quality Inspection (lot ${newLot}).`, 'success');
    showToast(`${grnNumber} posted.`);
  };

  const saveUd = () => {
    if (!canApproveRecipe(role)) { say(`You are not authorized to record usage decisions (role ${role}).`, 'error'); return; }
    if (!lot || lot.decision) { say('Selected lot already has a usage decision.', 'warning'); return; }
    const accepted = decision === 'Accepted';
    const stockMove = accepted
      ? 'Quality Inspection → Unrestricted'
      : decision === 'Blocked'
        ? 'Quality Inspection → Blocked Stock'
        : 'Quality Inspection → Blocked / Return Investigation';
    update('inspections', (prev) => prev.map((i) => (i.id === lot.id ? {
      ...i, result: accepted ? 'Passed' : 'Failed', decision,
      decidedBy: 'QA (via workflow)',
      comments: chars.filter((c) => c.result).map((c) => `${c.char}: ${c.result}`).join('; ') || (accepted ? 'Within specification.' : 'Out of specification.'),
      stockMove,
    } : i)));
    update('grns', (prev) => prev.map((g) => (g.grnNumber === lot.grnNumber
      ? { ...g, stockStatus: accepted ? 'Unrestricted' : 'Blocked' } : g)));
    addAudit({
      action: AUDIT_ACTIONS.QA_DECISION, module: 'GRN & Quality', objectId: lot.lotNumber,
      result: accepted ? 'Success' : 'Warning',
      details: `Usage decision: ${decision} → ${stockMove}.`,
    });
    say(`Usage decision ${decision} recorded for inspection lot ${lot.lotNumber}. ${stockMove}.`, accepted ? 'success' : 'warning');
  };

  const postInvoice = () => {
    if (!canApproveCosting(role)) { say(`You are not authorized to post supplier invoices (role ${role}).`, 'error'); return; }
    const po = state.purchaseOrders.find((p) => p.id === invPoId);
    if (!po) { say('Select an invoice-ready purchase order first.', 'error'); return; }
    const invNumber = `INV-51056003${30 + state.invoices.length}`;
    const fiDoc = `FI-51000044${20 + state.invoices.length}`;
    update('invoices', (prev) => [...prev, {
      id: `INV-${Date.now()}`, invNumber, poNumber: po.poNumber, supplierId: po.supplierId,
      materialId: po.materialId, amount: po.amount, currency: 'USD', status: 'Posted',
      fiDoc, payable: 'Created', date: new Date().toISOString().slice(0, 10),
    }]);
    update('purchaseOrders', (prev) => prev.map((p) => (p.id === po.id ? { ...p, invoiceStatus: 'Posted' } : p)));
    addAudit({ action: AUDIT_ACTIONS.INVOICE_POSTED, module: 'GRN & Quality', objectId: invNumber, sensitive: true, details: `Supplier invoice against ${po.poNumber} · FI document ${fiDoc} · payable created.` });
    setInvPoId('');
    say(`Invoice ${invNumber} posted — FI confirmation ${fiDoc}, payable created.`, 'success');
  };

  const title = txn === 'migo'
    ? 'Goods Receipt Purchase Order'
    : txn === 'qa'
      ? `Record Usage Decision: Inspection Lot ${lot?.lotNumber || ''}`
      : 'Enter Incoming Invoice';

  return (
    <div>
      <PageHeader
        title="GRN & Quality Inspection"
        subtitle="MIGO-style goods receipt, QA32-style usage decisions and supplier invoicing — all executed on coded materials in SAP, real resolution in the portal."
      />
      <SapTransaction
        title={title}
        transaction={txn === 'migo' ? 'FSMIGO' : txn === 'qa' ? 'FSQA32' : 'FSMIRO'}
        message={message}
        toolbar={<>
          <div className="inline-flex overflow-hidden rounded-[3px] border border-[#B6C9D9]">
            {[{ k: 'migo', l: 'Goods Receipt' }, { k: 'qa', l: 'Quality Inspection' }, { k: 'inv', l: 'Supplier Invoice' }].map((t, i) => (
              <button key={t.k} type="button" onClick={() => setTxn(t.k)}
                className={`h-7 px-2.5 text-[11.5px] font-semibold ${txn === t.k ? 'bg-shell text-white' : 'bg-gradient-to-b from-white to-[#E9F0F6] text-body'} ${i ? 'border-l border-[#B6C9D9]' : ''}`}>
                {t.l}
              </button>
            ))}
          </div>
          <SapSep />
          {txn === 'migo' && canPostGoodsMovement(role) && (
            <>
              <SapDocSelect label="Open PO" value={openPoId} onChange={setOpenPoId}
                options={[{ value: '', label: '— select purchase order —' }, ...openPos.map((p) => ({ value: p.id, label: `${p.poNumber} · ${matCode(p.materialId)}` }))]} width="w-72" />
              <SapBtn icon={PackagePlus} onClick={postGrn} disabled={!openPoId}>Post</SapBtn>
            </>
          )}
          {txn === 'qa' && (
            <>
              <SapDocSelect label="Lot" value={lotId} onChange={setLotId}
                options={state.inspections.map((i) => ({ value: i.id, label: `${i.lotNumber} (${i.decision || 'Open'})` }))} width="w-56" />
              <SapBtn icon={Save} onClick={saveUd}>Save UD</SapBtn>
            </>
          )}
          {txn === 'inv' && canApproveCosting(role) && (
            <>
              <SapDocSelect label="PO" value={invPoId} onChange={setInvPoId}
                options={[{ value: '', label: '— invoice-ready POs —' }, ...invoiceReadyPos.map((p) => ({ value: p.id, label: p.poNumber }))]} width="w-64" />
              <SapBtn icon={Receipt} onClick={postInvoice} disabled={!invPoId}>Post</SapBtn>
            </>
          )}
          <SapBtn icon={ClipboardCheck} onClick={() => say('Document checked — no errors found.', 'success')}>Check</SapBtn>
          <SapBtn icon={ArrowLeft} onClick={() => window.history.back()}>Back</SapBtn>
        </>}
      >
        {/* ============ MIGO ============ */}
        {txn === 'migo' && (
          <>
            <SapGroup>
              <SapField label="Action / Reference" value="A01 Goods Receipt  ·  R01 Purchase Order" mono={false} width="w-72" />
              <SapField label="Movement Type" value="101  GR goods receipt" />
              <SapField label="Document Date" value={new Date().toISOString().slice(0, 10)} width="w-32" />
              <SapField label="Posting Date" value={new Date().toISOString().slice(0, 10)} width="w-32" />
            </SapGroup>

            <SapGrid
              columns={[
                { key: 'line', label: 'Line', width: 45, mono: true },
                { key: 'grnNumber', label: 'GRN Reference', width: 130, mono: true, className: 'text-sapblue-dark font-semibold' },
                { key: 'mat', label: 'Mat. Short Text', width: 200, className: ing ? 'font-medium' : 'font-mono text-mut' },
                { key: 'qty', label: 'Qty in UnE', width: 90, align: 'right', mono: true },
                { key: 'uom', label: 'EUn', width: 50 },
                { key: 'plant', label: 'Plant', width: 60, mono: true },
                { key: 'sloc', label: 'SLoc', width: 55, mono: true },
                { key: 'batch', label: 'Batch', width: 90, mono: true },
                { key: 'stock', label: 'Stock Type', width: 130 },
                { key: 'doc', label: 'Material Doc.', width: 100, mono: true },
              ]}
              rows={state.grns.map((g, i) => ({
                id: g.id, line: i + 1, grnNumber: g.grnNumber, mat: matName(g.materialId),
                qty: qtyOk ? g.qty : g.sapQty, uom: qtyOk ? g.uom : g.sapUom, plant: g.plant,
                sloc: '0001', batch: `B${g.matDoc.slice(-4)}`, stock: g.stockStatus, doc: g.matDoc,
              }))}
              selectedIndex={state.grns.findIndex((g) => g.id === grnId)}
              onSelect={(i) => setGrnId(state.grns[i].id)}
              minRows={5}
              footer={qtyOk ? 'Real receipt quantities — authorized session.' : 'Coded receipt quantities only for this role.'}
            />

            {grn && (
              <>
                <SapTabs tabs={MIGO_TABS} active={migoTab} onChange={setMigoTab} />
                {migoTab === 'where' && (
                  <SapGroup title="Where">
                    <SapField label="Movement Type" value={`101  ${grn.movementLabel}`} mono={false} width="w-80" />
                    <SapField label="Plant" value={grn.plant} width="w-24" />
                    <SapField label="Storage Location" value="0001  Raw Materials" mono={false} />
                    <SapField label="Stock Type" value={grn.stockStatus} mono={false} />
                  </SapGroup>
                )}
                {migoTab === 'qty' && (
                  <SapGroup title="Quantity">
                    <SapField label="Qty in Unit of Entry" value={qtyOk ? `${grn.qty} ${grn.uom}` : MASK_QTY} width="w-32" />
                    <SapField label="Qty in SAP (coded)" value={`${grn.sapQty} ${grn.sapUom}`} width="w-32" />
                    <SapField label="Delivery Note Qty" value={qtyOk ? `${grn.qty} ${grn.uom}` : MASK_QTY} width="w-32" />
                  </SapGroup>
                )}
                {migoTab === 'batch' && (
                  <SapGroup title="Batch">
                    <SapField label="Batch" value={`B${grn.matDoc.slice(-4)}`} width="w-32" />
                    <SapField label="Inspection Lot" value={grn.inspectionLot} width="w-32" />
                    <SapField label="Vendor Batch" value={`VB-${grn.matDoc.slice(-5)}`} width="w-32" />
                  </SapGroup>
                )}
                {migoTab === 'account' && (
                  <SapGroup title="Account Assignment">
                    <SapField label="G/L Account" value="400000" width="w-28" />
                    <SapField label="Business Area" value="1000" width="w-28" />
                  </SapGroup>
                )}
              </>
            )}
          </>
        )}

        {/* ============ QA32 ============ */}
        {txn === 'qa' && lot && (
          <>
            <SapGroup>
              <SapField label="Inspection Lot" value={lot.lotNumber} />
              <SapField label="Material" value={`${matCode(lot.materialId)}  ${matName(lot.materialId)}`} mono={!ing} width="w-96" />
              <SapField label="Batch" value={`B${(state.grns.find((g) => g.grnNumber === lot.grnNumber)?.matDoc || '0000').slice(-4)}`} width="w-28" />
              <SapField label="Plant" value={state.grns.find((g) => g.grnNumber === lot.grnNumber)?.plant || '1100'} width="w-24" />
              <SapField label="Origin" value="01  Goods Receipt" />
              <SapField label="Status" value={lot.decision ? `UD ${lot.decision}` : 'REL  CALC'} mono={false} />
              <SapField label="GRN Reference" value={lot.grnNumber} />
              <SapField label="Attachments" value={lot.attachments.join(', ')} mono={false} width="w-80" />
            </SapGroup>

            <SapGrid
              columns={[
                { key: 'char', label: 'Characteristic', width: 190, className: 'font-medium' },
                { key: 'spec', label: 'Specification', width: 130 },
                { key: 'result', label: 'Result', width: 130, editable: !lot.decision && canApproveRecipe(role) },
                { key: 'valuation', label: 'Valuation', width: 110, editable: !lot.decision && canApproveRecipe(role) },
                { key: 'inspector', label: 'Inspector', width: 120, editable: !lot.decision && canApproveRecipe(role) },
                { key: 'remarks', label: 'Remarks', editable: !lot.decision && canApproveRecipe(role) },
              ]}
              rows={lot.decision
                ? DEFAULT_CHARS.map((c, i) => ({ ...c, id: i, result: lot.result === 'Passed' ? 'OK' : 'NOK', valuation: lot.result === 'Passed' ? 'Accepted' : 'Rejected', inspector: lot.decidedBy || '', remarks: i === 0 ? lot.comments : '' }))
                : chars.map((c, i) => ({ ...c, id: i }))}
              onCellChange={(i, key, v) => setChars((prev) => prev.map((c, idx) => (idx === i ? { ...c, [key]: v } : c)))}
              minRows={4}
              footer={canApproveRecipe(role) ? 'Enter results, then choose the usage decision below and Save UD.' : 'Inspection results — read-only for this role.'}
            />

            <SapGroup title="Usage Decision">
              <SapSpan>
                <div className="flex flex-wrap items-center gap-5">
                  {['Accepted', 'Rejected', 'Blocked', 'Return Investigation'].map((d) => (
                    <label key={d} className={`flex items-center gap-1.5 text-[12.5px] ${lot.decision ? 'opacity-60' : 'cursor-pointer'}`}>
                      <input
                        type="radio" name="ud" value={d}
                        disabled={!!lot.decision}
                        checked={(lot.decision || decision) === d}
                        onChange={() => setDecision(d)}
                        className="accent-[#0A6ED1]"
                      />
                      {d}
                    </label>
                  ))}
                  {lot.stockMove && <span className="ml-auto font-mono text-[11.5px] text-mut">{lot.stockMove}</span>}
                </div>
              </SapSpan>
            </SapGroup>
          </>
        )}

        {/* ============ INVOICE ============ */}
        {txn === 'inv' && (
          <>
            <SapGroup>
              <SapField label="Transaction" value="1  Invoice" mono={false} />
              <SapField label="Posting Date" value={new Date().toISOString().slice(0, 10)} width="w-32" />
            </SapGroup>
            <SapGrid
              columns={[
                { key: 'invNumber', label: 'Invoice', width: 130, mono: true, className: 'text-sapblue-dark font-semibold' },
                { key: 'poNumber', label: 'PO Reference', width: 120, mono: true },
                { key: 'supplier', label: 'Supplier', width: 200, className: costOk ? 'font-medium' : 'font-mono text-mut' },
                { key: 'amount', label: 'Amount', width: 100, align: 'right', mono: true },
                { key: 'curr', label: 'Crcy', width: 50 },
                { key: 'fiDoc', label: 'FI Document', width: 120, mono: true },
                { key: 'payable', label: 'Payable', width: 80 },
                { key: 'status', label: 'Status', width: 80 },
                { key: 'date', label: 'Date', width: 90, mono: true },
              ]}
              rows={state.invoices.map((inv) => ({
                id: inv.id, invNumber: inv.invNumber, poNumber: inv.poNumber,
                supplier: costOk ? (suppliersById[inv.supplierId] || {}).realName : (suppliersById[inv.supplierId] || {}).dummyVendorCode,
                amount: costOk ? inv.amount.toFixed(2) : MASK_QTY, curr: 'USD',
                fiDoc: inv.fiDoc, payable: inv.payable, status: inv.status, date: inv.date,
              }))}
              minRows={5}
              footer={costOk ? 'Real invoice values — Finance/Admin authorization.' : 'Invoice amounts are restricted to Finance and Admin roles.'}
            />
          </>
        )}
      </SapTransaction>
    </div>
  );
}
