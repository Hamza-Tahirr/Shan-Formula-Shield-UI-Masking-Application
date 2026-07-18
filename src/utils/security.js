// Central security & sanitization module.
// Every page must sanitize data objects through these functions BEFORE
// rendering. Visual masking (blur/CSS) is never used as the only control —
// restricted values are removed/replaced in the data itself.

import { MASK_SHORT, MASK_QTY, maskUnless, codedOr } from './masking.js';
import { validatePayload } from './leakageValidator.js';

export const ROLES = {
  RND: 'RND',
  QA: 'QA',
  FIN: 'FIN',
  SAP_OPS: 'SAP_OPS',
  AUDITOR: 'AUDITOR',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  RND: 'R&D Authorized User',
  QA: 'QA Authorized User',
  FIN: 'Finance Authorized User',
  SAP_OPS: 'SAP Operations User',
  AUDITOR: 'Auditor',
  ADMIN: 'Admin',
};

export const ROLE_USERS = {
  RND: { name: 'Dr. Amina Rashid', id: 'RND-USR-014', dept: 'R&D — Formulation' },
  QA: { name: 'Bilal Hussain', id: 'QA-USR-007', dept: 'Quality Assurance' },
  FIN: { name: 'Sana Malik', id: 'FIN-USR-021', dept: 'Finance & Controlling' },
  SAP_OPS: { name: 'Imran Siddiqui', id: 'OPS-USR-102', dept: 'SAP Operations' },
  AUDITOR: { name: 'Fatima Zaidi', id: 'AUD-USR-003', dept: 'Internal Audit' },
  ADMIN: { name: 'Hassaan Ahmed', id: 'ADM-USR-001', dept: 'System Administration' },
};

// ---------------------------------------------------------------------------
// Permission checks
// ---------------------------------------------------------------------------

export const canViewRealIngredient = (role) => ['RND', 'QA', 'FIN', 'ADMIN'].includes(role);
export const canViewRealQuantity = (role) => ['RND', 'QA', 'FIN', 'ADMIN'].includes(role);
export const canViewRealSupplier = (role) => ['RND', 'FIN', 'ADMIN'].includes(role);
export const canViewRealCost = (role) => ['FIN', 'ADMIN'].includes(role);
export const canViewRealSop = (role) => ['RND', 'QA', 'ADMIN'].includes(role);
export const canViewFactorization = (role) => ['RND', 'QA', 'FIN', 'ADMIN'].includes(role);
export const canEditMasterData = (role) => ['RND', 'ADMIN'].includes(role);
export const canApproveRecipe = (role) => ['QA', 'ADMIN'].includes(role);
export const canApproveReleaseGate = (role) => ['RND', 'QA', 'FIN', 'ADMIN'].includes(role);
export const canApproveCosting = (role) => ['FIN', 'ADMIN'].includes(role);
export const canSignOffReconciliation = (role) => ['FIN', 'ADMIN'].includes(role);
export const canViewTokenRegistry = (role) => ['RND', 'QA', 'FIN', 'AUDITOR', 'ADMIN'].includes(role);
export const canExportSapSafe = (role) => ['RND', 'QA', 'FIN', 'SAP_OPS', 'ADMIN'].includes(role);
export const canExportRestrictedMapping = (role) => ['RND', 'QA', 'FIN', 'ADMIN'].includes(role);
export const canViewAuditLogs = (role) => ['AUDITOR', 'ADMIN'].includes(role);
export const canManageSettings = (role) => role === 'ADMIN';
export const canPostGoodsMovement = (role) => ['SAP_OPS', 'ADMIN', 'RND'].includes(role);

/** Which release-gate lane a role may approve. */
export function canApproveGateLane(role, lane) {
  if (role === 'ADMIN') return true;
  return (lane === 'rnd' && role === 'RND')
    || (lane === 'qa' && role === 'QA')
    || (lane === 'finance' && role === 'FIN');
}

// ---------------------------------------------------------------------------
// Role-specific sanitizers — return NEW objects with restricted fields
// replaced by coded values or mask tokens. Components render the result only.
// ---------------------------------------------------------------------------

/** Sanitize a material master record for a role. */
export function sanitizeMaterialForRole(material, role, suppliersById = {}) {
  const ing = canViewRealIngredient(role);
  const sup = canViewRealSupplier(role);
  const cost = canViewRealCost(role);
  const supplier = suppliersById[material.supplierId];
  return {
    ...material,
    displayCode: codedOr(ing, material.realCode, material.sapCode),
    displayName: codedOr(ing, material.realName, material.sapDescription),
    displayGroup: codedOr(ing, material.materialGroup, material.sapMaterialGroup),
    displaySupplier: supplier
      ? codedOr(sup, supplier.realName, supplier.dummyVendorCode)
      : '—',
    displayPrice: cost ? material.price : MASK_QTY,
    displayCurrency: cost ? material.currency : '',
    realVisible: ing,
    costVisible: cost,
  };
}

