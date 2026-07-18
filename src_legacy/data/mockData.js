// =============================================================
// Formula Shield — Mock Data
// Premium boss-demo fixtures for portal/SAP dual master data.
// =============================================================

export const ROLES = {
  RND: 'R&D Authorized User',
  QA: 'QA Authorized User',
  FINANCE: 'Finance Authorized User',
  SAP_OPS: 'SAP Operations User',
  AUDITOR: 'Auditor',
  ADMIN: 'Admin',
};

export const USERS = [
  { id: 'u1', name: 'Waqas Zubair', role: ROLES.ADMIN, initials: 'WZ', email: 'waqas.zubair@tmcltd.ai', department: 'Information Security' },
  { id: 'u2', name: 'Fatima Noor', role: ROLES.RND, initials: 'FN', email: 'fatima.noor@tmcltd.ai', department: 'Research & Development' },
  { id: 'u3', name: 'Ayesha Khan', role: ROLES.QA, initials: 'AK', email: 'ayesha.khan@tmcltd.ai', department: 'Quality Assurance' },
  { id: 'u4', name: 'Bilal Ahmed', role: ROLES.FINANCE, initials: 'BA', email: 'bilal.ahmed@tmcltd.ai', department: 'Finance & Controlling' },
  { id: 'u5', name: 'Hassan Ali', role: ROLES.SAP_OPS, initials: 'HA', email: 'hassan.ali@tmcltd.ai', department: 'Plant Operations (SAP)' },
  { id: 'u6', name: 'Naveed Malik', role: ROLES.AUDITOR, initials: 'NM', email: 'naveed.malik@tmcltd.ai', department: 'Internal Audit' },
];

export const SENSITIVITY = ['Normal', 'Restricted', 'Critical'];

// =============================================================
// FMCG product categories (generic food-manufacturing families)
// Used for category cards on dashboard + filter chips
// =============================================================
export const PRODUCT_CATEGORIES = [
  { id: 'recipe-mixes',  label: 'Recipe Mixes',          icon: 'ChefHat',        accent: 'red',     protected: 24, published: 17, risk: 'Critical' },
  { id: 'plain-spices',  label: 'Plain Spices',          icon: 'Flame',          accent: 'amber',   protected: 18, published: 14, risk: 'Restricted' },
  { id: 'sauces',        label: 'Cooking Sauces',        icon: 'Soup',           accent: 'red',     protected: 12, published: 9,  risk: 'Critical' },
  { id: 'pastes',        label: 'Cooking Paste',         icon: 'Beaker',         accent: 'gold',    protected: 9,  published: 7,  risk: 'Restricted' },
  { id: 'accompaniments',label: 'Accompaniments',        icon: 'UtensilsCrossed',accent: 'cream',   protected: 7,  published: 5,  risk: 'Normal' },
  { id: 'desserts',      label: 'Desserts',              icon: 'IceCream',       accent: 'gold',    protected: 11, published: 8,  risk: 'Restricted' },
  { id: 'salt',          label: 'Salt',                  icon: 'Droplets',       accent: 'cream',   protected: 4,  published: 4,  risk: 'Normal' },
  { id: 'snacks',        label: 'Instant Noodles & Snacks', icon: 'Pizza',       accent: 'amber',   protected: 14, published: 10, risk: 'Restricted' },
];

// FMCG benefit chips shown on the executive hero
export const FMCG_BENEFITS = [
  { label: 'Halal / Compliance Ready',    icon: 'ShieldCheck' },
  { label: 'Recipe Mix Protection',       icon: 'Lock' },
  { label: 'Supplier Confidentiality',    icon: 'EyeOff' },
  { label: 'Cost Variance Control',       icon: 'TrendingUp' },
  { label: 'Batch & Production Traceability', icon: 'Activity' },
];

// Trust badges (hero strip)
export const TRUST_BADGES = [
  { title: 'Confidential Recipe Vault',  desc: 'Real master data lives only in the portal',         icon: 'ShieldCheck' },
  { title: 'Dummy SAP Operations',        desc: 'SAP runs on tokenized, sanitized operational data', icon: 'Database' },
  { title: 'End-to-End Audit Trail',      desc: 'Every sensitive access timestamped and exportable', icon: 'ScrollText' },
];

// =============================================================
// SAP master data field definitions (for Migration Cockpit export)
// These mirror standard SAP S/4HANA migration template columns.
// =============================================================

export const SAP_MATERIAL_TYPES = [
  { code: 'FERT', label: 'FERT — Finished Product' },
  { code: 'HALB', label: 'HALB — Semi-Finished' },
  { code: 'ROH',  label: 'ROH — Raw Material' },
  { code: 'HIBE', label: 'HIBE — Operating Supplies' },
  { code: 'VERP', label: 'VERP — Packaging' },
];

export const SAP_MRP_TYPES = [
  { code: 'PD', label: 'PD — MRP' },
  { code: 'VB', label: 'VB — Manual reorder point' },
  { code: 'VV', label: 'VV — Forecast-based' },
  { code: 'ND', label: 'ND — No planning' },
];

export const SAP_PROCUREMENT_TYPES = [
  { code: 'E', label: 'E — In-house production' },
  { code: 'F', label: 'F — External procurement' },
  { code: 'X', label: 'X — Both procurement types' },
];

export const SAP_BOM_USAGE = [
  { code: '1', label: '1 — Production' },
  { code: '2', label: '2 — Engineering / Design' },
  { code: '3', label: '3 — Universal' },
  { code: '5', label: '5 — Sales & Distribution' },
];

export const SAP_BOM_STATUS = [
  { code: '01', label: '01 — Active' },
  { code: '02', label: '02 — Inactive' },
  { code: '03', label: '03 — Locked' },
];

export const SAP_CONTROL_KEYS = [
  { code: 'PI01', label: 'PI01 — Process Industry Standard' },
  { code: 'PI02', label: 'PI02 — Process w/o Confirmation' },
  { code: 'PI03', label: 'PI03 — Process External' },
];

export const SAP_ITEM_CATEGORIES = [
  { code: 'L', label: 'L — Stock Item' },
  { code: 'N', label: 'N — Non-Stock Item' },
  { code: 'T', label: 'T — Text Item' },
  { code: 'D', label: 'D — Document Item' },
];

export const SAP_VALUATION_CLASSES = [
  { code: '3000', label: '3000 — Raw Materials' },
  { code: '7900', label: '7900 — Semi-Finished' },
  { code: '7920', label: '7920 — Finished Products' },
];

export const SAP_PLANTS = [
  { code: 'PL01', label: 'PL01 — Lahore Plant' },
  { code: 'PL02', label: 'PL02 — Karachi Plant' },
];

export const SAP_DIVISIONS = [
  { code: '10', label: '10 — Food & Beverage' },
  { code: '20', label: '20 — Nutraceuticals' },
  { code: '30', label: '30 — Pharmaceutical' },
  { code: '40', label: '40 — Bakery' },
];

export const SAP_MATERIAL_GROUPS = [
  { code: 'FOOD-BLEND',  label: 'FOOD-BLEND — Spice Blends' },
  { code: 'BEVERAGE',    label: 'BEVERAGE — Beverage Bases' },
  { code: 'NUTRA',       label: 'NUTRA — Nutraceuticals' },
  { code: 'PHARMA-COAT', label: 'PHARMA-COAT — Pharma Coatings' },
  { code: 'BAKERY',      label: 'BAKERY — Bakery Improvers' },
  { code: 'RAW-SPICE',   label: 'RAW-SPICE — Spice Inputs' },
  { code: 'RAW-CHEM',    label: 'RAW-CHEM — Chemical Inputs' },
  { code: 'RAW-BOT',     label: 'RAW-BOT — Botanical Inputs' },
];

