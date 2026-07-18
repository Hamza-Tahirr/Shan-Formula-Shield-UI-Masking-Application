// =============================================================
// Formula Shield - Factorization Engine
//
// Transforms REAL recipe quantities/components into FAKE SAP
// quantities/components. The mapping is deterministic and is the
// only source-of-truth that can reverse-resolve dummy SAP data
// back to real ingredient identity.
//
// Public Cloud note: this is the portal-side logic. SAP only ever
// receives the sanitized output of `sanitizeBomForSap` /
// `sanitizeRoutingForSap`. It never gets the mapping itself.
// =============================================================

import { addAuditLog } from './audit';

// ---------- Factor type constants ----------
export const FACTOR_TYPES = {
  FIXED_ONE_EA:     'FIXED_ONE_EA',     // Any real qty -> 1 EA dummy
  RATIO:            'RATIO',            // sapQty = realQty / factorValue
  BATCH_NORMALIZED: 'BATCH_NORMALIZED', // sapQty = round(realQty / batchSize, 2)
  MANUAL_OVERRIDE:  'MANUAL_OVERRIDE',  // sapQty = factorValue directly
};

export const FACTOR_TYPE_OPTIONS = [
  { code: 'FIXED_ONE_EA',     label: 'Fixed 1 EA Mode',     desc: 'Every component shows as 1 EA in SAP' },
  { code: 'RATIO',            label: 'Ratio Mode',          desc: 'SAP Qty = Real Qty / Factor Value' },
  { code: 'BATCH_NORMALIZED', label: 'Batch Normalized',    desc: 'Quantities normalized to batch reference' },
  { code: 'MANUAL_OVERRIDE',  label: 'Manual Override',     desc: 'Admin specifies the SAP fake quantity directly' },
];

// ---------- Code generators ----------
export const generateDummyMaterialCode = (prefix = 'REF_FG', index = 1) =>
  `${prefix}_X7G9_${String(index).padStart(3, '0')}`;

export const generateDummyComponentCode = (prefix = 'REF', index = 1) =>
  `${prefix}_X7G9_${String(index).padStart(3, '0')}`;

export const generateDummyDescription = (kind, index) =>
  kind === 'FG'
    ? `Finished Product Ref ${String(index).padStart(3, '0')}`
    : `Restricted Component ${String(index).padStart(3, '0')}`;

// ---------- Quantity transformation ----------
export const calculateSapFakeQuantity = (realQty, factorType, factorValue = 1) => {
  const q = Number(realQty) || 0;
  const f = Number(factorValue) || 1;
  switch (factorType) {
    case FACTOR_TYPES.FIXED_ONE_EA:     return 1;
    case FACTOR_TYPES.RATIO:            return Math.max(1, Math.round((q / f) * 100) / 100);
    case FACTOR_TYPES.BATCH_NORMALIZED: return Math.max(1, Math.round((q / f) * 100) / 100);
    case FACTOR_TYPES.MANUAL_OVERRIDE:  return f;
    default:                            return 1;
  }
};

// ---------- Per-component mapping creation ----------
export const createFactorizationMapping = ({
  realComponent, realQty, realUom, dummyComponent,
  factorType = FACTOR_TYPES.FIXED_ONE_EA, factorValue = 1,
  sapFakeUom = 'EA', sensitivity = 'Normal', approvedBy = null,
}) => ({
  realComponent,
  realQty:        Number(realQty) || 0,
  realUom,
  dummyComponent,
  factorType,
  factorValue:    Number(factorValue) || 1,
  sapFakeQty:     calculateSapFakeQuantity(realQty, factorType, factorValue),
  sapFakeUom,
  mappingText:    `${calculateSapFakeQuantity(realQty, factorType, factorValue)} ${sapFakeUom} = ${realQty} ${realUom} real`,
  sensitivity,
  reverseMappingLocked: false,
  approvedBy,
  createdAt:      new Date().toISOString(),
});

// ---------- Reverse lookup (portal-only, never reaches SAP) ----------
export const reverseResolveDummyQuantity = (dummyComponentCode, mappings = []) => {
  const found = mappings.find((m) => m.dummyComponent === dummyComponentCode);
  if (!found) return null;
  return {
    realComponent: found.realComponent,
    realQty:       found.realQty,
    realUom:       found.realUom,
    factor:        found.mappingText,
  };
};