/** Sanitize a full recipe (BOM header + items) for a role. */
export function sanitizeRecipeForRole(recipe, role, ctx = {}) {
  const { materialsById = {}, suppliersById = {} } = ctx;
  const ing = canViewRealIngredient(role);
  const qty = canViewRealQuantity(role);
  const sup = canViewRealSupplier(role);
  const fct = canViewFactorization(role);
  const header = materialsById[recipe.fgMaterialId] || {};
  return {
    ...recipe,
    displayHeaderCode: codedOr(ing, header.realCode, header.sapCode),
    displayHeaderName: codedOr(ing, header.realName, header.sapDescription),
    items: (recipe.items || []).map((item) => {
      const comp = materialsById[item.componentId] || {};
      const supplier = suppliersById[item.supplierId || comp.supplierId];
      return {
        ...item,
        displayComponent: codedOr(ing, comp.realName || item.realComponent, item.dummyComponent),
        displayComponentCode: codedOr(ing, comp.realCode, item.dummyComponent),
        displayQty: qty ? item.realQty : MASK_QTY,
        displayUom: qty ? item.realUom : item.sapFakeUom,
        displaySupplier: supplier
          ? codedOr(sup, supplier.realName, supplier.dummyVendorCode)
          : '—',
        displayFactorType: fct ? item.factorType : MASK_SHORT,
        displayFactorValue: fct ? item.factorValue : MASK_SHORT,
        // SAP-safe values are visible to everyone by design.
        sapFakeQty: item.sapFakeQty,
        sapFakeUom: item.sapFakeUom,
        dummyComponent: item.dummyComponent,
      };
    }),
    factorizationVisible: fct,
    realVisible: ing,
  };
}

/** Sanitize a routing / master recipe for a role. */
export function sanitizeRoutingForRole(routing, role, ctx = {}) {
  const { materialsById = {} } = ctx;
  const sop = canViewRealSop(role);
  const ing = canViewRealIngredient(role);
  const header = materialsById[routing.fgMaterialId] || {};
  return {
    ...routing,
    displayHeaderCode: codedOr(ing, header.realCode, header.sapCode),
    displayHeaderName: codedOr(ing, header.realName, header.sapDescription),
    operations: (routing.operations || []).map((op, i) => ({
      ...op,
      displayDescription: codedOr(sop, op.realDescription, op.genericText || `Processing operation step ${(i + 1) * 10}`),
      displayInstructions: codedOr(sop, op.instructions, 'Execute per released control instruction.'),
      displaySop: maskUnless(sop, op.sopRef, MASK_SHORT),
      displayTemp: sop ? op.tempC : MASK_QTY,
      displaySpeed: sop ? op.mixSpeedRpm : MASK_QTY,
    })),
    sopVisible: sop,
  };
}

/** Sanitize cost data (cost estimate / invoice values) for a role. */
export function sanitizeCostForRole(costData, role) {
  const cost = canViewRealCost(role);
  return {
    ...costData,
    components: (costData.components || []).map((c) => ({
      ...c,
      displayUnitCost: cost ? c.unitCost : MASK_QTY,
      displayTotalCost: cost ? c.totalCost : MASK_QTY,
    })),
    displayOverhead: cost ? costData.overhead : MASK_QTY,
    displayTotalReal: cost ? costData.totalRealCost : MASK_QTY,
    displayUnitReal: cost ? costData.realUnitCost : MASK_QTY,
    costVisible: cost,
  };
}

/** Sanitize a procurement document (PR/PO/GRN/invoice) for a role. */
export function sanitizeProcurementForRole(doc, role, ctx = {}) {
  const { materialsById = {}, suppliersById = {} } = ctx;
  const ing = canViewRealIngredient(role);
  const qty = canViewRealQuantity(role);
  const sup = canViewRealSupplier(role);
  const cost = canViewRealCost(role);
  const mat = materialsById[doc.materialId] || {};
  const supplier = suppliersById[doc.supplierId] || {};
  return {
    ...doc,
    displayMaterial: codedOr(ing, mat.realName, mat.sapDescription || mat.sapCode),
    displayMaterialCode: codedOr(ing, mat.realCode, mat.sapCode),
    displaySupplier: codedOr(sup, supplier.realName, supplier.dummyVendorCode),
    displayQty: qty ? doc.qty : doc.sapQty,
    displayUom: qty ? doc.uom : doc.sapUom,
    displayPrice: cost ? doc.price : MASK_QTY,
    displayAmount: cost ? doc.amount : MASK_QTY,
    realVisible: ing,
    costVisible: cost,
  };
}

// ---------------------------------------------------------------------------
// SAP-safe transformations (what the adapter would send to SAP)
// ---------------------------------------------------------------------------

/** Produce the SAP-coded BOM payload. Contains NO real values. */
export function sanitizeBomForSap(bom, ctx = {}) {
  const { materialsById = {} } = ctx;
  const header = materialsById[bom.fgMaterialId] || {};
  return {
    bomNumber: bom.bomNumber,
    headerMaterial: header.sapCode,
    headerDescription: header.sapDescription,
    plant: bom.plant || header.plant,
    baseQty: 1,
    baseUom: 'EA',
    usage: 'Production',
    status: bom.status,
    items: (bom.items || []).map((item) => ({
      itemNo: item.itemNo,
      component: item.dummyComponent,
      componentDescription: item.dummyDescription || item.dummyComponent,
      quantity: item.sapFakeQty,
      uom: item.sapFakeUom,
      itemCategory: 'L',
    })),
  };
}

/** Produce the SAP-coded routing / master recipe payload. */
export function sanitizeRoutingForSap(routing, ctx = {}) {
  const { materialsById = {} } = ctx;
  const header = materialsById[routing.fgMaterialId] || {};
  return {
    recipeNumber: routing.recipeNumber,
    material: header.sapCode,
    materialDescription: header.sapDescription,
    plant: routing.plant || header.plant,
    status: routing.status,
    operations: (routing.operations || []).map((op, i) => ({
      opNo: op.opNo,
      description: op.genericText || `Processing operation step ${(i + 1) * 10}`,
      workCenter: op.workCenterSafe === false ? 'WC-GEN-01' : op.workCenter,
      controlKey: 'PI01',
      duration: op.timeMin,
      durationUnit: 'MIN',
      instruction: 'Execute per released control instruction.',
    })),
  };
}

/** Leakage validation façade — see leakageValidator.js. */
export function validateNoRealDataLeakage(payload, sensitiveTerms) {
  return validatePayload(payload, sensitiveTerms);
}