export const SAP_WORK_CENTERS = [
  { code: 'WC-MIX-01',  label: 'WC-MIX-01 — Main Mixer #1' },
  { code: 'WC-MIX-02',  label: 'WC-MIX-02 — Auxiliary Mixer' },
  { code: 'WC-BLEND-1', label: 'WC-BLEND-1 — Blending Line' },
  { code: 'WC-FILL-1',  label: 'WC-FILL-1 — Filling Line' },
  { code: 'WC-PACK-1',  label: 'WC-PACK-1 — Packing Line' },
  { code: 'WC-QA-LAB',  label: 'WC-QA-LAB — QA Sampling' },
];

export const SAP_STORAGE_LOCS = [
  { code: '0001', label: '0001 — Standard' },
  { code: 'R001', label: 'R001 — Restricted Cage' },
  { code: 'Q001', label: 'Q001 — Quarantine' },
];

// Default SAP master data profile applied to a finished good recipe.
// Override at recipe level via `recipe.sapMaster`.
export const DEFAULT_FG_SAP_MASTER = {
  materialType:      'FERT',
  materialGroup:     'FOOD-BLEND',
  division:          '10',
  plant:             'PL01',
  baseUom:           'KG',
  mrpType:           'PD',
  mrpController:     '001',
  lotSizeMin:        1,
  lotSizeMax:        9999999,
  procurementType:   'E',
  valuationClass:    '7920',
  priceControl:      'S',   // Standard price
  currency:          'USD',
  storageLocation:   '0001',
  industrySector:    'M',   // Mechanical Engineering (Food maps here in many systems)
  oldMaterialNumber: '',
  bomBaseQty:        1000,
  bomBaseUom:        'KG',
  bomUsage:          '1',
  bomAltGroup:       '01',
  bomStatus:         '01',
  bomValidFrom:      '2026-05-14',
  bomValidTo:        '9999-12-31',
  recipeType:        '2',  // Master Recipe
  recipeStatus:      '4',  // Released
};

// Default SAP master data for a raw ingredient.
export const DEFAULT_INGREDIENT_SAP_MASTER = {
  materialType:    'ROH',
  materialGroup:   'RAW-SPICE',
  baseUom:         'EA',   // dummy unit to obscure real qty
  mrpType:         'PD',
  procurementType: 'F',
  valuationClass:  '3000',
  priceControl:    'V',    // Moving average price
  currency:        'USD',
  storageLocation: '0001',
  backflush:       'X',
  industrySector:  'M',
};

// Default SAP master data for an operation.
export const DEFAULT_OPERATION_SAP_MASTER = {
  workCenter:    'WC-MIX-01',
  controlKey:    'PI01',
  setupTimeMin:  5,
  machineTimeMin: 10,
  laborTimeMin:  3,
  baseQty:       1000,
  baseUom:       'KG',
};