// ---------- BOM sanitizer ----------
// Removes real names + real qty before payload leaves the portal.
export const sanitizeBomForSap = (bom = [], headerMaterial = 'REF_FG_X7G9_001') => ({
  header: {
    Material:     headerMaterial,
    Plant:        'PL01',
    BOMUsage:     '1',
    AltBOM:       '01',
    BaseQuantity: 1000,
    BaseUnit:     'KG',
    Status:       '01',
  },
  items: bom.map((row, idx) => ({
    ItemNumber:    String((idx + 1) * 10).padStart(4, '0'),
    ItemCategory:  'L',
    Component:     row.dummyComponent || row.dummyMaterial,
    Description:   generateDummyDescription('COMP', idx + 1),
    Quantity:      row.sapFakeQty != null ? row.sapFakeQty : 1,
    Unit:          row.sapFakeUom || 'EA',
    Backflush:     'X',
  })),
});

// ---------- Routing sanitizer ----------
// Replaces real SOP steps with generic SAP-style operation text.
export const sanitizeRoutingForSap = (routing = [], headerMaterial = 'REF_FG_X7G9_001') => ({
  header: {
    Material:     headerMaterial,
    Plant:        'PL01',
    RecipeType:   '2',
    Status:       '4',
    BaseQuantity: 1000,
    BaseUnit:     'KG',
  },
  operations: routing.map((op, idx) => ({
    Operation:        op.op || String((idx + 1) * 10).padStart(4, '0'),
    WorkCenter:       (op.sapMaster && op.sapMaster.workCenter) || 'WC-MIX-01',
    ControlKey:       (op.sapMaster && op.sapMaster.controlKey) || 'PI01',
    GenericText:      genericOperationText(idx),
    SetupTimeMin:     (op.sapMaster && op.sapMaster.setupTimeMin) || 2,
    MachineTimeMin:   (op.sapMaster && op.sapMaster.machineTimeMin) || 10,
    LaborTimeMin:     (op.sapMaster && op.sapMaster.laborTimeMin) || 3,
    BaseQuantity:     1000,
    BaseUnit:         'KG',
  })),
});

const GENERIC_OPS = [
  'Validate coded material at staging',
  'Execute generic blending operation',
  'Execute controlled mixing operation',
  'Record process confirmation',
  'Perform QA sampling checkpoint',
  'Release batch for packing',
  'Pack and seal into approved containers',
];
const genericOperationText = (idx) => GENERIC_OPS[idx % GENERIC_OPS.length];

// ---------- Material sanitizer ----------
export const sanitizeMaterialForSap = (material) => ({
  Material:        material.dummySapMaterial || material.dummyMaterial,
  Description:    material.dummySapDescription || generateDummyDescription('FG', 1),
  MaterialType:   (material.sapMaster && material.sapMaster.materialType) || 'FERT',
  BaseUoM:        'EA',
  Plant:          (material.sapMaster && material.sapMaster.plant) || 'PL01',
  ProductCategory: (material.sapMaster && material.sapMaster.materialGroup) || 'FOOD-BLEND',
  Status:         'A',  // Active
});

