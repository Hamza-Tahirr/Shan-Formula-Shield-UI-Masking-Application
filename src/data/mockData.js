// Demo seed data for Formula Shield ERP.
// Generic product/supplier names only — no customer-specific branding.
// Convention: `real*` fields are confidential portal data; `sap*` / `dummy*`
// fields are the tokenized values SAP is allowed to see.

const iso = (d) => new Date(d).toISOString();

// ---------------------------------------------------------------------------
// Suppliers
// ---------------------------------------------------------------------------
export const suppliers = [
  {
    id: 'S1',
    realName: 'Supplier Alpha Foods',
    contact: 'Ayesha Karim · +92 21 3456 7810 · procurement@alphafoods.example',
    address: 'Plot 14, Korangi Industrial Area, Karachi',
    paymentTerms: 'Net 30',
    dummyVendorCode: 'VEN-90012',
    dummyAlias: 'SUPP_X7',
    dummyDescription: 'Vendor 90012 — General Materials',
  },
  {
    id: 'S2',
    realName: 'Supplier Beta Ingredients',
    contact: 'Daniyal Shah · +92 42 3571 2244 · sales@betaing.example',
    address: '27-KM Multan Road, Lahore',
    paymentTerms: 'Net 45',
    dummyVendorCode: 'VEN-90027',
    dummyAlias: 'SUPP_B4',
    dummyDescription: 'Vendor 90027 — General Materials',
  },
  {
    id: 'S3',
    realName: 'Supplier Gamma Traders',
    contact: 'Maryam Iqbal · +92 51 2890 1133 · orders@gammatraders.example',
    address: 'I-9 Industrial Zone, Islamabad',
    paymentTerms: 'Net 30',
    dummyVendorCode: 'VEN-90031',
    dummyAlias: 'SUPP_G2',
    dummyDescription: 'Vendor 90031 — General Materials',
  },
  {
    id: 'S4',
    realName: 'Supplier Delta Chemicals',
    contact: 'Omar Farooq · +92 21 3220 4568 · supply@deltachem.example',
    address: 'Port Qasim Industrial Estate, Karachi',
    paymentTerms: 'Net 60',
    dummyVendorCode: 'VEN-90044',
    dummyAlias: 'SUPP_D9',
    dummyDescription: 'Vendor 90044 — General Materials',
  },
];

// ---------------------------------------------------------------------------
// Materials — FG (finished goods with secure formulas) and RM (components)
// ---------------------------------------------------------------------------
export const materials = [
  // Finished goods
  {
    id: 'M-FG1', type: 'FG', realCode: 'FG-1001', realName: 'Masala Mix A',
    category: 'Seasoning Blends', materialGroup: 'SPICE-FG', baseUom: 'KG', plant: '1100',
    price: 12.4, currency: 'USD', supplierId: null, sensitivity: 'High Secret', version: 'V3',
    status: 'Approved', sapCode: 'FG-SEC-0001', sapDescription: 'REF_FG_X7G9_001',
    sapMaterialGroup: 'ZFG-GEN', createdAt: iso('2026-04-02T09:12:00Z'),
  },
  {
    id: 'M-FG2', type: 'FG', realCode: 'FG-1002', realName: 'Chicken Spice Premium',
    category: 'Seasoning Blends', materialGroup: 'SPICE-FG', baseUom: 'KG', plant: '1100',
    price: 14.9, currency: 'USD', supplierId: null, sensitivity: 'High Secret', version: 'V2',
    status: 'Approved', sapCode: 'FG-SEC-0002', sapDescription: 'REF_FG_K2M4_002',
    sapMaterialGroup: 'ZFG-GEN', createdAt: iso('2026-04-11T11:40:00Z'),
  },
  {
    id: 'M-FG3', type: 'FG', realCode: 'FG-1003', realName: 'Biryani Mix Secure Formula',
    category: 'Seasoning Blends', materialGroup: 'SPICE-FG', baseUom: 'KG', plant: '1100',
    price: 16.2, currency: 'USD', supplierId: null, sensitivity: 'High Secret', version: 'V1',
    status: 'Submitted', sapCode: 'FG-SEC-0003', sapDescription: 'REF_FG_B8Q1_003',
    sapMaterialGroup: 'ZFG-GEN', createdAt: iso('2026-05-06T08:05:00Z'),
  },
  {
    id: 'M-FG4', type: 'FG', realCode: 'FG-1004', realName: 'Karahi Spice Blend',
    category: 'Seasoning Blends', materialGroup: 'SPICE-FG', baseUom: 'KG', plant: '1200',
    price: 13.1, currency: 'USD', supplierId: null, sensitivity: 'Confidential', version: 'V2',
    status: 'Approved', sapCode: 'FG-SEC-0004', sapDescription: 'REF_FG_T5W2_004',
    sapMaterialGroup: 'ZFG-GEN', createdAt: iso('2026-05-18T13:22:00Z'),
  },
  {
    id: 'M-FG5', type: 'FG', realCode: 'FG-1005', realName: 'Tikka Masala Formula',
    category: 'Seasoning Blends', materialGroup: 'SPICE-FG', baseUom: 'KG', plant: '1200',
    price: 15.4, currency: 'USD', supplierId: null, sensitivity: 'High Secret', version: 'V1',
    status: 'Draft', sapCode: 'FG-SEC-0005', sapDescription: 'REF_FG_J9N3_005',
    sapMaterialGroup: 'ZFG-GEN', createdAt: iso('2026-06-09T10:15:00Z'),
  },
  {
    id: 'M-FG6', type: 'FG', realCode: 'FG-2001', realName: 'Beverage Syrup Base',
    category: 'Beverage Concentrates', materialGroup: 'BEV-FG', baseUom: 'L', plant: '1300',
    price: 8.75, currency: 'USD', supplierId: null, sensitivity: 'High Secret', version: 'V4',
    status: 'Approved', sapCode: 'FG-SEC-0006', sapDescription: 'REF_FG_C4R8_006',
    sapMaterialGroup: 'ZFG-GEN', createdAt: iso('2026-03-21T15:48:00Z'),
  },
  // Raw materials / components
  {
    id: 'M-RM1', type: 'RM', realCode: 'RM-3007', realName: 'Secret Spice Blend X7',
    category: 'Proprietary Pre-Blend', materialGroup: 'SPICE-RM', baseUom: 'KG', plant: '1100',
    price: 18.75, currency: 'USD', supplierId: 'S1', sensitivity: 'High Secret', version: 'V2',
    status: 'Approved', sapCode: 'RM-Z0003', sapDescription: 'REF_X7G9_003',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-03-02T09:00:00Z'),
  },
  {
    id: 'M-RM2', type: 'RM', realCode: 'RM-3001', realName: 'Herbal Extract Blend',
    category: 'Botanical Extracts', materialGroup: 'EXTR-RM', baseUom: 'KG', plant: '1100',
    price: 24.6, currency: 'USD', supplierId: 'S2', sensitivity: 'High Secret', version: 'V3',
    status: 'Approved', sapCode: 'RM-Z0001', sapDescription: 'REF_H2E5_001',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-02-14T10:30:00Z'),
  },
  {
    id: 'M-RM3', type: 'RM', realCode: 'RM-3002', realName: 'Pharma Coating Formula',
    category: 'Functional Coatings', materialGroup: 'COAT-RM', baseUom: 'KG', plant: '1300',
    price: 31.2, currency: 'USD', supplierId: 'S4', sensitivity: 'High Secret', version: 'V1',
    status: 'Approved', sapCode: 'RM-Z0002', sapDescription: 'REF_P7C1_002',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-02-20T14:12:00Z'),
  },
  {
    id: 'M-RM4', type: 'RM', realCode: 'RM-3010', realName: 'Bakery Improver Mix',
    category: 'Functional Blends', materialGroup: 'BAKE-RM', baseUom: 'KG', plant: '1200',
    price: 9.8, currency: 'USD', supplierId: 'S3', sensitivity: 'Confidential', version: 'V2',
    status: 'Approved', sapCode: 'RM-Z0004', sapDescription: 'REF_B3K6_004',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-03-10T09:45:00Z'),
  },
  {
    id: 'M-RM5', type: 'RM', realCode: 'RM-3015', realName: 'Citrus Emulsion Concentrate',
    category: 'Flavor Systems', materialGroup: 'FLAV-RM', baseUom: 'L', plant: '1300',
    price: 22.4, currency: 'USD', supplierId: 'S2', sensitivity: 'Confidential', version: 'V1',
    status: 'Approved', sapCode: 'RM-Z0005', sapDescription: 'REF_C9E2_005',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-03-28T12:00:00Z'),
  },
  {
    id: 'M-RM6', type: 'RM', realCode: 'RM-3021', realName: 'Natural Color Extract NC-160',
    category: 'Colors & Appearance', materialGroup: 'COLR-RM', baseUom: 'KG', plant: '1100',
    price: 27.9, currency: 'USD', supplierId: 'S2', sensitivity: 'Confidential', version: 'V2',
    status: 'Approved', sapCode: 'RM-Z0006', sapDescription: 'REF_N6C4_006',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-04-05T08:30:00Z'),
  },
  {
    id: 'M-RM7', type: 'RM', realCode: 'RM-3025', realName: 'Food Grade Anti-Caking Agent',
    category: 'Processing Aids', materialGroup: 'PAID-RM', baseUom: 'KG', plant: '1100',
    price: 6.4, currency: 'USD', supplierId: 'S4', sensitivity: 'Internal', version: 'V1',
    status: 'Approved', sapCode: 'RM-Z0007', sapDescription: 'REF_A8G1_007',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-04-05T08:34:00Z'),
  },
  {
    id: 'M-RM8', type: 'RM', realCode: 'RM-3030', realName: 'Refined Micro Salt',
    category: 'Base Carriers', materialGroup: 'CARR-RM', baseUom: 'KG', plant: '1100',
    price: 0.85, currency: 'USD', supplierId: 'S3', sensitivity: 'Internal', version: 'V1',
    status: 'Approved', sapCode: 'RM-Z0008', sapDescription: 'REF_S2L7_008',
    sapMaterialGroup: 'ZRM-GEN', createdAt: iso('2026-04-05T08:36:00Z'),
  },
];

