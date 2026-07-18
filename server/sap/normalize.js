// =============================================================
// normalize — convert raw SAP S/4HANA Public Cloud responses into the
// flat shape that Formula Shield consumes. Keeps the rest of the app
// SAP-version-agnostic.
// =============================================================
export const normalizePurchaseOrder = (raw = {}) => ({
  sapPo: raw.PurchaseOrder || raw.po || '',
  dummyMaterial: raw.Material || raw.material || '',
  dummySupplier: raw.Supplier || raw.supplier || '',
  dummyQty: Number(raw.OrderQuantity || raw.quantity || 0),
  dummyUom: raw.PurchaseOrderQuantityUnit || raw.uom || 'EA',
  placeholderPrice: Number(raw.NetPriceAmount || raw.price || 0),
  sapStatus: raw.PurchaseOrderStatus || raw.status || 'Released',
});

export const normalizeProcessOrder = (raw = {}) => ({
  sapOrder: raw.ManufacturingOrder || raw.order || '',
  product: raw.Material || raw.product || '',
  batch: raw.Batch || raw.batch || '',
  plant: raw.Plant || raw.plant || '',
  qty: Number(raw.MfgOrderPlannedTotalQty || raw.qty || 0),
  uom: raw.ProductionUnit || raw.uom || 'KG',
  sapStatus: raw.MfgOrderUserStatus || raw.userStatus || 'Z_PORTAL_PENDING',
});

export const normalizeMaterialDocument = (raw = {}) => ({
  doc: raw.MaterialDocument || raw.doc || '',
  item: raw.MaterialDocumentItem || raw.item || '',
  material: raw.Material || raw.material || '',
  movementType: raw.GoodsMovementType || raw.movement || '261',
  qty: Number(raw.QuantityInEntryUnit || raw.qty || 0),
});

export const normalizeCostingRow = (raw = {}) => ({
  product: raw.Material || raw.product || '',
  releasedStandardPrice: Number(raw.StandardPrice || raw.std || 0),
  futurePlannedPrice: Number(raw.FuturePlannedPrice || raw.future || 0),
  currency: raw.Currency || 'USD',
});

export const normalizeGlVarianceRow = (raw = {}) => ({
  account: raw.GLAccount || raw.account || '',
  desc: raw.GLAccountName || raw.desc || '',
  balance: Number(raw.AmountInCompanyCodeCurrency || raw.balance || 0),
  period: raw.FiscalPeriod || raw.period || '',
});