// ---------- Leakage validator ----------
// Scans the SAP payload (material + bom + routing) for any real
// confidential string. If found, returns a list of violations.
export const validateNoRealDataLeakage = (sapPayload, realMaterialData) => {
  const violations = [];
  const flatPayload = JSON.stringify(sapPayload).toLowerCase();

  // 1. Real FG name
  if (realMaterialData?.realMaterialName) {
    const realName = realMaterialData.realMaterialName.toLowerCase();
    if (flatPayload.includes(realName)) {
      violations.push({
        type: 'REAL_FG_NAME',
        severity: 'critical',
        message: `Real FG name "${realMaterialData.realMaterialName}" found in SAP payload`,
      });
    }
  }

  // 2. Real ingredient names
  (realMaterialData?.ingredients || realMaterialData?.bom || []).forEach((ing) => {
    const name = (ing.name || ing.realComponent || '').toLowerCase();
    if (name && flatPayload.includes(name)) {
      violations.push({
        type: 'REAL_INGREDIENT_NAME',
        severity: 'critical',
        message: `Real ingredient "${ing.name || ing.realComponent}" found in SAP payload`,
      });
    }
  });

  // 3. Real suppliers
  (realMaterialData?.ingredients || realMaterialData?.bom || []).forEach((ing) => {
    const supplier = (ing.supplier || ing.realSupplier || '').toLowerCase();
    if (supplier && supplier !== 'sap' && flatPayload.includes(supplier)) {
      violations.push({
        type: 'REAL_SUPPLIER',
        severity: 'high',
        message: `Real supplier "${ing.supplier || ing.realSupplier}" found in SAP payload`,
      });
    }
  });

  // 4. Real SOP / step text (any operation step longer than 10 chars)
  (realMaterialData?.operations || realMaterialData?.routing || []).forEach((op) => {
    const step = (op.step || op.realDesc || '').toLowerCase();
    if (step.length > 12 && flatPayload.includes(step)) {
      violations.push({
        type: 'REAL_SOP_TEXT',
        severity: 'high',
        message: `Real SOP step "${(op.step || op.realDesc).slice(0, 50)}…" found in SAP payload`,
      });
    }
  });

  // 5. Real quantities (e.g. "32.5 KG" literal)
  (realMaterialData?.ingredients || realMaterialData?.bom || []).forEach((ing) => {
    const qtyStr = `${ing.qty || ing.realQty} ${ing.uom || ing.realUom}`.toLowerCase();
    if (qtyStr.trim() !== ' ' && flatPayload.includes(qtyStr)) {
      violations.push({
        type: 'REAL_QUANTITY',
        severity: 'medium',
        message: `Real quantity "${qtyStr}" found in SAP payload`,
      });
    }
  });

  return {
    safe: violations.length === 0,
    violations,
    checkedAt: new Date().toISOString(),
  };
};

// ---------- Whole-recipe factorization (convenience) ----------
export const buildFactorizationMap = (recipe, factorType = FACTOR_TYPES.FIXED_ONE_EA) =>
  recipe.ingredients.map((ing, idx) => createFactorizationMapping({
    realComponent:  ing.name,
    realQty:        ing.qty,
    realUom:        ing.uom,
    dummyComponent: ing.dummyMaterial || generateDummyComponentCode('REF', idx + 1),
    factorType,
    factorValue:    factorType === FACTOR_TYPES.FIXED_ONE_EA ? 1 : ing.qty,
    sapFakeUom:     'EA',
    sensitivity:    ing.sensitivity,
  }));

// ---------- Convenience helper for audit-trailed publish ----------
export const buildModelAPublishPayload = ({ material, factorizationMap, routing }) => {
  const sapMaterial = sanitizeMaterialForSap(material);
  const bomItems = factorizationMap.map((m) => ({
    dummyComponent: m.dummyComponent,
    sapFakeQty:     m.sapFakeQty,
    sapFakeUom:     m.sapFakeUom,
  }));
  const sapBom = sanitizeBomForSap(bomItems, sapMaterial.Material);
  const sapRouting = sanitizeRoutingForSap(routing, sapMaterial.Material);
  return { material: sapMaterial, bom: sapBom, routing: sapRouting };
};

// ---------- Convenience wrapper: factorize + validate + audit ----------
export const factorizeAndValidate = ({ recipe, factorType, user, role }) => {
  const mappings = buildFactorizationMap(recipe, factorType);
  const payload = buildModelAPublishPayload({
    material:         {
      dummySapMaterial:    `REF_FG_${recipe.code.replace('FG-', '').replace(/-/g, '_')}_001`,
      dummySapDescription: `Finished Product Ref 001`,
      sapMaster:           recipe.sapMaster,
    },
    factorizationMap: mappings,
    routing:          recipe.operations,
  });
  const validation = validateNoRealDataLeakage(payload, recipe);
  if (user) {
    addAuditLog({
      user, role,
      module: 'Model A Flow',
      action: 'Factorization validated',
      objectId: recipe.id,
      sensitive: true,
      details: validation.safe
        ? `Factorization passed leakage check (${mappings.length} components)`
        : `Leakage detected: ${validation.violations.length} violation(s)`,
    });
  }
  return { mappings, payload, validation };
};