// ---------------------------------------------------------------------------
// BOMs / Formulas — items carry factorization + tokenized SAP values
// ---------------------------------------------------------------------------
export const boms = [
  {
    id: 'BOM1', bomNumber: 'BOM-000123', fgMaterialId: 'M-FG1', version: 'V3',
    status: 'Locked', plant: '1100', baseQty: 100, baseUom: 'KG',
    approvedBy: 'Bilal Hussain (QA)', lastChanged: iso('2026-06-12T10:20:00Z'),
    items: [
      { itemNo: '0010', componentId: 'M-RM1', realQty: 32.5, realUom: 'KG', supplierId: 'S1',
        sensitivity: 'High Secret', dummyComponent: 'RM-Z0003', dummyDescription: 'REF_X7G9_003',
        factorType: 'FIXED_EA', factorValue: 1, sapFakeQty: 1, sapFakeUom: 'EA', mappingStatus: 'Locked' },
      { itemNo: '0020', componentId: 'M-RM6', realQty: 12, realUom: 'KG', supplierId: 'S2',
        sensitivity: 'Confidential', dummyComponent: 'RM-Z0006', dummyDescription: 'REF_N6C4_006',
        factorType: 'RATIO', factorValue: 10, sapFakeQty: 1.2, sapFakeUom: 'EA', mappingStatus: 'Locked' },
      { itemNo: '0030', componentId: 'M-RM7', realQty: 5.5, realUom: 'KG', supplierId: 'S4',
        sensitivity: 'Internal', dummyComponent: 'RM-Z0007', dummyDescription: 'REF_A8G1_007',
        factorType: 'BATCH_NORM', factorValue: 11, sapFakeQty: 0.5, sapFakeUom: 'UN', mappingStatus: 'Locked' },
      { itemNo: '0040', componentId: 'M-RM2', realQty: 8, realUom: 'KG', supplierId: 'S2',
        sensitivity: 'High Secret', dummyComponent: 'RM-Z0001', dummyDescription: 'REF_H2E5_001',
        factorType: 'MANUAL', factorValue: null, sapFakeQty: 2, sapFakeUom: 'EA', mappingStatus: 'Locked' },
      { itemNo: '0050', componentId: 'M-RM8', realQty: 42, realUom: 'KG', supplierId: 'S3',
        sensitivity: 'Internal', dummyComponent: 'RM-Z0008', dummyDescription: 'REF_S2L7_008',
        factorType: 'RATIO', factorValue: 21, sapFakeQty: 2, sapFakeUom: 'EA', mappingStatus: 'Locked' },
    ],
  },
  {
    id: 'BOM2', bomNumber: 'BOM-000124', fgMaterialId: 'M-FG2', version: 'V2',
    status: 'Submitted', plant: '1100', baseQty: 100, baseUom: 'KG',
    approvedBy: null, lastChanged: iso('2026-06-24T16:02:00Z'),
    items: [
      { itemNo: '0010', componentId: 'M-RM1', realQty: 28, realUom: 'KG', supplierId: 'S1',
        sensitivity: 'High Secret', dummyComponent: 'RM-Z0003', dummyDescription: 'REF_X7G9_003',
        factorType: 'FIXED_EA', factorValue: 1, sapFakeQty: 1, sapFakeUom: 'EA', mappingStatus: 'Mapped' },
      { itemNo: '0020', componentId: 'M-RM5', realQty: 6.5, realUom: 'L', supplierId: 'S2',
        sensitivity: 'Confidential', dummyComponent: 'RM-Z0005', dummyDescription: 'REF_C9E2_005',
        factorType: 'RATIO', factorValue: 6.5, sapFakeQty: 1, sapFakeUom: 'EA', mappingStatus: 'Mapped' },
      { itemNo: '0030', componentId: 'M-RM7', realQty: 4, realUom: 'KG', supplierId: 'S4',
        sensitivity: 'Internal', dummyComponent: 'RM-Z0007', dummyDescription: 'REF_A8G1_007',
        factorType: 'FIXED_EA', factorValue: 1, sapFakeQty: 1, sapFakeUom: 'EA', mappingStatus: 'Mapped' },
      { itemNo: '0040', componentId: 'M-RM8', realQty: 55, realUom: 'KG', supplierId: 'S3',
        sensitivity: 'Internal', dummyComponent: 'RM-Z0008', dummyDescription: 'REF_S2L7_008',
        factorType: 'RATIO', factorValue: 27.5, sapFakeQty: 2, sapFakeUom: 'EA', mappingStatus: 'Mapped' },
    ],
  },
  {
    id: 'BOM3', bomNumber: 'BOM-000125', fgMaterialId: 'M-FG3', version: 'V1',
    status: 'Draft', plant: '1100', baseQty: 100, baseUom: 'KG',
    approvedBy: null, lastChanged: iso('2026-06-30T09:41:00Z'),
    items: [
      { itemNo: '0010', componentId: 'M-RM2', realQty: 14, realUom: 'KG', supplierId: 'S2',
        sensitivity: 'High Secret', dummyComponent: 'RM-Z0001', dummyDescription: 'REF_H2E5_001',
        factorType: 'FIXED_EA', factorValue: 1, sapFakeQty: 1, sapFakeUom: 'EA', mappingStatus: 'Mapped' },
      { itemNo: '0020', componentId: 'M-RM6', realQty: 9, realUom: 'KG', supplierId: 'S2',
        sensitivity: 'Confidential', dummyComponent: 'RM-Z0006', dummyDescription: 'REF_N6C4_006',
        factorType: 'RATIO', factorValue: 9, sapFakeQty: 1, sapFakeUom: 'EA', mappingStatus: 'Pending' },
      { itemNo: '0030', componentId: 'M-RM8', realQty: 48, realUom: 'KG', supplierId: 'S3',
        sensitivity: 'Internal', dummyComponent: 'RM-Z0008', dummyDescription: 'REF_S2L7_008',
        factorType: 'RATIO', factorValue: 24, sapFakeQty: 2, sapFakeUom: 'EA', mappingStatus: 'Pending' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Master Recipes / Routings
// ---------------------------------------------------------------------------
export const recipes = [
  {
    id: 'RCP1', recipeNumber: 'RCP-50001', fgMaterialId: 'M-FG1', version: 'V3',
    status: 'Approved', plant: '1100', batchQty: 500, batchUom: 'KG',
    approvedBy: 'Bilal Hussain (QA)', lastChanged: iso('2026-06-12T10:25:00Z'),
    operations: [
      { opNo: '0010', realDescription: 'Pre-blend Secret Spice Blend X7 with carrier at low shear',
        workCenter: 'MIX-01', workCenterSafe: true, timeMin: 25, tempC: 40, mixSpeedRpm: 120,
        sopRef: 'SOP-MMA-001', instructions: 'Add X7 pre-blend gradually over 8 min; verify homogeneity sample every 5 min.',
        genericText: 'Processing operation step 0010', batchQty: 500 },
      { opNo: '0020', realDescription: 'Fine grinding of blended mass to 180 micron target',
        workCenter: 'GRD-02', workCenterSafe: true, timeMin: 40, tempC: 35, mixSpeedRpm: 2900,
        sopRef: 'SOP-MMA-002', instructions: 'Maintain mill chamber below 38°C; check particle size at 20 min.',
        genericText: 'Processing operation step 0020', batchQty: 500 },
      { opNo: '0030', realDescription: 'Sieving and color-extract dosing with NC-160',
        workCenter: 'SIV-01', workCenterSafe: true, timeMin: 20, tempC: 30, mixSpeedRpm: 60,
        sopRef: 'SOP-MMA-003', instructions: 'Dose NC-160 at 12 kg per 100 kg base; sieve through 40 mesh.',
        genericText: 'Processing operation step 0030', batchQty: 500 },
      { opNo: '0040', realDescription: 'Final homogenization and QC release sampling',
        workCenter: 'MIX-03', workCenterSafe: true, timeMin: 30, tempC: 30, mixSpeedRpm: 90,
        sopRef: 'SOP-MMA-004', instructions: 'Composite sample per SOP; hold batch pending QA release.',
        genericText: 'Processing operation step 0040', batchQty: 500 },
    ],
  },
  {
    id: 'RCP2', recipeNumber: 'RCP-50002', fgMaterialId: 'M-FG2', version: 'V2',
    status: 'Submitted', plant: '1100', batchQty: 400, batchUom: 'KG',
    approvedBy: null, lastChanged: iso('2026-06-26T14:10:00Z'),
    operations: [
      { opNo: '0010', realDescription: 'High-shear dispersion of citrus emulsion into spice base',
        workCenter: 'MIX-02', workCenterSafe: true, timeMin: 35, tempC: 45, mixSpeedRpm: 450,
        sopRef: 'SOP-CSP-001', instructions: 'Emulsion feed rate 0.8 L/min; monitor viscosity curve.',
        genericText: 'Processing operation step 0010', batchQty: 400 },
      { opNo: '0020', realDescription: 'Vacuum drying and moisture normalization to 4.5%',
        workCenter: 'DRY-01', workCenterSafe: true, timeMin: 55, tempC: 62, mixSpeedRpm: 20,
        sopRef: 'SOP-CSP-002', instructions: 'Target moisture 4.5% ±0.3; record chamber pressure every 10 min.',
        genericText: 'Processing operation step 0020', batchQty: 400 },
      { opNo: '0030', realDescription: 'Blending with anti-caking agent and pack-off',
        workCenter: 'MIX-03', workCenterSafe: true, timeMin: 25, tempC: 30, mixSpeedRpm: 80,
        sopRef: 'SOP-CSP-003', instructions: 'Dose anti-caking at 4 kg per 100 kg; pack in lined FIBC.',
        genericText: 'Processing operation step 0030', batchQty: 400 },
    ],
  },
  {
    id: 'RCP3', recipeNumber: 'RCP-50003', fgMaterialId: 'M-FG6', version: 'V4',
    status: 'Approved', plant: '1300', batchQty: 2000, batchUom: 'L',
    approvedBy: 'Bilal Hussain (QA)', lastChanged: iso('2026-05-30T11:55:00Z'),
    operations: [
      { opNo: '0010', realDescription: 'Dissolve herbal extract blend in purified water at 55°C',
        workCenter: 'TNK-01', workCenterSafe: true, timeMin: 45, tempC: 55, mixSpeedRpm: 200,
        sopRef: 'SOP-BSB-001', instructions: 'Verify Brix 62 ±1 before transfer.',
        genericText: 'Processing operation step 0010', batchQty: 2000 },
      { opNo: '0020', realDescription: 'Dose citrus emulsion concentrate and homogenize',
        workCenter: 'HOM-01', workCenterSafe: true, timeMin: 30, tempC: 40, mixSpeedRpm: 3000,
        sopRef: 'SOP-BSB-002', instructions: 'Two-stage homogenization 150/50 bar.',
        genericText: 'Processing operation step 0020', batchQty: 2000 },
    ],
  },
];

// ---------------------------------------------------------------------------
// Procurement — PR → PO → GRN → Inspection → Invoice
// ---------------------------------------------------------------------------
export const purchaseRequisitions = [
  { id: 'PR1', prNumber: 'PR-1000045123', materialId: 'M-RM1', supplierId: 'S1',
    qty: 250, uom: 'KG', sapQty: 8, sapUom: 'EA', status: 'Converted',
    date: '2026-06-02', requestedBy: 'MRP Run 2026-06', plant: '1100' },
  { id: 'PR2', prNumber: 'PR-1000045124', materialId: 'M-RM6', supplierId: 'S2',
    qty: 60, uom: 'KG', sapQty: 6, sapUom: 'EA', status: 'Converted',
    date: '2026-06-03', requestedBy: 'MRP Run 2026-06', plant: '1100' },
  { id: 'PR3', prNumber: 'PR-1000045131', materialId: 'M-RM4', supplierId: 'S3',
    qty: 400, uom: 'KG', sapQty: 4, sapUom: 'EA', status: 'Released',
    date: '2026-06-18', requestedBy: 'Manual — Production Planning', plant: '1200' },
  { id: 'PR4', prNumber: 'PR-1000045138', materialId: 'M-RM2', supplierId: 'S2',
    qty: 120, uom: 'KG', sapQty: 3, sapUom: 'EA', status: 'Open',
    date: '2026-06-29', requestedBy: 'MRP Run 2026-07', plant: '1100' },
];

export const purchaseOrders = [
  { id: 'PO1', poNumber: 'PO-4600012895', prNumber: 'PR-1000045123', materialId: 'M-RM1',
    supplierId: 'S1', qty: 250, uom: 'KG', price: 18.75, amount: 4687.5, currency: 'USD',
    sapQty: 8, sapUom: 'EA', sapPrice: 1.0, pdfStatus: 'Generated', sentStatus: 'Sent',
    invoiceStatus: 'Posted', sapStatus: 'GR Posted', date: '2026-06-04', plant: '1100' },
  { id: 'PO2', poNumber: 'PO-4600012906', prNumber: 'PR-1000045124', materialId: 'M-RM6',
    supplierId: 'S2', qty: 60, uom: 'KG', price: 27.9, amount: 1674.0, currency: 'USD',
    sapQty: 6, sapUom: 'EA', sapPrice: 1.0, pdfStatus: 'Generated', sentStatus: 'Sent',
    invoiceStatus: 'Pending', sapStatus: 'GR Posted', date: '2026-06-05', plant: '1100' },
  { id: 'PO3', poNumber: 'PO-4600012911', prNumber: 'PR-1000045131', materialId: 'M-RM4',
    supplierId: 'S3', qty: 400, uom: 'KG', price: 9.8, amount: 3920.0, currency: 'USD',
    sapQty: 4, sapUom: 'EA', sapPrice: 1.0, pdfStatus: 'Generated', sentStatus: 'Not Sent',
    invoiceStatus: 'Not Due', sapStatus: 'Open', date: '2026-06-20', plant: '1200' },
];

export const grns = [
  { id: 'GRN1', grnNumber: 'GRN-6001234567', poNumber: 'PO-4600012895', materialId: 'M-RM1',
    qty: 250, uom: 'KG', sapQty: 8, sapUom: 'EA', matDoc: '5000001234',
    movementLabel: 'Goods Receipt for Purchase Order', stockStatus: 'Unrestricted',
    inspectionLot: 'IL-100001', date: '2026-06-10', plant: '1100' },
  { id: 'GRN2', grnNumber: 'GRN-6001234581', poNumber: 'PO-4600012906', materialId: 'M-RM6',
    qty: 60, uom: 'KG', sapQty: 6, sapUom: 'EA', matDoc: '5000001271',
    movementLabel: 'Goods Receipt for Purchase Order', stockStatus: 'Quality Inspection',
    inspectionLot: 'IL-100002', date: '2026-06-12', plant: '1100' },
];

export const inspections = [
  { id: 'IL1', lotNumber: 'IL-100001', grnNumber: 'GRN-6001234567', materialId: 'M-RM1',
    result: 'Passed', decision: 'Accepted', decidedBy: 'Bilal Hussain (QA)',
    comments: 'CoA verified; moisture and particle size within specification.',
    attachments: ['CoA_Batch_7841.pdf', 'Lab_Result_7841.xlsx'], date: '2026-06-11',
    stockMove: 'Quality Inspection → Unrestricted' },
  { id: 'IL2', lotNumber: 'IL-100002', grnNumber: 'GRN-6001234581', materialId: 'M-RM6',
    result: 'Pending', decision: null, decidedBy: null,
    comments: '', attachments: ['CoA_Batch_8102.pdf'], date: '2026-06-12',
    stockMove: null },
];

export const invoices = [
  { id: 'INV1', invNumber: 'INV-5105600321', poNumber: 'PO-4600012895', supplierId: 'S1',
    materialId: 'M-RM1', amount: 4687.5, currency: 'USD', status: 'Posted',
    fiDoc: 'FI-5100004411', payable: 'Created', date: '2026-06-15' },
];

// ---------------------------------------------------------------------------
// Production — Planned Order → Process Order → Confirmation → FG → TECO
// ---------------------------------------------------------------------------
export const processOrders = [
  {
    id: 'ORD1', orderNumber: 'PROC-000010004001', plannedOrderNumber: 'PLO-000010002001',
    fgMaterialId: 'M-FG1', bomId: 'BOM1', recipeId: 'RCP1',
    qty: 500, uom: 'KG', sapQty: 5, sapUom: 'EA', batches: 5,
    status: 'Confirmed', sapStatus: 'Confirmed', plant: '1100',
    gateStatus: 'Approved for Release',
    gate: {
      rnd: { approved: true, by: 'Dr. Amina Rashid', at: iso('2026-06-14T09:10:00Z') },
      qa: { approved: true, by: 'Bilal Hussain', at: iso('2026-06-14T11:35:00Z') },
      finance: { approved: true, by: 'Sana Malik', at: iso('2026-06-15T08:20:00Z') },
    },
    confirmations: [
      { opSeq: '0010-0040', actualQty: 498, uom: 'KG', actualTimeMin: 128,
        remarks: 'Minor blending loss within tolerance.', postedAt: iso('2026-06-21T15:40:00Z'),
        goodsIssue: 'Posted', giMatDoc: '4900002218' },
    ],
    fgReceipt: { qty: 498, uom: 'KG', sapQty: 5, sapUom: 'EA', matDoc: '5000001302', postedAt: iso('2026-06-22T09:05:00Z') },
    teco: false, costClosingDone: false,
    startDate: '2026-06-16', endDate: '2026-06-22',
  },
  {
    id: 'ORD2', orderNumber: 'PROC-000010004002', plannedOrderNumber: 'PLO-000010002007',
    fgMaterialId: 'M-FG2', bomId: 'BOM2', recipeId: 'RCP2',
    qty: 400, uom: 'KG', sapQty: 4, sapUom: 'EA', batches: 4,
    status: 'Created', sapStatus: 'Created', plant: '1100',
    gateStatus: 'Pending Approvals',
    gate: {
      rnd: { approved: false, by: null, at: null },
      qa: { approved: false, by: null, at: null },
      finance: { approved: false, by: null, at: null },
    },
    confirmations: [], fgReceipt: null, teco: false, costClosingDone: false,
    startDate: '2026-07-08', endDate: '2026-07-12',
  },
  {
    id: 'ORD3', orderNumber: 'PROC-000010003988', plannedOrderNumber: 'PLO-000010001954',
    fgMaterialId: 'M-FG6', bomId: null, recipeId: 'RCP3',
    qty: 2000, uom: 'L', sapQty: 2, sapUom: 'EA', batches: 1,
    status: 'TECO', sapStatus: 'TECO', plant: '1300',
    gateStatus: 'Approved for Release',
    gate: {
      rnd: { approved: true, by: 'Dr. Amina Rashid', at: iso('2026-05-20T10:00:00Z') },
      qa: { approved: true, by: 'Bilal Hussain', at: iso('2026-05-20T14:00:00Z') },
      finance: { approved: true, by: 'Sana Malik', at: iso('2026-05-21T09:00:00Z') },
    },
    confirmations: [
      { opSeq: '0010-0020', actualQty: 1985, uom: 'L', actualTimeMin: 78,
        remarks: 'Standard run.', postedAt: iso('2026-05-28T16:20:00Z'),
        goodsIssue: 'Posted', giMatDoc: '4900002101' },
    ],
    fgReceipt: { qty: 1985, uom: 'L', sapQty: 2, sapUom: 'EA', matDoc: '5000001188', postedAt: iso('2026-05-29T08:40:00Z') },
    teco: true, costClosingDone: true,
    startDate: '2026-05-24', endDate: '2026-05-29',
  },
];

// ---------------------------------------------------------------------------
// Costing
// ---------------------------------------------------------------------------
export const costEstimates = [
  {
    id: 'CE1', ceNumber: 'CE-2026-0007', materialId: 'M-FG1', bomId: 'BOM1', version: 'V3',
    lotSize: 100, lotUom: 'KG', status: 'Approved', approvedBy: 'Sana Malik (Finance)',
    approvedAt: iso('2026-06-13T09:30:00Z'),
    components: [
      { componentId: 'M-RM1', qty: 32.5, uom: 'KG', unitCost: 18.75, totalCost: 609.38 },
      { componentId: 'M-RM6', qty: 12, uom: 'KG', unitCost: 27.9, totalCost: 334.8 },
      { componentId: 'M-RM7', qty: 5.5, uom: 'KG', unitCost: 6.4, totalCost: 35.2 },
      { componentId: 'M-RM2', qty: 8, uom: 'KG', unitCost: 24.6, totalCost: 196.8 },
      { componentId: 'M-RM8', qty: 42, uom: 'KG', unitCost: 0.85, totalCost: 35.7 },
    ],
    overhead: 118.5, activityCost: 96.4, totalRealCost: 1426.78, realUnitCost: 14.27,
    sapPlaceholderUnitCost: 1.0, currency: 'USD',
  },
  {
    id: 'CE2', ceNumber: 'CE-2026-0011', materialId: 'M-FG2', bomId: 'BOM2', version: 'V2',
    lotSize: 100, lotUom: 'KG', status: 'Pending Approval', approvedBy: null, approvedAt: null,
    components: [
      { componentId: 'M-RM1', qty: 28, uom: 'KG', unitCost: 18.75, totalCost: 525.0 },
      { componentId: 'M-RM5', qty: 6.5, uom: 'L', unitCost: 22.4, totalCost: 145.6 },
      { componentId: 'M-RM7', qty: 4, uom: 'KG', unitCost: 6.4, totalCost: 25.6 },
      { componentId: 'M-RM8', qty: 55, uom: 'KG', unitCost: 0.85, totalCost: 46.75 },
    ],
    overhead: 92.0, activityCost: 81.2, totalRealCost: 916.15, realUnitCost: 9.16,
    sapPlaceholderUnitCost: 1.0, currency: 'USD',
  },
];

// ---------------------------------------------------------------------------
// Month-end reconciliation
// ---------------------------------------------------------------------------
export const reconciliations = [
  {
    id: 'REC1', period: '2026-06', status: 'In Review', signedOffBy: null, signedOffAt: null,
    closingSteps: [
      { step: 'Common cost allocation', status: 'Complete' },
      { step: 'Activity rate calculation', status: 'Complete' },
      { step: 'Order revaluation', status: 'Complete' },
      { step: 'WIP calculation', status: 'In Process' },
      { step: 'Variance calculation', status: 'Pending' },
      { step: 'Order settlement', status: 'Pending' },
      { step: 'Material ledger close', status: 'Pending' },
      { step: 'COPA assessment', status: 'Pending' },
    ],
    items: [
      { orderNumber: 'PROC-000010004001', materialId: 'M-FG1', sapQty: 5, sapUom: 'EA',
        realQty: 498, realUom: 'KG', expectedRealQty: 500, variancePct: -0.4, status: 'Within Tolerance' },
      { orderNumber: 'PO-4600012895', materialId: 'M-RM1', sapQty: 8, sapUom: 'EA',
        realQty: 250, realUom: 'KG', expectedRealQty: 250, variancePct: 0, status: 'Matched' },
      { orderNumber: 'PO-4600012906', materialId: 'M-RM6', sapQty: 6, sapUom: 'EA',
        realQty: 60, realUom: 'KG', expectedRealQty: 60, variancePct: 0, status: 'Matched' },
    ],
  },
  {
    id: 'REC0', period: '2026-05', status: 'Signed Off', signedOffBy: 'Sana Malik (Finance)',
    signedOffAt: iso('2026-06-05T10:00:00Z'),
    closingSteps: [
      { step: 'Common cost allocation', status: 'Complete' },
      { step: 'Activity rate calculation', status: 'Complete' },
      { step: 'Order revaluation', status: 'Complete' },
      { step: 'WIP calculation', status: 'Complete' },
      { step: 'Variance calculation', status: 'Complete' },
      { step: 'Order settlement', status: 'Complete' },
      { step: 'Material ledger close', status: 'Complete' },
      { step: 'COPA assessment', status: 'Complete' },
    ],
    items: [
      { orderNumber: 'PROC-000010003988', materialId: 'M-FG6', sapQty: 2, sapUom: 'EA',
        realQty: 1985, realUom: 'L', expectedRealQty: 2000, variancePct: -0.75, status: 'Within Tolerance' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Token Mapping Registry
// ---------------------------------------------------------------------------
export const tokenMappings = [
  { id: 'TM1', realMaterialCode: 'FG-1001', realMaterialName: 'Masala Mix A',
    dummySapMaterialCode: 'FG-SEC-0001', realComponent: '—', dummyComponent: 'REF_FG_X7G9_001',
    realQty: 100, realUom: 'KG', sapFakeQty: 1, sapFakeUom: 'EA', factorType: 'FIXED_EA', factorValue: 1,
    mappingStatus: 'Published', lockStatus: 'Locked', recipeVersion: 'V3',
    approvedBy: 'Bilal Hussain (QA)', publishedToSap: true, lastUpdated: iso('2026-06-12T10:30:00Z') },
  { id: 'TM2', realMaterialCode: 'RM-3007', realMaterialName: 'Secret Spice Blend X7',
    dummySapMaterialCode: 'RM-Z0003', realComponent: 'Secret Spice Blend X7', dummyComponent: 'REF_X7G9_003',
    realQty: 32.5, realUom: 'KG', sapFakeQty: 1, sapFakeUom: 'EA', factorType: 'FIXED_EA', factorValue: 1,
    mappingStatus: 'Published', lockStatus: 'Locked', recipeVersion: 'V3',
    approvedBy: 'Dr. Amina Rashid (R&D)', publishedToSap: true, lastUpdated: iso('2026-06-12T10:31:00Z') },
  { id: 'TM3', realMaterialCode: 'RM-3021', realMaterialName: 'Natural Color Extract NC-160',
    dummySapMaterialCode: 'RM-Z0006', realComponent: 'Natural Color Extract NC-160', dummyComponent: 'REF_N6C4_006',
    realQty: 12, realUom: 'KG', sapFakeQty: 1.2, sapFakeUom: 'EA', factorType: 'RATIO', factorValue: 10,
    mappingStatus: 'Published', lockStatus: 'Locked', recipeVersion: 'V3',
    approvedBy: 'Dr. Amina Rashid (R&D)', publishedToSap: true, lastUpdated: iso('2026-06-12T10:32:00Z') },
  { id: 'TM4', realMaterialCode: 'RM-3001', realMaterialName: 'Herbal Extract Blend',
    dummySapMaterialCode: 'RM-Z0001', realComponent: 'Herbal Extract Blend', dummyComponent: 'REF_H2E5_001',
    realQty: 8, realUom: 'KG', sapFakeQty: 2, sapFakeUom: 'EA', factorType: 'MANUAL', factorValue: null,
    mappingStatus: 'Published', lockStatus: 'Locked', recipeVersion: 'V3',
    approvedBy: 'Dr. Amina Rashid (R&D)', publishedToSap: true, lastUpdated: iso('2026-06-12T10:33:00Z') },
  { id: 'TM5', realMaterialCode: 'FG-1002', realMaterialName: 'Chicken Spice Premium',
    dummySapMaterialCode: 'FG-SEC-0002', realComponent: '—', dummyComponent: 'REF_FG_K2M4_002',
    realQty: 100, realUom: 'KG', sapFakeQty: 1, sapFakeUom: 'EA', factorType: 'FIXED_EA', factorValue: 1,
    mappingStatus: 'Mapped', lockStatus: 'Unlocked', recipeVersion: 'V2',
    approvedBy: null, publishedToSap: false, lastUpdated: iso('2026-06-24T16:05:00Z') },
  { id: 'TM6', realMaterialCode: 'RM-3015', realMaterialName: 'Citrus Emulsion Concentrate',
    dummySapMaterialCode: 'RM-Z0005', realComponent: 'Citrus Emulsion Concentrate', dummyComponent: 'REF_C9E2_005',
    realQty: 6.5, realUom: 'L', sapFakeQty: 1, sapFakeUom: 'EA', factorType: 'RATIO', factorValue: 6.5,
    mappingStatus: 'Mapped', lockStatus: 'Unlocked', recipeVersion: 'V2',
    approvedBy: null, publishedToSap: false, lastUpdated: iso('2026-06-24T16:06:00Z') },
  { id: 'TM7', realMaterialCode: 'FG-1003', realMaterialName: 'Biryani Mix Secure Formula',
    dummySapMaterialCode: 'FG-SEC-0003', realComponent: '—', dummyComponent: 'REF_FG_B8Q1_003',
    realQty: 100, realUom: 'KG', sapFakeQty: 1, sapFakeUom: 'EA', factorType: 'FIXED_EA', factorValue: 1,
    mappingStatus: 'Pending', lockStatus: 'Unlocked', recipeVersion: 'V1',
    approvedBy: null, publishedToSap: false, lastUpdated: iso('2026-06-30T09:45:00Z') },
];

// ---------------------------------------------------------------------------
// Field mapping reference (portal ↔ SAP)
// ---------------------------------------------------------------------------
export const fieldMappings = [
  { category: 'Materials', portalView: 'Real finished good (e.g. Masala Mix A)', sapView: 'Coded FG (FG-SEC-0001 / REF_FG_X7G9_001)', rule: 'Token generation per material', visibility: 'Real: R&D/QA/Fin/Admin only', notes: 'Mapping held in Token Registry' },
  { category: 'Materials', portalView: 'Real raw material (e.g. Secret Spice Blend X7)', sapView: 'Coded RM (RM-Z0003 / REF_X7G9_003)', rule: 'Token generation per component', visibility: 'Real: R&D/QA/Fin/Admin only', notes: 'SAP description carries no meaning' },
  { category: 'Suppliers / Vendors', portalView: 'Real supplier (Supplier Alpha Foods)', sapView: 'Dummy vendor (VEN-90012 / SUPP_X7)', rule: 'One dummy vendor per real supplier', visibility: 'Real: R&D/Fin/Admin only', notes: 'Contacts & terms stay in portal' },
  { category: 'Documents & Numbers', portalView: 'Portal document reference', sapView: 'Same SAP number range (PR/PO/GRN)', rule: 'Numbers shared; content coded', visibility: 'All roles see numbers', notes: 'Coded content only in SAP' },
  { category: 'BOM', portalView: 'Real components + real quantities', sapView: 'Coded components + factorized quantities', rule: 'Factorization engine per item', visibility: 'Real qty: R&D/QA/Fin/Admin', notes: '1 EA = mapped real qty' },
  { category: 'Routing / Recipe', portalView: 'Real operations, SOPs, temp/speed', sapView: 'Generic operation text, safe work centers', rule: 'Generic text substitution', visibility: 'SOP: R&D/QA/Admin only', notes: 'Durations kept if safe' },
  { category: 'Purchase', portalView: 'PR with real material & supplier', sapView: 'Same PR no. with coded material', rule: 'Material/vendor tokens applied', visibility: 'SAP Ops sees coded only', notes: 'MRP works on coded stock' },
  { category: 'Purchase', portalView: 'PO with real price & quantity', sapView: 'Same PO no., placeholder price, fake qty', rule: 'Placeholder 1.00 USD, factorized qty', visibility: 'Real price: Fin/Admin only', notes: 'Legal PO PDF issued from portal' },
  { category: 'Purchase', portalView: 'GRN against real PO', sapView: 'Coded material document (mat. doc)', rule: 'Movement label preserved', visibility: 'Real qty: authorized only', notes: 'Stock to Quality Inspection' },
  { category: 'Production', portalView: 'Planned order (synced from SAP mock)', sapView: 'Planned order on coded FG', rule: 'Order numbers synced 1:1', visibility: 'All see order numbers', notes: 'Portal enriches with real names' },
  { category: 'Production', portalView: 'Process order with real components', sapView: 'Process order with coded components', rule: 'BOM tokens + factorized qty', visibility: 'Real components: authorized only', notes: 'Release gated in portal' },
  { category: 'Production', portalView: 'Confirmation with actual real qty', sapView: 'Coded movement + goods issue', rule: 'Reverse factorization in portal', visibility: 'Real actuals: authorized only', notes: 'SAP consumes fake qty' },
  { category: 'Production', portalView: 'FG receipt with real output', sapView: 'Coded FG stock receipt', rule: 'FG token + factorized qty', visibility: 'Real output: authorized only', notes: 'Material doc generated' },
  { category: 'Costing', portalView: 'Real cost estimate (component costs)', sapView: 'Placeholder standard price (1.00)', rule: 'Placeholder substitution', visibility: 'Real cost: Fin/Admin only', notes: 'True costing runs in portal' },
];

// ---------------------------------------------------------------------------
// Integration monitor (mock adapter events)
// ---------------------------------------------------------------------------
export const integrationEvents = [
  { id: 'IE1', timestamp: iso('2026-07-02T09:14:00Z'), direction: 'Outbound', adapter: 'Excel Handoff',
    object: 'SAP Safe Export — Full Payload', status: 'Success', message: 'Workbook generated · 7 sheets · leakage validation passed (0 findings)' },
  { id: 'IE2', timestamp: iso('2026-07-01T16:40:00Z'), direction: 'Outbound', adapter: 'Excel Handoff',
    object: 'BOM_Coded · BOM-000123', status: 'Success', message: 'Coded BOM handed to SAP master data team' },
  { id: 'IE3', timestamp: iso('2026-07-01T11:22:00Z'), direction: 'Inbound', adapter: 'Manual Sync (Mock)',
    object: 'PLO-000010002007', status: 'Success', message: 'Planned order synced into portal mirror' },
  { id: 'IE4', timestamp: iso('2026-06-30T10:05:00Z'), direction: 'Outbound', adapter: 'Excel Handoff',
    object: 'SAP Safe Export — Purchase Cycle', status: 'Warning', message: 'Export re-run: 1 sheet regenerated after data refresh' },
  { id: 'IE5', timestamp: iso('2026-06-28T09:00:00Z'), direction: '—', adapter: 'SAP Integration Suite',
    object: 'Future Adapter', status: 'Planned', message: 'Released APIs via Communication Arrangements — not yet connected' },
];

export const adapters = [
  { name: 'Excel Handoff', mode: 'Active (Mock Phase)', status: 'Active', detail: 'Validated SAP-safe workbooks handed to SAP master data / operations teams.' },
  { name: 'SAP Integration Suite', mode: 'Future Adapter', status: 'Planned', detail: 'iFlows calling released SAP Public Cloud APIs; managed via Communication Arrangements.' },
  { name: 'Released SAP APIs', mode: 'Future Adapter', status: 'Planned', detail: 'Standard OData/SOAP released APIs for material, BOM, recipe, PR/PO, confirmations.' },
  { name: 'SAP Business Events', mode: 'Future Adapter', status: 'Planned', detail: 'Event subscriptions (planned order created, GR posted) to sync SAP → portal mirror.' },
  { name: 'Custom CDS / RAP APIs', mode: 'Future Adapter', status: 'Planned', detail: 'Custom released endpoints where standard APIs have gaps.' },
  { name: 'Backend Proxy Adapter', mode: 'Future Adapter', status: 'Planned', detail: 'FastAPI proxy holding credentials server-side; portal never talks to SAP directly.' },
];

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
export const settings = {
  users: [
    { id: 'ADM-USR-001', name: 'Hassaan Ahmed', role: 'ADMIN', dept: 'System Administration', active: true },
    { id: 'RND-USR-014', name: 'Dr. Amina Rashid', role: 'RND', dept: 'R&D — Formulation', active: true },
    { id: 'QA-USR-007', name: 'Bilal Hussain', role: 'QA', dept: 'Quality Assurance', active: true },
    { id: 'FIN-USR-021', name: 'Sana Malik', role: 'FIN', dept: 'Finance & Controlling', active: true },
    { id: 'OPS-USR-102', name: 'Imran Siddiqui', role: 'SAP_OPS', dept: 'SAP Operations', active: true },
    { id: 'AUD-USR-003', name: 'Fatima Zaidi', role: 'AUDITOR', dept: 'Internal Audit', active: true },
  ],
  maskingRules: [
    { id: 'MR1', field: 'Real ingredient / material names', rndVisible: true, qaVisible: true, finVisible: true, sapOpsVisible: false, auditorVisible: false },
    { id: 'MR2', field: 'Real quantities & UoM', rndVisible: true, qaVisible: true, finVisible: true, sapOpsVisible: false, auditorVisible: false },
    { id: 'MR3', field: 'Real supplier identity', rndVisible: true, qaVisible: false, finVisible: true, sapOpsVisible: false, auditorVisible: false },
    { id: 'MR4', field: 'Real costs & prices', rndVisible: false, qaVisible: false, finVisible: true, sapOpsVisible: false, auditorVisible: false },
    { id: 'MR5', field: 'SOPs & process instructions', rndVisible: true, qaVisible: true, finVisible: false, sapOpsVisible: false, auditorVisible: false },
    { id: 'MR6', field: 'Factorization mapping', rndVisible: true, qaVisible: true, finVisible: true, sapOpsVisible: false, auditorVisible: false },
  ],
  tokenPolicy: { fgPrefix: 'FG-SEC-', rmPrefix: 'RM-Z', refPrefix: 'REF_', vendorPrefix: 'VEN-9', placeholderPrice: 1.0, placeholderCurrency: 'USD' },
  exportWatermark: 'CONFIDENTIAL — FORMULA SHIELD RESTRICTED MAPPING EXPORT',
};

// ---------------------------------------------------------------------------
// Seed audit trail
// ---------------------------------------------------------------------------
export const auditLogs = [
  { id: 'AUD-00000021', timestamp: iso('2026-07-02T09:14:22Z'), user: 'Hassaan Ahmed', role: 'ADMIN',
    action: 'SAP Safe Excel exported', module: 'Excel Export Center', objectId: 'EXPORT-2026-07-02',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: 'Leakage validation passed — 0 findings across 412 scanned fields.' },
  { id: 'AUD-00000020', timestamp: iso('2026-07-02T09:13:58Z'), user: 'Hassaan Ahmed', role: 'ADMIN',
    action: 'Leakage validation passed', module: 'Excel Export Center', objectId: 'EXPORT-2026-07-02',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: 'SAP-safe payload scanned against 38 sensitive terms.' },
  { id: 'AUD-00000019', timestamp: iso('2026-07-01T15:02:41Z'), user: 'Imran Siddiqui', role: 'SAP_OPS',
    action: 'Access denied', module: 'Token Mapping Registry', objectId: '—',
    sensitiveDataAccessed: 'No', result: 'Denied', ip: '10.24.12.201', device: 'CORP-WS-0031 / Edge 126',
    details: 'SAP Operations role attempted to open token registry.' },
  { id: 'AUD-00000018', timestamp: iso('2026-07-01T11:47:03Z'), user: 'Sana Malik', role: 'FIN',
    action: 'Real cost viewed', module: 'Cost Estimate Cycle', objectId: 'CE-2026-0007',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.57', device: 'CORP-LT-0077 / Chrome 137',
    details: 'Component-level cost breakdown opened.' },
  { id: 'AUD-00000017', timestamp: iso('2026-06-30T09:45:12Z'), user: 'Dr. Amina Rashid', role: 'RND',
    action: 'BOM created', module: 'BOM / Formula', objectId: 'BOM-000125',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.57', device: 'CORP-LT-0077 / Chrome 137',
    details: 'Draft formula for Biryani Mix Secure Formula V1 (3 components).' },
  { id: 'AUD-00000016', timestamp: iso('2026-06-26T14:11:30Z'), user: 'Dr. Amina Rashid', role: 'RND',
    action: 'Routing / master recipe created', module: 'Master Recipe / Routing', objectId: 'RCP-50002',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: 'Chicken Spice Premium V2 — 3 operations, submitted to QA.' },
  { id: 'AUD-00000015', timestamp: iso('2026-06-24T16:06:44Z'), user: 'Dr. Amina Rashid', role: 'RND',
    action: 'Factorization assigned', module: 'Quantity Factorization', objectId: 'BOM-000124',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: 'RATIO factor 6.5 on Citrus Emulsion Concentrate → 1 EA.' },
  { id: 'AUD-00000014', timestamp: iso('2026-06-22T09:05:19Z'), user: 'Imran Siddiqui', role: 'SAP_OPS',
    action: 'Finished goods receipt posted', module: 'Production Orders', objectId: 'PROC-000010004001',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.12.201', device: 'CORP-WS-0031 / Edge 126',
    details: 'Coded FG receipt 5 EA · material document 5000001302.' },
  { id: 'AUD-00000013', timestamp: iso('2026-06-15T08:20:55Z'), user: 'Sana Malik', role: 'FIN',
    action: 'Production release gate approved', module: 'Restricted Order Gate', objectId: 'PROC-000010004001',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.8.57', device: 'CORP-LT-0077 / Chrome 137',
    details: 'Finance/Costing lane approved — all three gates complete.' },
  { id: 'AUD-00000012', timestamp: iso('2026-06-14T11:35:10Z'), user: 'Bilal Hussain', role: 'QA',
    action: 'Production release gate approved', module: 'Restricted Order Gate', objectId: 'PROC-000010004001',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.8.57', device: 'CORP-LT-0077 / Chrome 137',
    details: 'QA release lane approved.' },
  { id: 'AUD-00000011', timestamp: iso('2026-06-13T09:30:27Z'), user: 'Sana Malik', role: 'FIN',
    action: 'Cost estimate approved', module: 'Cost Estimate Cycle', objectId: 'CE-2026-0007',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.57', device: 'CORP-LT-0077 / Chrome 137',
    details: 'Masala Mix A V3 — real unit cost approved for release.' },
  { id: 'AUD-00000010', timestamp: iso('2026-06-12T10:31:40Z'), user: 'Bilal Hussain', role: 'QA',
    action: 'Recipe approved', module: 'Master Recipe / Routing', objectId: 'RCP-50001',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.57', device: 'CORP-LT-0077 / Chrome 137',
    details: 'Masala Mix A V3 recipe and BOM approved; mapping locked.' },
  { id: 'AUD-00000009', timestamp: iso('2026-06-12T10:30:02Z'), user: 'Dr. Amina Rashid', role: 'RND',
    action: 'Token mapping locked', module: 'Token Mapping Registry', objectId: 'BOM-000123',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: '5 component mappings locked for Masala Mix A V3.' },
  { id: 'AUD-00000008', timestamp: iso('2026-06-11T13:12:33Z'), user: 'Bilal Hussain', role: 'QA',
    action: 'Quality inspection decision recorded', module: 'GRN & Quality', objectId: 'IL-100001',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.8.57', device: 'CORP-LT-0077 / Chrome 137',
    details: 'Lot accepted → stock moved to unrestricted.' },
  { id: 'AUD-00000007', timestamp: iso('2026-06-10T09:40:21Z'), user: 'Imran Siddiqui', role: 'SAP_OPS',
    action: 'Goods receipt posted', module: 'GRN & Quality', objectId: 'GRN-6001234567',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.12.201', device: 'CORP-WS-0031 / Edge 126',
    details: 'Coded receipt 8 EA RM-Z0003 · material document 5000001234.' },
  { id: 'AUD-00000006', timestamp: iso('2026-06-04T10:18:09Z'), user: 'Hassaan Ahmed', role: 'ADMIN',
    action: 'Purchase order created', module: 'Procurement Control', objectId: 'PO-4600012895',
    sensitiveDataAccessed: 'Yes', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: 'Real PO to Supplier Alpha Foods · 250 KG Secret Spice Blend X7.' },
  { id: 'AUD-00000005', timestamp: iso('2026-06-02T08:02:44Z'), user: 'Dr. Amina Rashid', role: 'RND',
    action: 'Dummy token generated', module: 'Token Mapping Registry', objectId: 'RM-Z0003',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: 'Token minted for Secret Spice Blend X7 → RM-Z0003 / REF_X7G9_003.' },
  { id: 'AUD-00000004', timestamp: iso('2026-06-02T08:00:12Z'), user: 'Dr. Amina Rashid', role: 'RND',
    action: 'User login', module: 'Shell', objectId: 'RND-USR-014',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.8.112', device: 'CORP-LT-0142 / Edge 126',
    details: 'Session established (mock SSO).' },
  { id: 'AUD-00000003', timestamp: iso('2026-06-01T17:31:40Z'), user: 'Imran Siddiqui', role: 'SAP_OPS',
    action: 'User logout', module: 'Shell', objectId: 'OPS-USR-102',
    sensitiveDataAccessed: 'No', result: 'Success', ip: '10.24.12.201', device: 'CORP-WS-0031 / Edge 126',
    details: 'Session ended after 3h 12m (mock).' },
];

// ---------------------------------------------------------------------------
// Full seed
// ---------------------------------------------------------------------------
export const seedState = {
  __version: 3,
  suppliers,
  materials,
  boms,
  recipes,
  purchaseRequisitions,
  purchaseOrders,
  grns,
  inspections,
  invoices,
  processOrders,
  costEstimates,
  reconciliations,
  tokenMappings,
  fieldMappings,
  integrationEvents,
  adapters,
  settings,
  auditLogs,
};
