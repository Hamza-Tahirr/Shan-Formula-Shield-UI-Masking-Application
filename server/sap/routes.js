import { Router } from 'express';
import { sapClient, isConfigured } from './sapClient.js';
import { callBapi, callBapiInTransaction, isRfcConfigured, rfcStatus } from './sapRfcClient.js';
import {
  normalizePurchaseOrder, normalizeProcessOrder, normalizeMaterialDocument,
  normalizeCostingRow, normalizeGlVarianceRow,
} from './normalize.js';
import { BAPI_MAPPINGS, PUBLIC_DESCRIPTORS } from './bapiMappings.js';
import {
  mockPurchaseOrderEvents, mockProcessOrderEvents, mockMaterialDocuments,
  mockCostingRows, mockGlVariance,
} from '../mock/mockSapResponses.js';

const flavor = () => (process.env.SAP_FLAVOR || 'private').toLowerCase();
const isLive = () => (process.env.SAP_MODE || 'mock') === 'live';
const odataConfigured = () => isConfigured();

// In S/4HANA Private we can use either Released OData APIs (preferred,
// same code as Cloud) OR BAPI/RFC for things without released APIs.
// In Public Cloud only OData is supported.
const tryOData = async (url) => {
  if (!odataConfigured()) throw new Error('OData not configured');
  const { data } = await sapClient.get(url);
  return data?.d?.results || data?.value || data || [];
};

const tryRfc = async (mapping) => {
  if (!isRfcConfigured()) throw new Error('RFC not configured');
  const result = await callBapi(mapping.name, mapping.params || {});
  return mapping.extract ? mapping.extract(result) : result;
};

// Priority resolver: OData -> RFC -> mock. Each layer can opt out.
// `key` is the BAPI_MAPPINGS key for the route.
const resolve = async (key, mock, normalize) => {
  const fallback = () => mock().map(normalize);
  if (!isLive()) return fallback();

  const mapping = BAPI_MAPPINGS[key];
  const prefersRfc = flavor() !== 'cloud' && isRfcConfigured(); // Private/ECC prefer RFC if available

  const layers = prefersRfc
    ? [() => tryRfc(mapping.rfc), () => tryOData(mapping.odata.url).then((r) => r.map(normalize))]
    : [() => tryOData(mapping.odata.url).then((r) => r.map(normalize)), () => tryRfc(mapping.rfc)];

  for (const layer of layers) {
    try { return await layer(); }
    catch (e) { console.warn(`[SAP][${key}] layer failed:`, e.message); }
  }
  console.warn(`[SAP][${key}] all live layers failed, returning mock`);
  return fallback();
};

export const sapRouter = Router();

// ---------------- Health ----------------
sapRouter.get('/health', async (_req, res) => {
  const rfc = await rfcStatus();
  res.json({
    ok: true,
    mode: process.env.SAP_MODE || 'mock',
    flavor: flavor(),
    odata: {
      configured: odataConfigured(),
      baseUrl: process.env.SAP_BASE_URL ? '[configured]' : '[not configured]',
    },
    rfc,
    time: new Date().toISOString(),
  });
});

// Self-documenting endpoint: which integration handles each route
sapRouter.get('/info', async (_req, res) => {
  const rfc = await rfcStatus();
  res.json({
    flavor: flavor(),
    odataConfigured: odataConfigured(),
    rfcAvailable: rfc.available,
    rfcLoaded: rfc.libLoaded,
    rfcConfigured: rfc.configured,
    routes: PUBLIC_DESCRIPTORS,
  });
});

// ---------------- Read endpoints ----------------
sapRouter.get('/events/purchase-orders', async (_req, res) => {
  const rows = await resolve('purchaseOrders', mockPurchaseOrderEvents, normalizePurchaseOrder);
  res.json(rows);
});

sapRouter.get('/events/process-orders', async (_req, res) => {
  const rows = await resolve('processOrders', mockProcessOrderEvents, normalizeProcessOrder);
  res.json(rows);
});

sapRouter.get('/material-documents', async (_req, res) => {
  const rows = await resolve('materialDocuments', mockMaterialDocuments, normalizeMaterialDocument);
  res.json(rows);
});

sapRouter.get('/costing', async (_req, res) => {
  const rows = await resolve('costing', mockCostingRows, normalizeCostingRow);
  res.json(rows);
});

sapRouter.get('/gl-variance', async (_req, res) => {
  const rows = await resolve('glVariance', mockGlVariance, normalizeGlVarianceRow);
  res.json(rows);
});

