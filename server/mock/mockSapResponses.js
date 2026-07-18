// =============================================================
// Mock SAP responses used when SAP_MODE=mock OR live call fails.
// Mirrors the shape of the real S/4HANA Cloud OData responses we use.
// =============================================================

export const mockPurchaseOrderEvents = () => [
  { PurchaseOrder: '4500001234', Material: 'REF_X7G9_003', Supplier: 'SUPP_X7', OrderQuantity: 1, PurchaseOrderQuantityUnit: 'EA', NetPriceAmount: 100.0, PurchaseOrderStatus: 'Released' },
  { PurchaseOrder: '4500001236', Material: 'REF_CSP_003', Supplier: 'SUPP_Z3', OrderQuantity: 1, PurchaseOrderQuantityUnit: 'EA', NetPriceAmount: 120.0, PurchaseOrderStatus: 'Pending Portal' },
  { PurchaseOrder: '4500001237', Material: 'REF_HEB_003', Supplier: 'SUPP_L8', OrderQuantity: 1, PurchaseOrderQuantityUnit: 'EA', NetPriceAmount: 200.0, PurchaseOrderStatus: 'Released' },
];

export const mockProcessOrderEvents = () => [
  { ManufacturingOrder: '1000000456', Material: 'FG-MMA-001', Batch: 'B-MMA-26051', Plant: 'PL01', MfgOrderPlannedTotalQty: 800, ProductionUnit: 'KG', MfgOrderUserStatus: 'Z_PORTAL_PENDING' },
  { ManufacturingOrder: '1000000458', Material: 'FG-HEB-004', Batch: 'B-HEB-26049', Plant: 'PL02', MfgOrderPlannedTotalQty: 320, ProductionUnit: 'KG', MfgOrderUserStatus: 'Z_PORTAL_PENDING' },
];

export const mockMaterialDocuments = () => [
  { MaterialDocument: '4900000123', MaterialDocumentItem: '0001', Material: 'REF_CSP_003', GoodsMovementType: '261', QuantityInEntryUnit: 1 },
  { MaterialDocument: '4900000124', MaterialDocumentItem: '0001', Material: 'REF_BIM_003', GoodsMovementType: '261', QuantityInEntryUnit: 1 },
  { MaterialDocument: '4900000125', MaterialDocumentItem: '0001', Material: 'REF_HEB_003', GoodsMovementType: '261', QuantityInEntryUnit: 1 },
];

export const mockCostingRows = () => [
  { Material: 'FG-MMA-001', StandardPrice: 100.0, FuturePlannedPrice: 100.0, Currency: 'USD' },
  { Material: 'FG-CSP-002', StandardPrice: 120.0, FuturePlannedPrice: 120.0, Currency: 'USD' },
  { Material: 'FG-BSB-003', StandardPrice: 0, FuturePlannedPrice: 80.0, Currency: 'USD' },
  { Material: 'FG-HEB-004', StandardPrice: 200.0, FuturePlannedPrice: 200.0, Currency: 'USD' },
  { Material: 'FG-BIM-006', StandardPrice: 60.0, FuturePlannedPrice: 60.0, Currency: 'USD' },
];

export const mockGlVariance = () => [
  { GLAccount: 'Z_PPV_RESTRICTED', GLAccountName: 'Restricted Purchase Price Variance', AmountInCompanyCodeCurrency: 142850, FiscalPeriod: '2026-04' },
  { GLAccount: 'Z_PROD_VAR', GLAccountName: 'Production Variance', AmountInCompanyCodeCurrency: 68420, FiscalPeriod: '2026-04' },
  { GLAccount: 'Z_REVAL', GLAccountName: 'Inventory Revaluation', AmountInCompanyCodeCurrency: 21450, FiscalPeriod: '2026-04' },
];
