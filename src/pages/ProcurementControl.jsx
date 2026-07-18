import { useEffect, useMemo, useRef, useState } from 'react';
import { Save, ClipboardCheck, ArrowLeft, ArrowRightLeft, Eye } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SapTransaction, { SapBtn, SapSep, SapModeToggle, SapDocSelect, useSapMessage } from '../components/sapgui/SapShell.jsx';
import { SapGroup, SapField, SapTabs, SapSpan } from '../components/sapgui/SapForm.jsx';
import SapGrid from '../components/sapgui/SapGrid.jsx';
import { sanitizeProcurementForRole, canViewRealSupplier, canEditMasterData, canViewRealCost, canViewRealIngredient, canViewFactorization } from '../utils/security.js';
import { MASK } from '../utils/masking.js';
import { computeSapQty } from '../utils/factorizationEngine.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

const PR_TABS = [
  { key: 'source', label: 'Source of Supply' },
  { key: 'account', label: 'Account Assignment' },
  { key: 'texts', label: 'Texts' },
  { key: 'address', label: 'Delivery Address' },
  { key: 'token', label: 'Token Mapping' },
];
const PO_TABS = [
  { key: 'header', label: 'Header Data' },
  { key: 'delivery', label: 'Delivery/Invoice' },
  { key: 'conditions', label: 'Conditions' },
  { key: 'texts', label: 'Texts' },
  { key: 'partners', label: 'Partners' },
];

const plusDays = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };

export default function ProcurementControl() {
  const { state, update, role, addAudit, materialsById, suppliersById, showToast } = useApp();
  const [txn, setTxn] = useState('pr');
  const [mode, setMode] = useState('display');
  const [prId, setPrId] = useState(state.purchaseRequisitions[0]?.id);
  const [poId, setPoId] = useState(state.purchaseOrders[0]?.id);
  const [tab, setTab] = useState('source');
  const [poTab, setPoTab] = useState('header');
  const [realView, setRealView] = useState(role !== 'SAP_OPS');
  const [form, setForm] = useState({ materialId: 'M-RM2', qty: '100', supplierId: 'S2' });
  const [message, say] = useSapMessage();
  const supplierLogged = useRef(false);

  const sapForced = role === 'SAP_OPS';
  const showPortal = realView && !sapForced;
  const effRole = showPortal ? role : 'SAP_OPS';
  const ctx = useMemo(() => ({ materialsById, suppliersById }), [materialsById, suppliersById]);

  useEffect(() => {
    if (!showPortal || !canViewRealSupplier(role) || supplierLogged.current) return;
    supplierLogged.current = true;
    addAudit({
      action: AUDIT_ACTIONS.REAL_SUPPLIER_VIEWED, module: 'Procurement Control', sensitive: true,
      details: 'Portal procurement view rendered with real supplier identities.',
    });
  }, [showPortal, role, addAudit]);

  const pr = state.purchaseRequisitions.find((p) => p.id === prId) || state.purchaseRequisitions[0];
  const po = state.purchaseOrders.find((p) => p.id === poId) || state.purchaseOrders[0];
  const prView = pr ? sanitizeProcurementForRole(pr, effRole, ctx) : null;
  const poView = po ? sanitizeProcurementForRole(po, effRole, ctx) : null;
  const costOk = showPortal && canViewRealCost(role);
  const fct = showPortal && canViewFactorization(role);
  const isCreate = mode === 'create';

  const onMode = (next) => {
    if ((next === 'change' || next === 'create') && !canEditMasterData(role)) {
      say(`You are not authorized for ${next} mode (role ${role}).`, 'error');
      return;
    }
    if (next !== 'display' && txn === 'po') {
      say('Purchase orders are created via PR conversion in this demo — select a PR and choose Convert to PO.', 'warning');
      return;
    }
    setMode(next);
    say(`${next.charAt(0).toUpperCase() + next.slice(1)} mode active.`, 'info');
  };

  const createPr = () => {
    if (!form.materialId || !Number(form.qty)) { say('Fill in all required entry fields (Material, Quantity).', 'error'); return; }
    const mat = materialsById[form.materialId];
    const { sapFakeQty, sapFakeUom } = computeSapQty({ realQty: Number(form.qty), factorType: 'RATIO', factorValue: Math.max(1, Number(form.qty) / 4) });
    const prNumber = `PR-10000${45140 + state.purchaseRequisitions.length}`;
    const id = `PR-${Date.now()}`;
    update('purchaseRequisitions', (prev) => [...prev, {
      id, prNumber, materialId: form.materialId, supplierId: form.supplierId,
      qty: Number(form.qty), uom: mat.baseUom, sapQty: sapFakeQty, sapUom: sapFakeUom,
      status: 'Open', date: new Date().toISOString().slice(0, 10), requestedBy: 'Manual — Portal', plant: mat.plant,
    }]);
    addAudit({ action: AUDIT_ACTIONS.PR_CREATED, module: 'Procurement Control', objectId: prNumber, sensitive: true, details: `${mat.realName} · ${form.qty} ${mat.baseUom} real → ${sapFakeQty} ${sapFakeUom} coded.` });
    setPrId(id);
    setMode('display');
    say(`Purchase requisition ${prNumber} created — SAP sees ${sapFakeQty} ${sapFakeUom} of ${mat.sapCode}.`, 'success');
    showToast(`${prNumber} created.`);
  };

  const convertToPo = () => {
    if (!pr || pr.status === 'Converted') { say('Selected PR is already converted.', 'warning'); return; }
    const mat = materialsById[pr.materialId];
    const poNumber = `PO-46000${12920 + state.purchaseOrders.length}`;
    const id = `PO-${Date.now()}`;
    update('purchaseOrders', (prev) => [...prev, {
      id, poNumber, prNumber: pr.prNumber, materialId: pr.materialId,
      supplierId: pr.supplierId, qty: pr.qty, uom: pr.uom, price: mat.price,
      amount: Math.round(pr.qty * mat.price * 100) / 100, currency: 'USD',
      sapQty: pr.sapQty, sapUom: pr.sapUom, sapPrice: 1.0,
      pdfStatus: 'Generated', sentStatus: 'Not Sent', invoiceStatus: 'Not Due',
      sapStatus: 'Open', date: new Date().toISOString().slice(0, 10), plant: pr.plant,
    }]);
    update('purchaseRequisitions', (prev) => prev.map((p) => (p.id === pr.id ? { ...p, status: 'Converted' } : p)));
    addAudit({ action: AUDIT_ACTIONS.PO_CREATED, module: 'Procurement Control', objectId: poNumber, sensitive: true, details: `Converted from ${pr.prNumber}; legal PO PDF generated in portal.` });
    setPoId(id);
    setTxn('po');
    say(`Purchase order ${poNumber} created from ${pr.prNumber}.`, 'success');
    showToast(`${poNumber} created.`);
  };

  const doc = txn === 'pr' ? pr : po;
  const docView = txn === 'pr' ? prView : poView;
  const supplier = doc ? suppliersById[doc.supplierId] : null;
  const mat = doc ? materialsById[doc.materialId] : null;

  const title = txn === 'pr'
    ? isCreate ? 'Create Purchase Requisition' : `${mode === 'change' ? 'Change' : 'Display'} Purchase Req. ${pr?.prNumber || ''}`
    : `Display Purchase Order ${po?.poNumber || ''}`;

  const itemRows = doc ? [{
    id: 1,
    item: '10',
    material: docView.displayMaterialCode,
    text: docView.displayMaterial,
    qty: docView.displayQty,
    uom: docView.displayUom,
    date: txn === 'pr' ? plusDays(7) : doc.date,
    plant: doc.plant,
    sloc: '0001',
    price: txn === 'po' ? (costOk ? Number(doc.price).toFixed(2) : '1.00') : undefined,
    curr: 'USD',
  }] : [];

  return (
    <div>
      <PageHeader
        title="Procurement Control"
        subtitle="SAP-style purchasing transactions. SAP executes the standard PR → PO cycle on coded materials, dummy vendors and placeholder prices."
      />
      <SapTransaction
        title={title}
        transaction={txn === 'pr' ? (isCreate ? 'FSME51N' : 'FSME53N') : 'FSME23N'}
        message={message}
        toolbar={<>
          <div className="inline-flex overflow-hidden rounded-[3px] border border-[#B6C9D9]">
            {[{ k: 'pr', l: 'Purchase Requisition' }, { k: 'po', l: 'Purchase Order' }].map((t, i) => (
              <button key={t.k} type="button" onClick={() => { setTxn(t.k); setMode('display'); }}
                className={`h-7 px-2.5 text-[11.5px] font-semibold ${txn === t.k ? 'bg-shell text-white' : 'bg-gradient-to-b from-white to-[#E9F0F6] text-body'} ${i ? 'border-l border-[#B6C9D9]' : ''}`}>
                {t.l}
              </button>
            ))}
          </div>
          <SapSep />
          <SapModeToggle mode={mode} onMode={onMode} />
          <SapSep />
          {!isCreate && txn === 'pr' && pr && (
            <SapDocSelect label="PR" value={prId} onChange={(v) => { setPrId(v); setMode('display'); }}
              options={state.purchaseRequisitions.map((p) => ({ value: p.id, label: `${p.prNumber} (${p.status})` }))} width="w-56" />
          )}
          {txn === 'po' && po && (
            <SapDocSelect label="PO" value={poId} onChange={(v) => setPoId(v)}
              options={state.purchaseOrders.map((p) => ({ value: p.id, label: `${p.poNumber} (${p.sapStatus})` }))} width="w-56" />
          )}
          <SapSep />
          {isCreate && <SapBtn icon={Save} onClick={createPr}>Save</SapBtn>}
          <SapBtn icon={ClipboardCheck} onClick={() => say('Document checked — no errors found.', 'success')}>Check</SapBtn>
          {txn === 'pr' && !isCreate && canEditMasterData(role) && pr?.status !== 'Converted' && (
            <SapBtn icon={ArrowRightLeft} onClick={convertToPo}>Convert to PO</SapBtn>
          )}
          {!sapForced && (
            <SapBtn icon={Eye} active={!realView} onClick={() => { setRealView((v) => !v); say(realView ? 'SAP dummy view active — coded values only.' : 'Portal real view active.', 'info'); }}>
              {realView ? 'Dummy PO View' : 'Real PO View'}
            </SapBtn>
          )}
          <SapBtn icon={ArrowLeft} onClick={() => window.history.back()}>Back</SapBtn>
        </>}
      >
        {sapForced && (
          <div className="rounded-[2px] border border-info-line bg-info-bg px-2.5 py-1.5 text-[11.5px] text-sapblue-dark">
            SAP Operations session — coded material, dummy vendor and fake quantities only. Real values are removed at the data layer.
          </div>
        )}

        {/* ============ PURCHASE REQUISITION (ME51N/53N) ============ */}
        {txn === 'pr' && (
          <>
            <SapGroup>
              <SapField label="PR Number" value={isCreate ? '(internal assignment)' : pr?.prNumber} />
              <SapField label="Document Type" value="NB  Pur. Requisition Std" />
              {isCreate ? (
                <>
                  <SapField label="Material" required value={form.materialId} readOnly={false}
                    options={state.materials.filter((m) => m.type === 'RM').map((m) => ({ value: m.id, label: `${m.realName} (${m.realCode})` }))}
                    onChange={(v) => setForm({ ...form, materialId: v })} width="w-80" />
                  <SapField label="Quantity" required value={form.qty} readOnly={false} type="number" onChange={(v) => setForm({ ...form, qty: v })} uom={materialsById[form.materialId]?.baseUom} width="w-28" />
                  <SapField label="Supplier (real)" value={form.supplierId} readOnly={false}
                    options={state.suppliers.map((s) => ({ value: s.id, label: `${s.realName} → ${s.dummyVendorCode}` }))}
                    onChange={(v) => setForm({ ...form, supplierId: v })} width="w-80" />
                </>
              ) : (
                <>
                  <SapField label="Plant" value={pr?.plant} width="w-24" />
                  <SapField label="Purchasing Group" value="001" width="w-24" />
                  <SapField label="Requester" value={pr?.requestedBy} mono={false} width="w-64" />
                  <SapField label="Status" value={pr?.status} mono={false} />
                </>
              )}
            </SapGroup>

            {!isCreate && pr && (
              <>
                <SapGrid
                  columns={[
                    { key: 'item', label: 'Item', width: 50, mono: true },
                    { key: 'material', label: 'Material', width: 110, mono: true, className: 'text-sapblue-dark font-semibold' },
                    { key: 'text', label: 'Short Text', width: 220, className: showPortal && canViewRealIngredient(role) ? 'font-medium' : 'font-mono text-mut' },
                    { key: 'qty', label: 'Quantity', width: 80, align: 'right', mono: true },
                    { key: 'uom', label: 'UoM', width: 50 },
                    { key: 'date', label: 'Delivery Date', width: 100, mono: true },
                    { key: 'plant', label: 'Plant', width: 60, mono: true },
                    { key: 'sloc', label: 'Stor. Location', width: 90, mono: true },
                  ]}
                  rows={itemRows}
                  minRows={5}
                  footer={showPortal ? 'Portal view — values per role authorization.' : 'SAP view — same PR number, coded material, fake quantity.'}
                />
                <SapTabs tabs={PR_TABS} active={tab} onChange={setTab} />
                {tab === 'source' && (
                  <SapGroup title="Source of Supply">
                    <SapField label="Fixed Vendor" value={docView.displaySupplier} mono={!canViewRealSupplier(effRole)} width="w-72" />
                    <SapField label="Purchasing Org" value="1000" width="w-24" />
                    <SapField label="Info Record" value="" width="w-32" />
                    <SapField label="Agreement" value="" width="w-32" />
                  </SapGroup>
                )}
                {tab === 'account' && (
                  <SapGroup title="Account Assignment">
                    <SapField label="Acct Assignment Cat." value="  (stock)" mono={false} />
                    <SapField label="G/L Account" value="400000" width="w-28" />
                    <SapField label="Cost Center" value="" width="w-28" />
                  </SapGroup>
                )}
                {tab === 'texts' && (
                  <SapGroup title="Header Note">
                    <SapSpan>
                      <div className="min-h-16 rounded-[2px] border border-[#C9D6E2] bg-[#EEF2F5] p-2 text-[12px] text-mut">
                        Requirement raised via Formula Shield portal ({pr.requestedBy}).
                      </div>
                    </SapSpan>
                  </SapGroup>
                )}
                {tab === 'address' && (
                  <SapGroup title="Delivery Address">
                    <SapField label="Plant" value={`${pr.plant}  Production Plant ${pr.plant}`} mono={false} width="w-72" />
                    <SapField label="Country" value="PK" width="w-16" />
                  </SapGroup>
                )}
                {tab === 'token' && (
                  <SapGroup title="Formula Shield — Token Mapping">
                    <SapField label="Real Material" value={fct ? `${mat?.realCode}  ${mat?.realName}` : MASK} mono={false} width="w-96" />
                    <SapField label="Dummy SAP Material" value={mat?.sapCode} />
                    <SapField label="Real Quantity" value={fct ? `${pr.qty} ${pr.uom}` : MASK} width="w-28" />
                    <SapField label="SAP Fake Quantity" value={`${pr.sapQty} ${pr.sapUom}`} width="w-28" />
                    <SapField label="Real Supplier" value={fct && canViewRealSupplier(role) ? supplier?.realName : MASK} mono={false} width="w-72" />
                    <SapField label="Dummy Vendor" value={supplier?.dummyVendorCode} />
                    {!fct && (
                      <SapSpan>
                        <div className="rounded-[2px] border border-warn-line bg-warn-bg px-2 py-1.5 text-[11.5px] text-amberacc">
                          Restricted mapping hidden for current role.
                        </div>
                      </SapSpan>
                    )}
                  </SapGroup>
                )}
              </>
            )}
          </>
        )}

        {/* ============ PURCHASE ORDER (ME23N) ============ */}
        {txn === 'po' && po && (
          <>
            <SapGroup>
              <SapField label="PO Number" value={po.poNumber} />
              <SapField label="Vendor" value={poView.displaySupplier} mono={!canViewRealSupplier(effRole)} width="w-72" />
              <SapField label="Purchasing Org" value="1000" width="w-24" />
              <SapField label="Purchasing Group" value="001" width="w-24" />
              <SapField label="Company Code" value="1000" width="w-24" />
              <SapField label="Document Date" value={po.date} width="w-32" />
              <SapField label="PR Reference" value={po.prNumber} />
              <SapField label="Status" value={showPortal ? `PDF ${po.pdfStatus} · ${po.sentStatus} · Invoice ${po.invoiceStatus}` : po.sapStatus} mono={false} width="w-80" />
            </SapGroup>

            <SapTabs tabs={PO_TABS} active={poTab} onChange={setPoTab} />
            {poTab === 'header' && (
              <SapGroup title="Organizational Data">
                <SapField label="Purchasing Org" value="1000  Central Purchasing" mono={false} />
                <SapField label="Purchasing Group" value="001  Raw Materials" mono={false} />
                <SapField label="Company Code" value="1000  Formula Shield Demo Co." mono={false} />
              </SapGroup>
            )}
            {poTab === 'delivery' && (
              <SapGroup title="Delivery / Invoice">
                <SapField label="Payment Terms" value={showPortal && canViewRealSupplier(role) ? supplier?.paymentTerms : 'Standard'} mono={false} />
                <SapField label="Currency" value="USD" width="w-20" />
                <SapField label="Invoice Status" value={showPortal ? po.invoiceStatus : '—'} mono={false} />
                <SapField label="GR Message" value="No" mono={false} width="w-16" />
              </SapGroup>
            )}
            {poTab === 'conditions' && (
              <SapGroup title="Pricing Elements">
                <SapField label="Net Price" value={costOk ? `${Number(po.price).toFixed(2)}` : '1.00'} uom={`USD / ${costOk ? po.uom : po.sapUom}`} width="w-28" />
                <SapField label="Net Value" value={costOk ? Number(po.amount).toFixed(2) : `${po.sapQty}.00`} uom="USD" width="w-28" />
                <SapField label="Actual Price Disclosed" value={costOk ? 'Yes — authorized session' : 'No — placeholder only'} mono={false} width="w-64" />
              </SapGroup>
            )}
            {poTab === 'texts' && (
              <SapGroup title="Header Text">
                <SapSpan>
                  <div className="min-h-16 rounded-[2px] border border-[#C9D6E2] bg-[#EEF2F5] p-2 text-[12px] text-mut">
                    {showPortal
                      ? 'Legally binding commercial terms are carried on the portal PO PDF issued to the supplier.'
                      : 'Standard purchase order text.'}
                  </div>
                </SapSpan>
              </SapGroup>
            )}
            {poTab === 'partners' && (
              <SapGroup title="Partners">
                <SapField label="Vendor" value={poView.displaySupplier} mono={!canViewRealSupplier(effRole)} width="w-72" />
                <SapField label="Ordering Address" value={showPortal && canViewRealSupplier(role) ? supplier?.address : 'Vendor master address'} mono={false} width="w-96" />
                <SapField label="Contact" value={showPortal && canViewRealSupplier(role) ? supplier?.contact : '—'} mono={false} width="w-96" />
              </SapGroup>
            )}

            <SapGrid
              columns={[
                { key: 'item', label: 'Itm', width: 45, mono: true },
                { key: 'material', label: 'Material', width: 110, mono: true, className: 'text-sapblue-dark font-semibold' },
                { key: 'text', label: 'Short Text', width: 220, className: showPortal && canViewRealIngredient(role) ? 'font-medium' : 'font-mono text-mut' },
                { key: 'qty', label: 'PO Quantity', width: 90, align: 'right', mono: true },
                { key: 'uom', label: 'OUn', width: 50 },
                { key: 'price', label: 'Net Price', width: 80, align: 'right', mono: true },
                { key: 'curr', label: 'Crcy', width: 50 },
                { key: 'plant', label: 'Plant', width: 60, mono: true },
              ]}
              rows={itemRows}
              minRows={4}
              footer={showPortal
                ? 'Real PO — commercial truth lives in the portal; the supplier receives the portal PDF.'
                : 'Dummy PO — placeholder price 1.00 USD, factorized quantity, dummy vendor.'}
            />
          </>
        )}
      </SapTransaction>
    </div>
  );
}