// ---------- Recipes ----------
export const RECIPES = [
  {
    id: 'r1',
    code: 'FG-MMA-001',
    name: 'Karahi Masala Master Blend',
    category: 'Spice Blend',
    version: 'v3.2',
    status: 'Approved',
    sensitivity: 'Critical',
    createdBy: 'Fatima Noor',
    approvedBy: 'Ayesha Khan',
    effectiveDate: '2026-04-12',
    lastUpdated: '2026-05-08',
    published: true,
    realCost: 482.15,
    placeholderCost: 100.0,
    ingredients: [
      { id: 'i1', step: '0010', name: 'Red Chili Powder', qty: 120, uom: 'KG', purpose: 'Base Spice', supplier: 'Lahore Spice House', supplierCode: 'SUPP_R1', sensitivity: 'Normal', dummyMaterial: 'REF_X7G9_001', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i2', step: '0010', name: 'Coriander Powder', qty: 80, uom: 'KG', purpose: 'Flavor Body', supplier: 'Karachi Agri Traders', supplierCode: 'SUPP_R2', sensitivity: 'Normal', dummyMaterial: 'REF_X7G9_002', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i3', step: '0020', name: 'Secret Spice Blend X7', qty: 32.5, uom: 'KG', purpose: 'Signature Flavor', supplier: 'Confidential Supplier A', supplierCode: 'SUPP_X7', sensitivity: 'Critical', dummyMaterial: 'REF_X7G9_003', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i4', step: '0040', name: 'Stabilizer Q4', qty: 4.2, uom: 'KG', purpose: 'Texture Control', supplier: 'Confidential Supplier Q', supplierCode: 'SUPP_Q4', sensitivity: 'Restricted', dummyMaterial: 'REF_X7G9_004', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i5', step: '0010', name: 'Salt', qty: 18, uom: 'KG', purpose: 'Taste Balance', supplier: 'National Salt Co.', supplierCode: 'SUPP_R3', sensitivity: 'Normal', dummyMaterial: 'REF_X7G9_005', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i6', step: '0010', name: 'Anti-caking Agent', qty: 2, uom: 'KG', purpose: 'Flow Control', supplier: 'AgriChem Partners', supplierCode: 'SUPP_R9', sensitivity: 'Restricted', dummyMaterial: 'REF_X7G9_006', dummyQty: 1, dummyUom: 'EA' },
    ],
    operations: [
      { op: '0010', step: 'Pre-blend base spices', time: '12 min', temp: '24°C', speed: '60 RPM', sop: 'SOP-MMA-01', sensitivity: 'Normal' },
      { op: '0020', step: 'Add Secret Spice Blend X7', time: '6 min', temp: '24°C', speed: '40 RPM', sop: 'SOP-MMA-02', sensitivity: 'Critical' },
      { op: '0030', step: 'Mix for 18 minutes', time: '18 min', temp: '26°C', speed: '90 RPM', sop: 'SOP-MMA-03', sensitivity: 'Normal' },
      { op: '0040', step: 'Add Stabilizer Q4', time: '4 min', temp: '26°C', speed: '30 RPM', sop: 'SOP-MMA-04', sensitivity: 'Restricted' },
      { op: '0050', step: 'QA sample check', time: '8 min', temp: 'ambient', speed: '-', sop: 'SOP-MMA-05', sensitivity: 'Normal' },
      { op: '0060', step: 'Pack and seal', time: '10 min', temp: 'ambient', speed: '-', sop: 'SOP-MMA-06', sensitivity: 'Normal' },
    ],
  },
  {
    id: 'r2',
    code: 'FG-CSP-002',
    name: 'Tikka Marination Premium Mix',
    category: 'Spice Blend',
    version: 'v2.4',
    status: 'Frozen',
    sensitivity: 'Critical',
    createdBy: 'Fatima Noor',
    approvedBy: 'Ayesha Khan',
    effectiveDate: '2026-03-01',
    lastUpdated: '2026-05-04',
    published: true,
    realCost: 612.5,
    placeholderCost: 120.0,
    ingredients: [
      { id: 'i7', step: '0010', name: 'Paprika Powder', qty: 90, uom: 'KG', purpose: 'Color & Body', supplier: 'Iberico Spices', supplierCode: 'SUPP_R4', sensitivity: 'Normal', dummyMaterial: 'REF_CSP_001', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i8', step: '0010', name: 'Garlic Powder', qty: 24, uom: 'KG', purpose: 'Aroma', supplier: 'Punjab Agri Foods', supplierCode: 'SUPP_R5', sensitivity: 'Normal', dummyMaterial: 'REF_CSP_002', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i9', step: '0020', name: 'Smoke Essence Z3', qty: 1.6, uom: 'L', purpose: 'Signature Aroma', supplier: 'Confidential Supplier Z', supplierCode: 'SUPP_Z3', sensitivity: 'Critical', dummyMaterial: 'REF_CSP_003', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i10', step: '0030', name: 'Yeast Extract W2', qty: 6.5, uom: 'KG', purpose: 'Umami Booster', supplier: 'Confidential Supplier W', supplierCode: 'SUPP_W2', sensitivity: 'Restricted', dummyMaterial: 'REF_CSP_004', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i11', step: '0010', name: 'Salt', qty: 15, uom: 'KG', purpose: 'Taste Balance', supplier: 'National Salt Co.', supplierCode: 'SUPP_R3', sensitivity: 'Normal', dummyMaterial: 'REF_CSP_005', dummyQty: 1, dummyUom: 'EA' },
    ],
    operations: [
      { op: '0010', step: 'Pre-blend base + salt', time: '10 min', temp: '24°C', speed: '60 RPM', sop: 'SOP-CSP-01', sensitivity: 'Normal' },
      { op: '0020', step: 'Inject Smoke Essence Z3', time: '5 min', temp: '22°C', speed: '40 RPM', sop: 'SOP-CSP-02', sensitivity: 'Critical' },
      { op: '0030', step: 'Add Yeast Extract W2', time: '6 min', temp: '24°C', speed: '50 RPM', sop: 'SOP-CSP-03', sensitivity: 'Restricted' },
      { op: '0040', step: 'Final blend & sieve', time: '15 min', temp: '24°C', speed: '90 RPM', sop: 'SOP-CSP-04', sensitivity: 'Normal' },
      { op: '0050', step: 'QA sample check', time: '8 min', temp: 'ambient', speed: '-', sop: 'SOP-CSP-05', sensitivity: 'Normal' },
      { op: '0060', step: 'Pack and seal', time: '10 min', temp: 'ambient', speed: '-', sop: 'SOP-CSP-06', sensitivity: 'Normal' },
    ],
  },
  {
    id: 'r3',
    code: 'FG-BSB-003',
    name: 'Beverage Syrup Base',
    category: 'Beverage',
    version: 'v1.7',
    status: 'In Review',
    sensitivity: 'Critical',
    createdBy: 'Fatima Noor',
    approvedBy: null,
    effectiveDate: '2026-05-20',
    lastUpdated: '2026-05-09',
    published: false,
    realCost: 318.0,
    placeholderCost: 80.0,
    ingredients: [
      { id: 'i12', step: '0010', name: 'Cane Sugar', qty: 240, uom: 'KG', purpose: 'Sweetener', supplier: 'Sindh Sugar Mills', supplierCode: 'SUPP_R6', sensitivity: 'Normal', dummyMaterial: 'REF_BSB_001', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i13', step: '0010', name: 'Citric Acid', qty: 7.5, uom: 'KG', purpose: 'Acidity', supplier: 'BioAcid Pharma', supplierCode: 'SUPP_R7', sensitivity: 'Normal', dummyMaterial: 'REF_BSB_002', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i14', step: '0020', name: 'Botanical Extract V9', qty: 2.4, uom: 'L', purpose: 'Signature Flavor', supplier: 'Confidential Supplier V', supplierCode: 'SUPP_V9', sensitivity: 'Critical', dummyMaterial: 'REF_BSB_003', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i15', step: '0030', name: 'Color Blend M4', qty: 0.9, uom: 'L', purpose: 'Brand Color', supplier: 'Confidential Supplier M', supplierCode: 'SUPP_M4', sensitivity: 'Restricted', dummyMaterial: 'REF_BSB_004', dummyQty: 1, dummyUom: 'EA' },
    ],
    operations: [
      { op: '0010', step: 'Dissolve sugar in water', time: '20 min', temp: '70°C', speed: '120 RPM', sop: 'SOP-BSB-01', sensitivity: 'Normal' },
      { op: '0020', step: 'Inject Botanical Extract V9', time: '4 min', temp: '40°C', speed: '50 RPM', sop: 'SOP-BSB-02', sensitivity: 'Critical' },
      { op: '0030', step: 'Add Color Blend M4', time: '3 min', temp: '40°C', speed: '40 RPM', sop: 'SOP-BSB-03', sensitivity: 'Restricted' },
      { op: '0040', step: 'Cool to 22°C', time: '25 min', temp: '22°C', speed: '20 RPM', sop: 'SOP-BSB-04', sensitivity: 'Normal' },
      { op: '0050', step: 'QA sample check', time: '8 min', temp: 'ambient', speed: '-', sop: 'SOP-BSB-05', sensitivity: 'Normal' },
      { op: '0060', step: 'Fill into bulk drums', time: '12 min', temp: 'ambient', speed: '-', sop: 'SOP-BSB-06', sensitivity: 'Normal' },
    ],
  },
  {
    id: 'r4',
    code: 'FG-HEB-004',
    name: 'Herbal Extract Blend',
    category: 'Nutraceutical',
    version: 'v4.1',
    status: 'Published',
    sensitivity: 'Critical',
    createdBy: 'Fatima Noor',
    approvedBy: 'Ayesha Khan',
    effectiveDate: '2026-02-15',
    lastUpdated: '2026-04-28',
    published: true,
    realCost: 891.4,
    placeholderCost: 200.0,
    ingredients: [
      { id: 'i16', step: '0010', name: 'Ashwagandha Powder', qty: 50, uom: 'KG', purpose: 'Adaptogen base', supplier: 'Ayurveda Imports', supplierCode: 'SUPP_R8', sensitivity: 'Normal', dummyMaterial: 'REF_HEB_001', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i17', step: '0010', name: 'Turmeric Extract', qty: 20, uom: 'KG', purpose: 'Anti-inflammatory', supplier: 'BioRoot Labs', supplierCode: 'SUPP_R9', sensitivity: 'Normal', dummyMaterial: 'REF_HEB_002', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i18', step: '0020', name: 'Proprietary Herb Mix L8', qty: 8.5, uom: 'KG', purpose: 'Signature core', supplier: 'Confidential Supplier L', supplierCode: 'SUPP_L8', sensitivity: 'Critical', dummyMaterial: 'REF_HEB_003', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i19', step: '0030', name: 'Bio Enhancer K2', qty: 1.4, uom: 'KG', purpose: 'Absorption boost', supplier: 'Confidential Supplier K', supplierCode: 'SUPP_K2', sensitivity: 'Restricted', dummyMaterial: 'REF_HEB_004', dummyQty: 1, dummyUom: 'EA' },
    ],
    operations: [
      { op: '0010', step: 'Mill base powders', time: '14 min', temp: '24°C', speed: '80 RPM', sop: 'SOP-HEB-01', sensitivity: 'Normal' },
      { op: '0020', step: 'Add Proprietary Herb Mix L8', time: '5 min', temp: '24°C', speed: '40 RPM', sop: 'SOP-HEB-02', sensitivity: 'Critical' },
      { op: '0030', step: 'Spray Bio Enhancer K2', time: '4 min', temp: '24°C', speed: '30 RPM', sop: 'SOP-HEB-03', sensitivity: 'Restricted' },
      { op: '0040', step: 'Final blend', time: '18 min', temp: '24°C', speed: '90 RPM', sop: 'SOP-HEB-04', sensitivity: 'Normal' },
      { op: '0050', step: 'Microbiological QA', time: '12 min', temp: 'ambient', speed: '-', sop: 'SOP-HEB-05', sensitivity: 'Normal' },
      { op: '0060', step: 'Sachet pack', time: '14 min', temp: 'ambient', speed: '-', sop: 'SOP-HEB-06', sensitivity: 'Normal' },
    ],
  },
  {
    id: 'r5',
    code: 'FG-PCF-005',
    name: 'Pharma Coating Formula',
    category: 'Pharmaceutical',
    version: 'v1.0',
    status: 'Draft',
    sensitivity: 'Critical',
    createdBy: 'Fatima Noor',
    approvedBy: null,
    effectiveDate: '2026-06-01',
    lastUpdated: '2026-05-10',
    published: false,
    realCost: 1245.8,
    placeholderCost: 300.0,
    ingredients: [
      { id: 'i20', step: '0010', name: 'HPMC Polymer', qty: 12, uom: 'KG', purpose: 'Film Former', supplier: 'PharmaPoly Inc.', supplierCode: 'SUPP_P1', sensitivity: 'Normal', dummyMaterial: 'REF_PCF_001', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i21', step: '0010', name: 'PEG 6000', qty: 3.4, uom: 'KG', purpose: 'Plasticizer', supplier: 'ChemPharm Global', supplierCode: 'SUPP_P2', sensitivity: 'Normal', dummyMaterial: 'REF_PCF_002', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i22', step: '0020', name: 'Functional Coating P9', qty: 1.2, uom: 'KG', purpose: 'Release Modifier', supplier: 'Confidential Supplier P', supplierCode: 'SUPP_P9', sensitivity: 'Critical', dummyMaterial: 'REF_PCF_003', dummyQty: 1, dummyUom: 'EA' },
    ],
    operations: [
      { op: '0010', step: 'Hydrate HPMC in water', time: '30 min', temp: '60°C', speed: '120 RPM', sop: 'SOP-PCF-01', sensitivity: 'Normal' },
      { op: '0020', step: 'Add PEG 6000', time: '6 min', temp: '60°C', speed: '80 RPM', sop: 'SOP-PCF-02', sensitivity: 'Normal' },
      { op: '0030', step: 'Inject Functional Coating P9', time: '4 min', temp: '40°C', speed: '60 RPM', sop: 'SOP-PCF-03', sensitivity: 'Critical' },
      { op: '0040', step: 'Cool & deaerate', time: '20 min', temp: '25°C', speed: '40 RPM', sop: 'SOP-PCF-04', sensitivity: 'Normal' },
      { op: '0050', step: 'Pharma QA test', time: '15 min', temp: 'ambient', speed: '-', sop: 'SOP-PCF-05', sensitivity: 'Normal' },
    ],
  },
  {
    id: 'r6',
    code: 'FG-BIM-006',
    name: 'Bakery Improver Mix',
    category: 'Bakery',
    version: 'v2.0',
    status: 'Approved',
    sensitivity: 'Restricted',
    createdBy: 'Fatima Noor',
    approvedBy: 'Ayesha Khan',
    effectiveDate: '2026-04-01',
    lastUpdated: '2026-05-02',
    published: true,
    realCost: 274.6,
    placeholderCost: 60.0,
    ingredients: [
      { id: 'i23', step: '0010', name: 'Wheat Flour Base', qty: 180, uom: 'KG', purpose: 'Carrier', supplier: 'Mill House Co.', supplierCode: 'SUPP_R10', sensitivity: 'Normal', dummyMaterial: 'REF_BIM_001', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i24', step: '0010', name: 'Soy Lecithin', qty: 6, uom: 'KG', purpose: 'Emulsifier', supplier: 'AgriChem Partners', supplierCode: 'SUPP_R9', sensitivity: 'Normal', dummyMaterial: 'REF_BIM_002', dummyQty: 1, dummyUom: 'EA' },
      { id: 'i25', step: '0020', name: 'Enzyme Blend E7', qty: 0.9, uom: 'KG', purpose: 'Dough Conditioner', supplier: 'Confidential Supplier E', supplierCode: 'SUPP_E7', sensitivity: 'Restricted', dummyMaterial: 'REF_BIM_003', dummyQty: 1, dummyUom: 'EA' },
    ],
    operations: [
      { op: '0010', step: 'Pre-mix flour and lecithin', time: '12 min', temp: '24°C', speed: '70 RPM', sop: 'SOP-BIM-01', sensitivity: 'Normal' },
      { op: '0020', step: 'Add Enzyme Blend E7', time: '5 min', temp: '24°C', speed: '40 RPM', sop: 'SOP-BIM-02', sensitivity: 'Restricted' },
      { op: '0030', step: 'Final blend', time: '15 min', temp: '24°C', speed: '90 RPM', sop: 'SOP-BIM-03', sensitivity: 'Normal' },
      { op: '0040', step: 'QA sample check', time: '8 min', temp: 'ambient', speed: '-', sop: 'SOP-BIM-04', sensitivity: 'Normal' },
      { op: '0050', step: 'Pack & seal', time: '10 min', temp: 'ambient', speed: '-', sop: 'SOP-BIM-05', sensitivity: 'Normal' },
    ],
  },
];

// =============================================================
// Model A Flow — Materials (FG-level master records)
// "Portal Creates, SAP Executes"
// Materials map 1:1 to existing recipes but add Model-A flow state.
// =============================================================
export const MODEL_A_MATERIALS = RECIPES.map((r, idx) => ({
  id:                 `ma${idx + 1}`,
  recipeId:           r.id,
  realMaterialCode:   `FS-${r.code.replace('FG-', '')}`,
  realMaterialName:   r.name,
  productCategory:    r.category,
  baseUom:            r.sapMaster?.baseUom || 'KG',
  plant:              r.sapMaster?.plant || 'PL01',
  version:            r.version,
  sensitivity:        r.sensitivity,
  dummySapMaterial:   `REF_FG_X7G9_${String(idx + 1).padStart(3, '0')}`,
  dummySapDescription:`Finished Product Ref ${String(idx + 1).padStart(3, '0')}`,
  // Stepper state
  steps: {
    material:      r.status !== 'Draft',
    bom:           r.status !== 'Draft',
    routing:       r.status !== 'Draft',
    factorization: ['Approved','Frozen','Published'].includes(r.status),
    validation:    ['Approved','Frozen','Published'].includes(r.status),
    publish:       r.status === 'Published',
  },
  defaultFactorType: 'FIXED_ONE_EA',
  status:            r.status,
  createdBy:         r.createdBy,
  createdAt:         r.lastUpdated,
  publishedAt:       r.published ? r.lastUpdated : null,
  // Approvals captured during Step 5
  approvals:         r.status === 'Published' || r.status === 'Frozen' || r.status === 'Approved'
    ? [
        { role: 'R&D Authorized User',     user: 'Fatima Noor', decision: 'Approved', at: r.lastUpdated, comments: 'Recipe authoring complete.' },
        { role: 'QA Authorized User',      user: 'Ayesha Khan', decision: 'Approved', at: r.lastUpdated, comments: 'Quality checkpoints verified.' },
        { role: 'Finance Authorized User', user: 'Bilal Ahmed', decision: 'Approved', at: r.lastUpdated, comments: 'Costing sign-off.' },
      ]
    : [],
}));

// Model A KPIs
export const MODEL_A_KPI = {
  portalMaterialsCreated:       MODEL_A_MATERIALS.length,
  bomsCreatedInPortal:          MODEL_A_MATERIALS.filter((m) => m.steps.bom).length,
  routingsCreatedInPortal:      MODEL_A_MATERIALS.filter((m) => m.steps.routing).length,
  dummySapMaterialsPublished:   MODEL_A_MATERIALS.filter((m) => m.steps.publish).length,
  factorizedBomComponents:      RECIPES.reduce((s, r) => s + r.ingredients.length, 0),
  activeTokenMappings:          RECIPES.reduce((s, r) => s + r.ingredients.length, 0) + RECIPES.length,
  approvalPending:              MODEL_A_MATERIALS.filter((m) => !m.steps.validation).length,
  sapLeakageRisk:               0,
};

// ---------- Token Registry ----------
export const TOKEN_REGISTRY = RECIPES.flatMap(r => r.ingredients.map((ing, idx) => ({
  tokenId: `TKN-${r.code.replace('FG-', '')}-${String(idx + 1).padStart(3, '0')}`,
  recipeId: r.id,
  recipeCode: r.code,
  realIngredient: ing.name,
  dummyMaterial: ing.dummyMaterial,
  dummyDescription: `Restricted Component ${String(idx + 1).padStart(3, '0')}`,
  realSupplier: ing.supplier,
  dummySupplier: ing.supplierCode,
  realQty: `${ing.qty} ${ing.uom}`,
  dummyQty: `${ing.dummyQty} ${ing.dummyUom}`,
  version: r.version,
  lockStatus: r.status === 'Approved' || r.status === 'Published' || r.status === 'Frozen' ? 'Locked' : 'Open',
  createdBy: 'Fatima Noor',
  createdAt: r.lastUpdated,
  sensitivity: ing.sensitivity,
})));

// ---------- Procurement: SAP dummy POs + portal real POs ----------
export const PROCUREMENT_DOCS = [
  { id: 'PO-001', sapPo: '4500001234', dummyMaterial: 'REF_X7G9_003', dummySupplier: 'SUPP_X7', dummyQty: 1, dummyUom: 'EA', placeholderPrice: 100.0, sapStatus: 'Released', realIngredient: 'Secret Spice Blend X7', realSupplier: 'Confidential Supplier A', realQty: '32.5 KG', realPrice: 4820.5, portalStatus: 'Real PO Generated', sentToSupplier: true, invoiceStatus: 'Awaiting', recipeId: 'r1', date: '2026-05-08' },
  { id: 'PO-002', sapPo: '4500001235', dummyMaterial: 'REF_X7G9_004', dummySupplier: 'SUPP_Q4', dummyQty: 1, dummyUom: 'EA', placeholderPrice: 100.0, sapStatus: 'Released', realIngredient: 'Stabilizer Q4', realSupplier: 'Confidential Supplier Q', realQty: '4.2 KG', realPrice: 1240.8, portalStatus: 'Sent to Supplier', sentToSupplier: true, invoiceStatus: 'Invoice Received', recipeId: 'r1', date: '2026-05-07' },
  { id: 'PO-003', sapPo: '4500001236', dummyMaterial: 'REF_CSP_003', dummySupplier: 'SUPP_Z3', dummyQty: 1, dummyUom: 'EA', placeholderPrice: 120.0, sapStatus: 'Pending Portal', realIngredient: 'Smoke Essence Z3', realSupplier: 'Confidential Supplier Z', realQty: '1.6 L', realPrice: 2188.0, portalStatus: 'Awaiting Resolution', sentToSupplier: false, invoiceStatus: 'Not yet', recipeId: 'r2', date: '2026-05-09' },
  { id: 'PO-004', sapPo: '4500001237', dummyMaterial: 'REF_HEB_003', dummySupplier: 'SUPP_L8', dummyQty: 1, dummyUom: 'EA', placeholderPrice: 200.0, sapStatus: 'Released', realIngredient: 'Proprietary Herb Mix L8', realSupplier: 'Confidential Supplier L', realQty: '8.5 KG', realPrice: 6320.0, portalStatus: 'Real PO Generated', sentToSupplier: true, invoiceStatus: 'Awaiting', recipeId: 'r4', date: '2026-05-06' },
  { id: 'PO-005', sapPo: '4500001238', dummyMaterial: 'REF_BSB_003', dummySupplier: 'SUPP_V9', dummyQty: 1, dummyUom: 'EA', placeholderPrice: 80.0, sapStatus: 'Released', realIngredient: 'Botanical Extract V9', realSupplier: 'Confidential Supplier V', realQty: '2.4 L', realPrice: 1815.0, portalStatus: 'Sent to Supplier', sentToSupplier: true, invoiceStatus: 'Invoice Received', recipeId: 'r3', date: '2026-05-05' },
];

// Enrich seeded recipes with default SAP master data + per-row SAP fields on
// ingredients and operations. Real authoring will collect/override these in
// the Secure Recipe Master draft form.
const _categoryToMatGroup = {
  'Spice Blend':    'FOOD-BLEND',
  'Beverage':       'BEVERAGE',
  'Nutraceutical':  'NUTRA',
  'Pharmaceutical': 'PHARMA-COAT',
  'Bakery':         'BAKERY',
};
const _categoryToDivision = {
  'Spice Blend':    '10',
  'Beverage':       '10',
  'Nutraceutical':  '20',
  'Pharmaceutical': '30',
  'Bakery':         '40',
};

RECIPES.forEach((r) => {
  r.sapMaster = {
    ...DEFAULT_FG_SAP_MASTER,
    materialGroup: _categoryToMatGroup[r.category] || DEFAULT_FG_SAP_MASTER.materialGroup,
    division:      _categoryToDivision[r.category] || DEFAULT_FG_SAP_MASTER.division,
    bomBaseQty:    1000,
    bomBaseUom:    'KG',
    recipeGroup:   `RG_${r.code.replace('FG-', '')}`,
    recipeNumber:  '01',
  };
  r.ingredients.forEach((ing) => {
    ing.sapMaster = {
      ...DEFAULT_INGREDIENT_SAP_MASTER,
      materialGroup: ing.sensitivity === 'Critical' ? 'RAW-CHEM' : 'RAW-SPICE',
    };
  });
  r.operations.forEach((op) => {
    // Best-effort: parse "12 min" -> 12
    const mins = parseInt(String(op.time).replace(/\D/g, ''), 10) || 5;
    op.sapMaster = {
      ...DEFAULT_OPERATION_SAP_MASTER,
      workCenter:    op.sensitivity === 'Critical' ? 'WC-MIX-02' : 'WC-MIX-01',
      controlKey:    'PI01',
      setupTimeMin:  2,
      machineTimeMin: mins,
      laborTimeMin:  Math.max(1, Math.round(mins / 4)),
      baseQty:       1000,
      baseUom:       'KG',
    };
  });
});

// ---------- Process Orders ----------
export const PROCESS_ORDERS = [
  { id: 'PORD-001', sapOrder: '1000000456', product: 'Masala Mix A', recipeId: 'r1', recipeVersion: 'v3.2', batch: 'B-MMA-26051', plant: 'Plant-LHE-01', qty: 800, uom: 'KG', portalStatus: 'Pending Approval', sapStatus: 'Z_PORTAL_PENDING', approvals: [], requiredApprovals: [ROLES.RND, ROLES.QA, ROLES.FINANCE], createdAt: '2026-05-09' },
  { id: 'PORD-002', sapOrder: '1000000457', product: 'Chicken Spice Premium', recipeId: 'r2', recipeVersion: 'v2.4', batch: 'B-CSP-26050', plant: 'Plant-LHE-01', qty: 500, uom: 'KG', portalStatus: 'Approved', sapStatus: 'Ready for Release', approvals: [{ role: ROLES.RND, user: 'Fatima Noor', at: '2026-05-08 10:14' }, { role: ROLES.QA, user: 'Ayesha Khan', at: '2026-05-08 14:02' }, { role: ROLES.FINANCE, user: 'Bilal Ahmed', at: '2026-05-08 16:30' }], requiredApprovals: [ROLES.RND, ROLES.QA, ROLES.FINANCE], createdAt: '2026-05-08' },
  { id: 'PORD-003', sapOrder: '1000000458', product: 'Herbal Extract Blend', recipeId: 'r4', recipeVersion: 'v4.1', batch: 'B-HEB-26049', plant: 'Plant-KHI-02', qty: 320, uom: 'KG', portalStatus: 'Pending Approval', sapStatus: 'Z_PORTAL_PENDING', approvals: [{ role: ROLES.RND, user: 'Fatima Noor', at: '2026-05-09 09:20' }], requiredApprovals: [ROLES.RND, ROLES.QA, ROLES.FINANCE], createdAt: '2026-05-09' },
  { id: 'PORD-004', sapOrder: '1000000459', product: 'Bakery Improver Mix', recipeId: 'r6', recipeVersion: 'v2.0', batch: 'B-BIM-26048', plant: 'Plant-LHE-01', qty: 1200, uom: 'KG', portalStatus: 'Approved', sapStatus: 'Released', approvals: [{ role: ROLES.RND, user: 'Fatima Noor', at: '2026-05-07 11:00' }, { role: ROLES.QA, user: 'Ayesha Khan', at: '2026-05-07 13:15' }, { role: ROLES.FINANCE, user: 'Bilal Ahmed', at: '2026-05-07 15:42' }], requiredApprovals: [ROLES.RND, ROLES.QA, ROLES.FINANCE], createdAt: '2026-05-07' },
];

// =============================================================
// GRN + Quality Flow — Goods Receipts and Quality Inspection Lots
// SAP fires Goods Receipt against the dummy material; portal mirrors
// the real ingredient + real lot weight + real QC outcome.
// =============================================================
export const GRN_DOCUMENTS = [
  {
    id: 'GRN-2026-0481', sapMatDoc: '5000048120', sapPo: '4500001234',
    dummyMaterial: 'REF_X7G9_003', dummySupplier: 'SUPP_X7',
    realIngredient: 'Secret Spice Blend X7', realSupplier: 'Confidential Supplier A',
    realLotNumber: 'LOT-X7-26-118', dummyQty: 1, dummyUom: 'EA',
    realReceivedQty: 32.5, realUom: 'KG', plant: 'PL01', storageLoc: 'R001',
    grPostingDate: '2026-05-09 10:42', qcStatus: 'Released',
    qcInspectionLot: 'INSP-2026-1108', qcUsageDecision: 'Accepted',
    qcSampleSize: 3, qcResults: [
      { test: 'Moisture %',          spec: '≤ 4.5',     observed: '3.8',  result: 'Pass' },
      { test: 'Ash content %',       spec: '≤ 6.0',     observed: '5.2',  result: 'Pass' },
      { test: 'Microbial CFU/g',     spec: '≤ 10^4',    observed: '4.2×10^3', result: 'Pass' },
      { test: 'Aflatoxin (ppb)',     spec: '≤ 5',       observed: '<1',   result: 'Pass' },
    ],
    qcSignedBy: 'Ayesha Khan', qcSignedAt: '2026-05-09 12:05', recipeId: 'r1',
    portalStatus: 'GR Mirrored · Real Lot Stored',
  },
  {
    id: 'GRN-2026-0482', sapMatDoc: '5000048121', sapPo: '4500001235',
    dummyMaterial: 'REF_X7G9_004', dummySupplier: 'SUPP_Q4',
    realIngredient: 'Stabilizer Q4', realSupplier: 'Confidential Supplier Q',
    realLotNumber: 'LOT-Q4-26-076', dummyQty: 1, dummyUom: 'EA',
    realReceivedQty: 4.2, realUom: 'KG', plant: 'PL01', storageLoc: 'R001',
    grPostingDate: '2026-05-09 11:18', qcStatus: 'Quarantine',
    qcInspectionLot: 'INSP-2026-1109', qcUsageDecision: 'Pending',
    qcSampleSize: 2, qcResults: [
      { test: 'Particle size (µm)', spec: '20–40',     observed: '36',   result: 'Pass' },
      { test: 'pH',                 spec: '6.5–7.5',   observed: '7.8',  result: 'Out of Spec' },
      { test: 'Heavy metals (ppm)', spec: '≤ 10',      observed: '7',    result: 'Pass' },
    ],
    qcSignedBy: null, qcSignedAt: null, recipeId: 'r1',
    portalStatus: 'On Hold — QA Decision Pending',
  },
  {
    id: 'GRN-2026-0483', sapMatDoc: '5000048122', sapPo: '4500001237',
    dummyMaterial: 'REF_HEB_003', dummySupplier: 'SUPP_L8',
    realIngredient: 'Proprietary Herb Mix L8', realSupplier: 'Confidential Supplier L',
    realLotNumber: 'LOT-L8-26-204', dummyQty: 1, dummyUom: 'EA',
    realReceivedQty: 8.5, realUom: 'KG', plant: 'PL02', storageLoc: 'R001',
    grPostingDate: '2026-05-08 16:44', qcStatus: 'Released',
    qcInspectionLot: 'INSP-2026-1107', qcUsageDecision: 'Accepted',
    qcSampleSize: 3, qcResults: [
      { test: 'Active marker %',     spec: '≥ 2.5',   observed: '2.81', result: 'Pass' },
      { test: 'Moisture %',          spec: '≤ 7',     observed: '5.4',  result: 'Pass' },
      { test: 'Microbial CFU/g',     spec: '≤ 10^4',  observed: '6.1×10^2', result: 'Pass' },
    ],
    qcSignedBy: 'Ayesha Khan', qcSignedAt: '2026-05-08 18:12', recipeId: 'r4',
    portalStatus: 'GR Mirrored · Real Lot Stored',
  },
  {
    id: 'GRN-2026-0484', sapMatDoc: '5000048123', sapPo: '4500001238',
    dummyMaterial: 'REF_BSB_003', dummySupplier: 'SUPP_V9',
    realIngredient: 'Botanical Extract V9', realSupplier: 'Confidential Supplier V',
    realLotNumber: 'LOT-V9-26-035', dummyQty: 1, dummyUom: 'EA',
    realReceivedQty: 2.4, realUom: 'L', plant: 'PL01', storageLoc: 'R001',
    grPostingDate: '2026-05-08 09:30', qcStatus: 'Released',
    qcInspectionLot: 'INSP-2026-1106', qcUsageDecision: 'Accepted',
    qcSampleSize: 2, qcResults: [
      { test: 'Density (g/mL)',  spec: '0.95–1.05', observed: '0.98', result: 'Pass' },
      { test: 'Refractive idx',  spec: '1.42–1.48', observed: '1.44', result: 'Pass' },
      { test: 'Total bacteria',  spec: '≤ 10^3',    observed: '2.0×10^2', result: 'Pass' },
    ],
    qcSignedBy: 'Ayesha Khan', qcSignedAt: '2026-05-08 11:20', recipeId: 'r3',
    portalStatus: 'GR Mirrored · Real Lot Stored',
  },
];

// =============================================================
// Dummy Supplier Mapping — coded SAP suppliers vs real supplier identity
// =============================================================
export const SUPPLIER_MAPPING = [
  { dummyCode: 'SUPP_R1',  dummyName: 'Vendor 0001',         realName: 'Lahore Spice House',       realCountry: 'PK', realContact: 'orders@lahorespice.example', sensitivity: 'Normal',     activeOrders: 3, lifetimeSpend: 1480250, lastEvent: '2026-05-08' },
  { dummyCode: 'SUPP_R2',  dummyName: 'Vendor 0002',         realName: 'Karachi Agri Traders',     realCountry: 'PK', realContact: 'sales@khiagri.example',     sensitivity: 'Normal',     activeOrders: 2, lifetimeSpend: 902800,  lastEvent: '2026-05-07' },
  { dummyCode: 'SUPP_X7',  dummyName: 'Restricted Vendor X7',realName: 'Confidential Supplier A',  realCountry: 'TR', realContact: '[redacted]',                sensitivity: 'Critical',   activeOrders: 1, lifetimeSpend: 4820500, lastEvent: '2026-05-09' },
  { dummyCode: 'SUPP_Q4',  dummyName: 'Restricted Vendor Q4',realName: 'Confidential Supplier Q',  realCountry: 'DE', realContact: '[redacted]',                sensitivity: 'Restricted', activeOrders: 2, lifetimeSpend: 1240800, lastEvent: '2026-05-07' },
  { dummyCode: 'SUPP_Z3',  dummyName: 'Restricted Vendor Z3',realName: 'Confidential Supplier Z',  realCountry: 'FR', realContact: '[redacted]',                sensitivity: 'Critical',   activeOrders: 1, lifetimeSpend: 2188000, lastEvent: '2026-05-09' },
  { dummyCode: 'SUPP_W2',  dummyName: 'Restricted Vendor W2',realName: 'Confidential Supplier W',  realCountry: 'NL', realContact: '[redacted]',                sensitivity: 'Restricted', activeOrders: 1, lifetimeSpend: 612000,  lastEvent: '2026-05-04' },
  { dummyCode: 'SUPP_R3',  dummyName: 'Vendor 0003',         realName: 'National Salt Co.',         realCountry: 'PK', realContact: 'ops@nationalsalt.example',  sensitivity: 'Normal',     activeOrders: 4, lifetimeSpend: 240500,  lastEvent: '2026-05-06' },
  { dummyCode: 'SUPP_V9',  dummyName: 'Restricted Vendor V9',realName: 'Confidential Supplier V',  realCountry: 'IT', realContact: '[redacted]',                sensitivity: 'Critical',   activeOrders: 1, lifetimeSpend: 1815000, lastEvent: '2026-05-05' },
  { dummyCode: 'SUPP_L8',  dummyName: 'Restricted Vendor L8',realName: 'Confidential Supplier L',  realCountry: 'IN', realContact: '[redacted]',                sensitivity: 'Critical',   activeOrders: 2, lifetimeSpend: 6320000, lastEvent: '2026-05-06' },
  { dummyCode: 'SUPP_K2',  dummyName: 'Restricted Vendor K2',realName: 'Confidential Supplier K',  realCountry: 'CH', realContact: '[redacted]',                sensitivity: 'Restricted', activeOrders: 1, lifetimeSpend: 480200,  lastEvent: '2026-05-03' },
];

// ---------- Production confirmations / mirror ----------
export const PRODUCTION_MIRROR = [
  { id: 'CONF-001', sapOrder: '1000000457', dummyMaterial: 'REF_CSP_003', dummyQty: 1, dummyUom: 'EA', realIngredient: 'Smoke Essence Z3', realQty: 1.6, realUom: 'L', batch: 'B-CSP-26050', input: 500, output: 488.5, yieldPct: 97.7, loss: 11.5, confirmedAt: '2026-05-08 18:40' },
  { id: 'CONF-002', sapOrder: '1000000459', dummyMaterial: 'REF_BIM_003', dummyQty: 1, dummyUom: 'EA', realIngredient: 'Enzyme Blend E7', realQty: 0.9, realUom: 'KG', batch: 'B-BIM-26048', input: 1200, output: 1186.2, yieldPct: 98.85, loss: 13.8, confirmedAt: '2026-05-07 20:05' },
  { id: 'CONF-003', sapOrder: '1000000458', dummyMaterial: 'REF_HEB_003', dummyQty: 1, dummyUom: 'EA', realIngredient: 'Proprietary Herb Mix L8', realQty: 8.5, realUom: 'KG', batch: 'B-HEB-26049', input: 320, output: 312.4, yieldPct: 97.6, loss: 7.6, confirmedAt: '2026-05-09 11:55' },
];

// ---------- Cost Estimate Cycle ----------
export const COST_ESTIMATE_CYCLE = [
  { id: 'CE-001', product: 'Masala Mix A', realCost: 482.15, placeholderCost: 100.0, diff: 382.15, futurePlanned: 100.0, releasedStd: 100.0, status: 'Released' },
  { id: 'CE-002', product: 'Chicken Spice Premium', realCost: 612.5, placeholderCost: 120.0, diff: 492.5, futurePlanned: 120.0, releasedStd: 120.0, status: 'Released' },
  { id: 'CE-003', product: 'Beverage Syrup Base', realCost: 318.0, placeholderCost: 80.0, diff: 238.0, futurePlanned: 80.0, releasedStd: null, status: 'Pending Release' },
  { id: 'CE-004', product: 'Herbal Extract Blend', realCost: 891.4, placeholderCost: 200.0, diff: 691.4, futurePlanned: 200.0, releasedStd: 200.0, status: 'Released' },
  { id: 'CE-005', product: 'Bakery Improver Mix', realCost: 274.6, placeholderCost: 60.0, diff: 214.6, futurePlanned: 60.0, releasedStd: 60.0, status: 'Released' },
];

// ---------- Invoice prices history ----------
export const INVOICE_PRICES = [
  { month: 'Jan', mma: 460, csp: 580, bsb: 295, heb: 870, bim: 268 },
  { month: 'Feb', mma: 471, csp: 590, bsb: 302, heb: 880, bim: 272 },
  { month: 'Mar', mma: 478, csp: 602, bsb: 311, heb: 885, bim: 270 },
  { month: 'Apr', mma: 482, csp: 612, bsb: 318, heb: 891, bim: 274 },
  { month: 'May', mma: 488, csp: 618, bsb: 322, heb: 895, bim: 276 },
];

// ---------- GL Variances ----------
export const GL_VARIANCES = [
  { account: 'Z_PPV_RESTRICTED', desc: 'Restricted Purchase Price Variance', balance: 142850, period: '2026-04' },
  { account: 'Z_PROD_VAR', desc: 'Production Variance', balance: 68420, period: '2026-04' },
  { account: 'Z_REVAL', desc: 'Inventory Revaluation', balance: 21450, period: '2026-04' },
];

// ---------- Reconciliation periods ----------
export const RECONCILIATION_PERIODS = [
  { period: '2026-03', product: 'Masala Mix A', placeholderCost: 100.0, realCost: 478.0, sapVariance: 312045, expectedVariance: 314120, diff: -2075, status: 'Signed Off', reviewer: 'Bilal Ahmed' },
  { period: '2026-03', product: 'Chicken Spice Premium', placeholderCost: 120.0, realCost: 602.0, sapVariance: 244800, expectedVariance: 245600, diff: -800, status: 'Signed Off', reviewer: 'Bilal Ahmed' },
  { period: '2026-04', product: 'Masala Mix A', placeholderCost: 100.0, realCost: 482.15, sapVariance: 305430, expectedVariance: 306500, diff: -1070, status: 'Under Review', reviewer: 'Bilal Ahmed' },
  { period: '2026-04', product: 'Herbal Extract Blend', placeholderCost: 200.0, realCost: 891.4, sapVariance: 221280, expectedVariance: 221440, diff: -160, status: 'Under Review', reviewer: 'Bilal Ahmed' },
  { period: '2026-04', product: 'Bakery Improver Mix', placeholderCost: 60.0, realCost: 274.6, sapVariance: 257520, expectedVariance: 257520, diff: 0, status: 'Reconciled', reviewer: 'Bilal Ahmed' },
];

// ---------- Integration channels ----------
export const INTEGRATION_CHANNELS = [
  { id: 'pub', name: 'Publisher', direction: 'Portal → SAP master', status: 'Healthy', lastRun: '2026-05-09 08:14', records: 24, errors: 0, latency: '320ms' },
  { id: 'evt', name: 'Event Listener', direction: 'SAP → Portal events', status: 'Healthy', lastRun: '2026-05-09 09:01', records: 17, errors: 0, latency: '210ms' },
  { id: 'doc', name: 'Real Document Generator', direction: 'Portal → Supplier', status: 'Healthy', lastRun: '2026-05-09 09:18', records: 5, errors: 0, latency: '480ms' },
  { id: 'extract', name: 'Analytical Extract', direction: 'SAP → Portal nightly', status: 'Degraded', lastRun: '2026-05-09 02:00', records: 1, errors: 1, latency: '4.1s' },
  { id: 'var', name: 'Cost Variance', direction: 'SAP <-> Portal posting', status: 'Healthy', lastRun: '2026-05-09 06:30', records: 12, errors: 0, latency: '370ms' },
];

export const INTEGRATION_CARDS = [
  { id: 's4', label: 'SAP S/4HANA Connection', mode: 'Communication Arrangement', status: 'Connected' },
  { id: 'mat', label: 'Material / Token Publisher', mode: 'Released API Adapter', status: 'Active' },
  { id: 'bom', label: 'BOM / Recipe Publisher', mode: 'Released API Adapter', status: 'Active' },
  { id: 'po', label: 'PO Release Event Listener', mode: 'SAP Business Events', status: 'Listening' },
  { id: 'pord', label: 'Process Order Event Listener', mode: 'SAP Business Events', status: 'Listening' },
  { id: 'matdoc', label: 'Material Document Extract', mode: 'SAP Integration Suite', status: 'Scheduled' },
  { id: 'cost', label: 'Costing Extract', mode: 'CDS View / OData', status: 'Scheduled' },
  { id: 'gl', label: 'GL Variance Extract', mode: 'CDS View / OData', status: 'Scheduled' },
  { id: 'sup', label: 'Supplier Document Sender', mode: 'EDI / Encrypted Email', status: 'Active' },
];

// ---------- Audit Logs (seed) ----------
export const AUDIT_LOGS_SEED = [
  { id: 'A-001', ts: '2026-05-09 09:02:11', user: 'Fatima Noor', role: ROLES.RND, module: 'Recipe Master', action: 'Recipe viewed', objectId: 'r1', sensitive: true, result: 'Success', ip: '10.4.2.18', details: 'Opened Masala Mix A v3.2' },
  { id: 'A-002', ts: '2026-05-09 09:05:44', user: 'Fatima Noor', role: ROLES.RND, module: 'Recipe Master', action: 'Recipe edited', objectId: 'r1', sensitive: true, result: 'Success', ip: '10.4.2.18', details: 'Adjusted Step 0030 mix time' },
  { id: 'A-003', ts: '2026-05-09 09:09:01', user: 'Fatima Noor', role: ROLES.RND, module: 'Recipe Master', action: 'Recipe submitted', objectId: 'r1', sensitive: false, result: 'Success', ip: '10.4.2.18', details: 'Submitted v3.2 for review' },
  { id: 'A-004', ts: '2026-05-09 09:21:18', user: 'Ayesha Khan', role: ROLES.QA, module: 'Recipe Master', action: 'Recipe approved', objectId: 'r1', sensitive: false, result: 'Success', ip: '10.4.2.22', details: 'QA approval for Masala Mix A v3.2' },
  { id: 'A-005', ts: '2026-05-09 09:34:50', user: 'Bilal Ahmed', role: ROLES.FINANCE, module: 'Cost Estimate', action: 'Cost recalculated', objectId: 'r1', sensitive: true, result: 'Success', ip: '10.4.2.34', details: 'Real cost 482.15 / placeholder 100.0' },
  { id: 'A-006', ts: '2026-05-09 09:40:02', user: 'Waqas Zubair', role: ROLES.ADMIN, module: 'Token Registry', action: 'Tokens generated', objectId: 'r1', sensitive: true, result: 'Success', ip: '10.4.2.10', details: '6 tokens minted for Masala Mix A' },
  { id: 'A-007', ts: '2026-05-09 09:45:36', user: 'Waqas Zubair', role: ROLES.ADMIN, module: 'Publish to SAP', action: 'Publish to SAP', objectId: 'r1', sensitive: false, result: 'Success', ip: '10.4.2.10', details: 'Dummy material + BOM + recipe payload sent' },
  { id: 'A-008', ts: '2026-05-09 09:52:12', user: 'Hassan Ali', role: ROLES.SAP_OPS, module: 'Procurement Control', action: 'SAP PO event received', objectId: 'PO-001', sensitive: false, result: 'Success', ip: '10.4.5.11', details: 'Dummy PO 4500001234 released in SAP' },
  { id: 'A-009', ts: '2026-05-09 09:54:00', user: 'Fatima Noor', role: ROLES.RND, module: 'Procurement Control', action: 'Dummy PO resolved', objectId: 'PO-001', sensitive: true, result: 'Success', ip: '10.4.2.18', details: 'Resolved to Secret Spice Blend X7 / Confidential Supplier A' },
  { id: 'A-010', ts: '2026-05-09 09:58:24', user: 'Fatima Noor', role: ROLES.RND, module: 'Procurement Control', action: 'Real PO generated', objectId: 'PO-001', sensitive: true, result: 'Success', ip: '10.4.2.18', details: 'Real PO sent via encrypted channel' },
  { id: 'A-011', ts: '2026-05-09 10:05:00', user: 'Ayesha Khan', role: ROLES.QA, module: 'Restricted Order Gate', action: 'Process order approved', objectId: 'PORD-002', sensitive: false, result: 'Success', ip: '10.4.2.22', details: 'QA sign-off on order 1000000457' },
  { id: 'A-012', ts: '2026-05-09 10:12:50', user: 'Bilal Ahmed', role: ROLES.FINANCE, module: 'Restricted Order Gate', action: 'Process order approved', objectId: 'PORD-002', sensitive: false, result: 'Success', ip: '10.4.2.34', details: 'Costing sign-off on order 1000000457' },
  { id: 'A-013', ts: '2026-05-09 10:14:30', user: 'Hassan Ali', role: ROLES.SAP_OPS, module: 'Restricted Order Gate', action: 'SAP status cleared', objectId: 'PORD-002', sensitive: false, result: 'Success', ip: '10.4.5.11', details: 'Z_PORTAL_PENDING cleared via adapter' },
  { id: 'A-014', ts: '2026-05-09 11:55:45', user: 'Hassan Ali', role: ROLES.SAP_OPS, module: 'Production Mirror', action: 'SAP confirmation event', objectId: 'CONF-003', sensitive: false, result: 'Success', ip: '10.4.5.11', details: '261 movement posted for HEB batch' },
  { id: 'A-015', ts: '2026-05-09 11:56:14', user: 'Fatima Noor', role: ROLES.RND, module: 'Production Mirror', action: 'Real consumption mirrored', objectId: 'CONF-003', sensitive: true, result: 'Success', ip: '10.4.2.18', details: 'Mirrored 8.5 KG Proprietary Herb Mix L8' },
  { id: 'A-016', ts: '2026-05-09 12:18:00', user: 'Naveed Malik', role: ROLES.AUDITOR, module: 'Audit Logs', action: 'Audit log accessed', objectId: '-', sensitive: false, result: 'Success', ip: '10.4.6.4', details: 'Auditor exported access trail' },
  { id: 'A-017', ts: '2026-05-09 13:02:11', user: 'Bilal Ahmed', role: ROLES.FINANCE, module: 'Month-End', action: 'Reconciliation signed off', objectId: '2026-03', sensitive: true, result: 'Success', ip: '10.4.2.34', details: 'March 2026 closed' },
];

// ---------- Recent activity (dashboard) ----------
export const RECENT_ACTIVITY = [
  { ts: '2026-05-09 09:02', text: 'Real material created in portal (Masala Mix A)', user: 'Fatima Noor' },
  { ts: '2026-05-09 09:09', text: 'Real BOM created — 6 components + suppliers captured', user: 'Fatima Noor' },
  { ts: '2026-05-09 09:14', text: 'Factorization assigned (FIXED_ONE_EA, 6 components)', user: 'Fatima Noor' },
  { ts: '2026-05-09 09:21', text: '3-user approval completed on Masala Mix A', user: 'Ayesha Khan' },
  { ts: '2026-05-09 09:38', text: 'Dummy SAP BOM generated · leakage scan clean', user: 'System' },
  { ts: '2026-05-09 09:45', text: 'Dummy SAP payload published for Masala Mix A', user: 'Waqas Zubair' },
  { ts: '2026-05-09 09:52', text: 'SAP Operations User viewed dummy operational data', user: 'Hassan Ali' },
  { ts: '2026-05-09 09:58', text: 'Real PO generated from dummy PO 4500001234', user: 'Fatima Noor' },
  { ts: '2026-05-09 13:02', text: 'Month-end reconciliation March 2026 signed off', user: 'Bilal Ahmed' },
];

// ---------- KPIs ----------
export const KPI_DEFAULT = {
  realRecipesProtected: 17,
  dummyMaterialsPublished: 38,
  restrictedOrdersPending: 2,
  realSuppliersHidden: 9,
  costVarianceItems: 4,
  monthEndStatus: 'Under Review',
  auditEventsToday: 17,
  sapSyncStatus: 'Healthy',
};

// ---------- Settings defaults ----------
export const SETTINGS_DEFAULT = {
  appMode: 'mock',
  orgName: 'TMC Industries',
  restrictedUserGroup: 'GRP_FORMULA_GUARDIANS',
  approvalCountRequired: 3,
  revealPolicy: 'Limited reveal with audit',
  tokenPrefix: 'REF_',
  dummySupplierPrefix: 'SUPP_',
  sapEnvLabel: 'S4HC-Q (Mock)',
  auditRetentionDays: 2555,
  defaultCostPlaceholder: 'Round-down to nearest 10',
  enableDocumentWatermark: true,
  enableMfaReminder: true,
};