// ---------------- Write endpoints (transactional in RFC mode) ----------------
sapRouter.post('/publish/materials', async (req, res) => {
  if (!isLive()) return res.json({ ok: true, mock: true, flavor: flavor(), materials: req.body?.materials?.length || 0, message: 'Mock publish accepted' });

  if (flavor() !== 'cloud' && isRfcConfigured()) {
    try {
      const results = [];
      for (const m of req.body?.materials || []) {
        const r = await callBapiInTransaction('BAPI_MATERIAL_SAVEDATA', {
          HEADDATA: { MATERIAL: m.MATNR, MATL_TYPE: m.MTART || 'ROH', BASIC_VIEW: 'X' },
          CLIENTDATA: { BASE_UOM: m.MEINS || 'EA' },
          CLIENTDATAX: { BASE_UOM: 'X' },
          MATERIALDESCRIPTION: [{ LANGU: 'E', MATL_DESC: m.MAKTX }],
        });
        results.push(r);
      }
      return res.json({ ok: true, live: true, flavor: flavor(), via: 'BAPI', count: results.length });
    } catch (e) {
      console.warn('[SAP][publish/materials] BAPI failed, attempting OData:', e.message);
    }
  }
  if (odataConfigured()) {
    try {
      // OData side: bulk create via Released API (each material is one POST)
      const responses = await Promise.allSettled((req.body?.materials || []).map((m) =>
        sapClient.post('/sap/opu/odata/sap/API_PRODUCT_SRV/A_Product', { Product: m.MATNR, ProductType: m.MTART || 'ROH', BaseUnit: m.MEINS || 'EA' }),
      ));
      return res.json({ ok: true, live: true, flavor: flavor(), via: 'OData', count: responses.length });
    } catch (e) {
      console.warn('[SAP][publish/materials] OData failed:', e.message);
    }
  }
  res.json({ ok: true, mock: true, flavor: flavor(), message: 'Live layers unavailable, accepted as mock' });
});

sapRouter.post('/publish/bom', async (req, res) => {
  if (!isLive()) return res.json({ ok: true, mock: true, flavor: flavor(), bomItems: req.body?.bomItems?.length || 0, message: 'Mock BOM publish accepted' });
  if (flavor() !== 'cloud' && isRfcConfigured()) {
    try {
      const r = await callBapiInTransaction('BAPI_MATERIAL_BOM_GROUP_CREATE', {
        BOMGROUP: { BOM_GROUP_IDENTIFICATION: req.body?.bomHeader?.STLNR },
        VARIANTS: [{ MATERIAL: req.body?.bomHeader?.MATNR, PLANT: req.body?.bomHeader?.WERKS, BOM_USAGE: req.body?.bomHeader?.STLAN || '1' }],
        ITEMS: (req.body?.bomItems || []).map((i) => ({ ITEM_NO: i.POSNR, COMPONENT: i.IDNRK, COMP_QTY: i.MENGE, COMP_UNIT: i.MEINS })),
      });
      return res.json({ ok: true, live: true, flavor: flavor(), via: 'BAPI', result: r });
    } catch (e) {
      console.warn('[SAP][publish/bom] BAPI failed:', e.message);
    }
  }
  res.json({ ok: true, mock: true, flavor: flavor(), message: 'Live publish layer unavailable' });
});

sapRouter.post('/publish/placeholder-price', async (req, res) => {
  if (!isLive()) return res.json({ ok: true, mock: true, flavor: flavor(), rows: req.body?.rows?.length || 0, message: 'Mock planned price accepted' });
  if (flavor() !== 'cloud' && isRfcConfigured()) {
    try {
      const r = await callBapiInTransaction('BAPI_COSTESTIMATE_CREATEMULTI', { COST_ESTIMATES: req.body?.rows || [] });
      return res.json({ ok: true, live: true, flavor: flavor(), via: 'BAPI', result: r });
    } catch (e) {
      console.warn('[SAP][publish/placeholder-price] BAPI failed:', e.message);
    }
  }
  res.json({ ok: true, mock: true, flavor: flavor(), message: 'Live publish layer unavailable' });
});

sapRouter.post('/clear-order-gate', async (req, res) => {
  if (!isLive()) return res.json({ ok: true, mock: true, flavor: flavor(), order: req.body?.order, message: 'Mock SAP status cleared (Z_PORTAL_PENDING -> Ready for Release)' });
  if (flavor() !== 'cloud' && isRfcConfigured()) {
    try {
      const r = await callBapiInTransaction('BAPI_PROCORD_RELEASE', { ORDER_NUMBER: req.body?.order });
      return res.json({ ok: true, live: true, flavor: flavor(), via: 'BAPI', result: r });
    } catch (e) {
      console.warn('[SAP][clear-order-gate] BAPI failed:', e.message);
    }
  }
  res.json({ ok: true, mock: true, flavor: flavor(), message: 'Live clear layer unavailable' });
});
