// =============================================================
// bapiMappings — Per-route mapping of Formula Shield operations to
// SAP S/4HANA Private (and ECC) BAPI / RFC calls, with the OData
// fallback alongside. Used by routes.js to choose the right path.
//
// Strategy: prefer Released OData APIs (they exist in S/4HANA Private
// too); fall back to BAPI for things that have no released API or
// for legacy on-prem deployments without SAP Gateway.
// =============================================================

import {
  normalizePurchaseOrder, normalizeProcessOrder, normalizeMaterialDocument,
  normalizeCostingRow, normalizeGlVarianceRow,
} from './normalize.js';

// Normalizers that convert BAPI nested return tables into the flat
// shape Formula Shield consumes. BAPI returns are deeper than OData,
// so they need slightly different mapping.
const normalizeBapiPo = (raw = {}) => normalizePurchaseOrder({
  PurchaseOrder: raw.PO_NUMBER, Material: raw.MATERIAL, Supplier: raw.VENDOR,
  OrderQuantity: raw.QUANTITY, PurchaseOrderQuantityUnit: raw.PO_UNIT,
  NetPriceAmount: raw.NET_PRICE, PurchaseOrderStatus: raw.STATUS || 'Released',
});

const normalizeBapiProcOrder = (raw = {}) => normalizeProcessOrder({
  ManufacturingOrder: raw.ORDER_NUMBER, Material: raw.MATERIAL,
  Batch: raw.BATCH, Plant: raw.PLANT, MfgOrderPlannedTotalQty: raw.TARGET_QTY,
  ProductionUnit: raw.UNIT, MfgOrderUserStatus: raw.USER_STATUS || 'Z_PORTAL_PENDING',
});

const normalizeBapiGoodsMvt = (raw = {}) => normalizeMaterialDocument({
  MaterialDocument: raw.MAT_DOC, MaterialDocumentItem: raw.ITEM,
  Material: raw.MATERIAL, GoodsMovementType: raw.MOVE_TYPE,
  QuantityInEntryUnit: raw.ENTRY_QNT,
});

export const BAPI_MAPPINGS = {
  // ------- GET /events/purchase-orders -------
  purchaseOrders: {
    odata: { url: '/sap/opu/odata/sap/API_PURCHASEORDER_PROCESS_SRV/A_PurchaseOrder' },
    rfc: {
      name: 'BAPI_PO_GETITEMS',
      params: { SELECTION_RANGE: [], PO_ITEMS: [] },
      extract: (result) => (result?.PO_ITEMS || []).map(normalizeBapiPo),
    },
  },
  // ------- GET /events/process-orders -------
  processOrders: {
    odata: { url: '/sap/opu/odata/sap/API_PROCESS_ORDER_2_SRV/A_ProcessOrder_2' },
    rfc: {
      name: 'BAPI_PROCORD_GET_LIST',
      params: { SELECT_OPTIONS: [], ORDER_LIST: [] },
      extract: (result) => (result?.ORDER_LIST || []).map(normalizeBapiProcOrder),
    },
  },
  // ------- GET /material-documents -------
  materialDocuments: {
    odata: { url: '/sap/opu/odata/sap/API_MATERIAL_DOCUMENT_SRV/A_MaterialDocumentItem' },
    rfc: {
      name: 'BAPI_GOODSMVT_GETITEMS',
      params: { GOODSMVT_ITEM: [] },
      extract: (result) => (result?.GOODSMVT_ITEM || []).map(normalizeBapiGoodsMvt),
    },
  },
  // ------- GET /costing -------
  costing: {
    odata: { url: '/sap/opu/odata/sap/API_MATERIAL_VALUATION_SRV/A_MaterialValuation' },
    rfc: {
      // No standard BAPI returns full cost estimate header; common practice
      // is to call a custom Z_RFC built on CKMLCR / KEKO tables.
      name: 'Z_FS_GET_COST_ESTIMATES',
      params: { I_PERIOD: '' , T_RESULT: [] },
      extract: (result) => (result?.T_RESULT || []).map((r) => normalizeCostingRow({
        Material: r.MATNR, StandardPrice: r.STD_PRICE,
        FuturePlannedPrice: r.FUTURE_PLANNED, Currency: r.CURRENCY,
      })),
    },
  },
  // ------- GET /gl-variance -------
  glVariance: {
    odata: { url: '/sap/opu/odata/sap/API_GLACCOUNTLINEITEM/A_GLAccountLineItem' },
    rfc: {
      name: 'BAPI_GL_GETGLACCBALANCE',
      params: { COMPANYCODE: '', GL_ACCOUNT: '', FISCALYEAR: '' },
      extract: (result) => (result?.ACCOUNT_BALANCES || []).map((r) => normalizeGlVarianceRow({
        GLAccount: r.GL_ACCOUNT, GLAccountName: r.NAME,
        AmountInCompanyCodeCurrency: r.BALANCE, FiscalPeriod: r.FISCAL_PERIOD,
      })),
    },
  },
};

// Write-side BAPIs (used inside transactions)
export const BAPI_WRITE = {
  publishMaterials: {
    odata: { method: 'POST', url: '/sap/opu/odata/sap/API_PRODUCT_SRV/A_Product' },
    rfc: { name: 'BAPI_MATERIAL_SAVEDATA' },
  },
  publishBom: {
    odata: { method: 'POST', url: '/sap/opu/odata/sap/API_BILL_OF_MATERIAL_SRV/BillOfMaterial' },
    rfc: { name: 'BAPI_MATERIAL_BOM_GROUP_CREATE' },
  },
  publishPlannedPrice: {
    odata: { method: 'POST', url: '/sap/opu/odata/sap/API_MATERIAL_VALUATION_SRV/A_MaterialValuation' },
    rfc: { name: 'BAPI_COSTESTIMATE_CREATEMULTI' },
  },
  clearOrderGate: {
    odata: { method: 'POST', url: '/sap/opu/odata/sap/API_PROCESS_ORDER_2_SRV/SetStatus' },
    rfc: { name: 'BAPI_PROCORD_RELEASE' },
  },
};

// Display-friendly description shown on Integration Monitor page
export const PUBLIC_DESCRIPTORS = [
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
