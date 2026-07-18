import { useEffect, useState } from 'react';
import { Plug, RefreshCw, FileJson, CheckCircle2, AlertTriangle, Database, Cable } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import { INTEGRATION_CHANNELS, INTEGRATION_CARDS } from '../data/mockData';
import { apiClient } from '../utils/apiClient';
import { formatDateTime } from '../utils/formatters';

export default function IntegrationMonitor({ onAddToast }) {
  const [health, setHealth] = useState(null);
  const [info, setInfo] = useState(null);
  const [payload, setPayload] = useState(null);

  useEffect(() => {
    apiClient.health().then(setHealth);
    fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'}/api/sap/info`)
      .then((r) => r.json()).then(setInfo).catch(() => setInfo(null));
  }, []);

  const flavor = (info?.flavor || health?.flavor || 'private').toUpperCase();
  const flavorColor = flavor === 'CLOUD' ? 'blue' : flavor === 'PRIVATE' ? 'emerald' : 'amber';
  const rfcAvailable = info?.rfcAvailable;
  const odataConfigured = info?.odataConfigured;

  const retry = (ch) => onAddToast({ type: 'success', title: 'Retry queued', message: `${ch.name} re-run scheduled.` });

  const viewPayload = async (ch) => {
    let data;
    if (ch.id === 'evt')     data = await apiClient.events.purchaseOrders();
    else if (ch.id === 'pub') data = await apiClient.events.processOrders();
    else if (ch.id === 'extract') data = await apiClient.materialDocuments();
    else if (ch.id === 'var') data = await apiClient.glVariance();
    else data = await apiClient.costing();
    setPayload({ ch, data });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={Plug}
        title="Integration Monitor"
        subtitle="5 channels between Formula Shield and SAP S/4HANA"
        badge={<Badge color={flavorColor}>SAP Flavor: {flavor}</Badge>}
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <AdapterBadge title="Backend" detail={health?.ok ? `Mode: ${health.mode}` : 'Offline'} status={health?.ok ? 'Healthy' : 'Degraded'} icon={Plug} />
        <AdapterBadge title="OData / Released APIs" detail={odataConfigured ? 'Configured' : 'Not configured (.env.local)'} status={odataConfigured ? 'Active' : 'Inactive'} icon={Cable} />
        <AdapterBadge title="RFC / BAPI (node-rfc)" detail={info ? `Loaded: ${info.rfcLoaded ? 'yes' : 'no'} · Configured: ${info.rfcConfigured ? 'yes' : 'no'}` : '—'} status={rfcAvailable ? 'Active' : flavor === 'CLOUD' ? 'N/A (Cloud)' : 'Inactive'} icon={Database} />
        <AdapterBadge title="Mock fallback" detail="Always-on safety net for demo" status="Healthy" icon={CheckCircle2} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {INTEGRATION_CHANNELS.map((ch) => (
          <Card key={ch.id} title={ch.name} subtitle={ch.direction} actions={<StatusPill status={ch.status} />}>
            <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-[11.5px] mb-3">
              <Stat label="Last run" value={ch.lastRun} />
              <Stat label="Records" value={ch.records} />
              <Stat label="Errors" value={ch.errors} tone={ch.errors > 0 ? 'red' : 'emerald'} />
              <Stat label="Latency" value={ch.latency} />
            </div>
            <div className="flex gap-1.5">
              <Button variant="ghost" icon={RefreshCw} size="sm" onClick={() => retry(ch)}>Retry</Button>
              <Button variant="primary" icon={FileJson} size="sm" onClick={() => viewPayload(ch)}>View Payload</Button>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Route → SAP integration mapping" subtitle={`Active flavor: ${flavor} · OData and BAPI handlers wired alongside`}>
        <DataTable
          dense
          columns={[
            { key: 'route', header: 'Formula Shield Route', render: (r) => <code className="text-[11px] text-blue-300">{r.route}</code> },
            { key: 'odata', header: 'OData / Released API', render: (r) => <code className="text-[11px] text-emerald-300">{r.odata}</code> },
            { key: 'bapi', header: 'BAPI / RFC (S/4 Private + ECC)', render: (r) => <code className="text-[11px] text-amber-300">{r.bapi}</code> },
          ]}
          rows={info?.routes || PUBLIC_FALLBACK}
        />
      </Card>

      <Card title="Integration cards" subtitle="Modes & adapters powering each channel">
        <DataTable
          dense
          columns={[
            { key: 'label', header: 'Integration', render: (r) => <span className="text-white font-medium">{r.label}</span> },
            { key: 'mode', header: 'Adapter / Mode' },
            { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
            { key: 'note', header: 'Implementation note', render: (r) => <span className="text-[11.5px] text-slate-400">{publicCloudNote(r.id, flavor)}</span> },
          ]}
          rows={INTEGRATION_CARDS}
        />
      </Card>

      {flavor === 'PRIVATE' && (
        <Card title="S/4HANA Private setup notes" icon={AlertTriangle}>
          <ul className="text-[12px] text-slate-300 space-y-1.5 list-disc pl-5">
            <li>RFC path uses <code className="text-amber-300">node-rfc</code> with the SAP NW RFC SDK installed on the backend host. Missing SDK is handled gracefully — backend falls back to OData, then mock.</li>
            <li>Dedicated SAP service account (e.g. <code>FS_INTEGRATION</code>) with <code>S_RFC</code>, <code>M_MATE_*</code>, <code>M_BANF_*</code>, <code>C_AFKO_*</code>, <code>F_BKPF_*</code> authorizations.</li>
            <li>Production: enable <strong>SNC</strong> (Secure Network Communication) — set <code>SAP_RFC_SNC_MODE=1</code> with partner name + QoP=8.</li>
            <li>Write BAPIs wrapped in <code>BAPI_TRANSACTION_COMMIT / ROLLBACK</code> automatically by <code>callBapiInTransaction()</code>.</li>
            <li>Process Order pending status uses custom user-status <code>Z_PORTAL_PENDING</code>. Release flow: <code>BAPI_PROCORD_RELEASE</code> + a small Z_RFC to clear the user status.</li>
            <li>Cost extracts: standard BAPI for cost estimates is limited — common pattern is a custom Z_RFC built on <code>CKMLCR</code>/<code>KEKO</code> tables, exposed as <code>Z_FS_GET_COST_ESTIMATES</code>.</li>
          </ul>
        </Card>
      )}

      <Modal open={!!payload} onClose={() => setPayload(null)} title={payload ? `Payload · ${payload.ch.name}` : ''} maxWidth="max-w-3xl">
        <pre className="text-[11.5px] text-slate-200 font-mono bg-slate-950/60 rounded-lg p-3 border border-slate-800 max-h-[60vh] overflow-y-auto">{JSON.stringify(payload?.data, null, 2)}</pre>
      </Modal>
    </div>
  );
}

const PUBLIC_FALLBACK = [
  { route: 'GET /api/sap/events/purchase-orders', odata: 'API_PURCHASEORDER_PROCESS_SRV', bapi: 'BAPI_PO_GETITEMS' },
  { route: 'GET /api/sap/events/process-orders',  odata: 'API_PROCESS_ORDER_2_SRV',         bapi: 'BAPI_PROCORD_GET_LIST' },
  { route: 'GET /api/sap/material-documents',     odata: 'API_MATERIAL_DOCUMENT_SRV',       bapi: 'BAPI_GOODSMVT_GETITEMS' },
  { route: 'GET /api/sap/costing',                 odata: 'API_MATERIAL_VALUATION_SRV',      bapi: 'Z_FS_GET_COST_ESTIMATES (custom Z)' },
  { route: 'GET /api/sap/gl-variance',             odata: 'API_GLACCOUNTLINEITEM',            bapi: 'BAPI_GL_GETGLACCBALANCE' },
  { route: 'POST /api/sap/publish/materials',      odata: 'API_PRODUCT_SRV',                  bapi: 'BAPI_MATERIAL_SAVEDATA' },
  { route: 'POST /api/sap/publish/bom',            odata: 'API_BILL_OF_MATERIAL_SRV',         bapi: 'BAPI_MATERIAL_BOM_GROUP_CREATE' },
  { route: 'POST /api/sap/publish/placeholder-price', odata: 'API_MATERIAL_VALUATION_SRV',   bapi: 'BAPI_COSTESTIMATE_CREATEMULTI' },
  { route: 'POST /api/sap/clear-order-gate',       odata: 'API_PROCESS_ORDER_2_SRV',          bapi: 'BAPI_PROCORD_RELEASE' },
];

function AdapterBadge({ title, detail, status, icon: Icon }) {
  const tone = status === 'Healthy' || status === 'Active' ? 'emerald' : status === 'N/A (Cloud)' ? 'slate' : 'amber';
  const colors = { emerald: 'border-emerald-500/30 bg-emerald-500/5', slate: 'border-slate-700/40 bg-slate-800/30', amber: 'border-amber-500/30 bg-amber-500/5' };
  return (
    <div className={`rounded-xl border ${colors[tone]} px-3 py-3`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <Icon className="w-3.5 h-3.5 text-slate-300" />
        <p className="text-[12px] font-semibold text-white">{title}</p>
      </div>
      <p className="text-[11px] text-slate-300">{detail}</p>
      <Badge color={tone === 'emerald' ? 'emerald' : tone === 'slate' ? 'slate' : 'amber'} className="mt-1.5">{status}</Badge>
    </div>
  );
}

function Stat({ label, value, tone }) {
  const color = tone === 'red' ? 'text-red-300' : tone === 'emerald' ? 'text-emerald-300' : 'text-slate-200';
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{label}</p>
      <p className={`text-[12px] font-mono ${color}`}>{value}</p>
    </div>
  );
}

function publicCloudNote(id, flavor) {
  const isPrivate = flavor === 'PRIVATE';
  switch (id) {
    case 's4':    return isPrivate ? 'Direct RFC + SAP Gateway OData' : 'Communication Arrangement + Comm User';
    case 'mat':   return isPrivate ? 'BAPI_MATERIAL_SAVEDATA (RFC) or API_PRODUCT_SRV' : 'Released API: API_PRODUCT_SRV';
    case 'bom':   return isPrivate ? 'BAPI_MATERIAL_BOM_GROUP_CREATE (RFC)' : 'Released API: BillOfMaterial';
    case 'po':    return isPrivate ? 'CL_BUS2012_PROXY events / BAPI_PO_GETITEMS' : 'SAP Business Event: PurchaseOrder.Released';
    case 'pord':  return isPrivate ? 'BAPI_PROCORD_GET_LIST + status webhook' : 'SAP Business Event: ProcessOrder.Created';
    case 'matdoc':return isPrivate ? 'BAPI_GOODSMVT_GETITEMS or CDS via Gateway' : 'CDS view ZI_MAT_DOC via OData';
    case 'cost':  return isPrivate ? 'Z_FS_GET_COST_ESTIMATES (custom RFC) on CKMLCR/KEKO' : 'A_MaterialValuation';
    case 'gl':    return isPrivate ? 'BAPI_GL_GETGLACCBALANCE (restricted GLs)' : 'A_GLAccountLineItem';
    case 'sup':   return 'Outbound EDI / encrypted email via Integration Suite';
    default: return '';
  }
}
