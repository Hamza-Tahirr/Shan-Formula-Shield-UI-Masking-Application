import { ROLES } from '../data/mockData';
import {
  canViewRealIngredient,
  canViewRealQuantity,
  canViewRealSupplier,
  canViewRealCost,
  canViewSOP,
  canViewTokenRealMapping,
  canSeeDummyOnly,
  isAuditor,
  HIDDEN_PLACEHOLDER,
  PROTECTED_PLACEHOLDER,
} from './security';

// =============================================================
// Formula Shield — Sanitizers
// Convert real master data into role-specific safe view objects.
// Pages render the sanitized object — they never decide policy.
// =============================================================

const dummyIngredientView = (ing) => ({
  ...ing,
  step: ing.step,
  name: ing.dummyMaterial,
  displayName: ing.dummyMaterial,
  qty: ing.dummyQty,
  uom: ing.dummyUom,
  purpose: 'Generic Component',
  supplier: ing.supplierCode,
  supplierDisplay: ing.supplierCode,
  dummyMaterial: ing.dummyMaterial,
  sensitivity: ing.sensitivity,
});

const auditorIngredientView = (ing) => ({
  ...ing,
  name: PROTECTED_PLACEHOLDER,
  displayName: PROTECTED_PLACEHOLDER,
  qty: HIDDEN_PLACEHOLDER,
  uom: '',
  purpose: HIDDEN_PLACEHOLDER,
  supplier: HIDDEN_PLACEHOLDER,
  supplierDisplay: HIDDEN_PLACEHOLDER,
});

export const sanitizeIngredientForRole = (ing, role) => {
  if (canSeeDummyOnly(role)) return dummyIngredientView(ing);

  const showName = canViewRealIngredient(role);
  const showQty = canViewRealQuantity(role);
  const showSupplier = canViewRealSupplier(role);

  if (isAuditor(role)) return auditorIngredientView(ing);

  return {
    ...ing,
    name: showName ? ing.name : PROTECTED_PLACEHOLDER,
    displayName: showName ? ing.name : PROTECTED_PLACEHOLDER,
    qty: showQty ? ing.qty : HIDDEN_PLACEHOLDER,
    uom: showQty ? ing.uom : '',
    purpose: showName ? ing.purpose : HIDDEN_PLACEHOLDER,
    supplier: showSupplier ? ing.supplier : HIDDEN_PLACEHOLDER,
    supplierDisplay: showSupplier ? ing.supplier : HIDDEN_PLACEHOLDER,
  };
};

export const sanitizeRecipeForRole = (recipe, role) => {
  if (!recipe) return null;

  const showSOP = canViewSOP(role);
  const showCost = canViewRealCost(role);
  const dummyOnly = canSeeDummyOnly(role);
  const auditor = isAuditor(role);

  return {
    ...recipe,
    ingredients: recipe.ingredients.map((ing) => sanitizeIngredientForRole(ing, role)),
    operations: recipe.operations.map((op) => {
      if (dummyOnly) {
        return { ...op, step: `Operation ${op.op}`, sop: 'SOP-REF', time: op.time, temp: '-', speed: '-' };
      }
      if (auditor) {
        return { ...op, step: PROTECTED_PLACEHOLDER, sop: 'Hidden', time: 'Hidden', temp: 'Hidden', speed: 'Hidden' };
      }
      return showSOP ? op : { ...op, step: PROTECTED_PLACEHOLDER, sop: 'Hidden' };
    }),
    realCost: showCost ? recipe.realCost : null,
    placeholderCost: recipe.placeholderCost,
    viewBadge: dummyOnly ? 'Dummy SAP view' : auditor ? 'Restricted access' : 'Real portal view',
  };
};

export const sanitizeCostForRole = (costRow, role) => {
  if (!costRow) return null;
  const showReal = canViewRealCost(role);
  return {
    ...costRow,
    realCost: showReal ? costRow.realCost : null,
    diff: showReal ? costRow.diff : null,
  };
};

export const sanitizeProcurementForRole = (po, role) => {
  if (!po) return null;
  if (canSeeDummyOnly(role)) {
    return {
      ...po,
      realIngredient: HIDDEN_PLACEHOLDER,
      realSupplier: HIDDEN_PLACEHOLDER,
      realQty: HIDDEN_PLACEHOLDER,
      realPrice: null,
    };
  }
  if (isAuditor(role)) {
    return { ...po, realPrice: null, realIngredient: PROTECTED_PLACEHOLDER, realSupplier: PROTECTED_PLACEHOLDER, realQty: HIDDEN_PLACEHOLDER };
  }
  return po;
};

export const sanitizeTokenForRole = (token, role) => {
  if (!token) return null;
  if (canViewTokenRealMapping(role)) return token;
  if (isAuditor(role)) {
    return {
      ...token,
      realIngredient: PROTECTED_PLACEHOLDER,
      realSupplier: PROTECTED_PLACEHOLDER,
      realQty: HIDDEN_PLACEHOLDER,
    };
  }
  // SAP Ops user: dummy only
  return {
    ...token,
    realIngredient: HIDDEN_PLACEHOLDER,
    realSupplier: HIDDEN_PLACEHOLDER,
    realQty: HIDDEN_PLACEHOLDER,
  };
};

export { ROLES };
