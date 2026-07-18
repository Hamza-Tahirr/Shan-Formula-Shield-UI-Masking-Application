// =============================================================
// tokenEngine — generates dummy SAP material tokens for real ingredients.
// Real values never appear in the tokens themselves; tokens only carry
// the mapping back-reference + sequence.
// =============================================================

import { addAuditLog } from './audit';

export const generateTokensForRecipe = (recipe, prefix = 'REF_', user = 'system', role = '-') => {
  if (!recipe) return [];
  const tokens = recipe.ingredients.map((ing, idx) => ({
    tokenId: `TKN-${recipe.code.replace('FG-', '')}-${String(idx + 1).padStart(3, '0')}`,
    recipeId: recipe.id,
    recipeCode: recipe.code,
    realIngredient: ing.name,
    dummyMaterial: ing.dummyMaterial || `${prefix}${recipe.code.split('-')[1]}_${String(idx + 1).padStart(3, '0')}`,
    dummyDescription: `Restricted Component ${String(idx + 1).padStart(3, '0')}`,
    realSupplier: ing.supplier,
    dummySupplier: ing.supplierCode,
    realQty: `${ing.qty} ${ing.uom}`,
    dummyQty: '1 EA',
    version: recipe.version,
    lockStatus: 'Open',
    createdBy: user,
    createdAt: new Date().toISOString().slice(0, 10),
    sensitivity: ing.sensitivity,
  }));
  addAuditLog({ user, role, module: 'Token Registry', action: 'Tokens generated', objectId: recipe.id, sensitive: true, details: `${tokens.length} tokens minted for ${recipe.name}` });
  return tokens;
};

export const buildSapPayload = (recipe) => {
  if (!recipe) return null;
  return {
    materials: recipe.ingredients.map((ing, idx) => ({
      MATNR: ing.dummyMaterial,
      MAKTX: `Restricted Component ${String(idx + 1).padStart(3, '0')}`,
      MTART: 'ROH',
      MEINS: 'EA',
      STPRS: recipe.placeholderCost,
      WAERS: 'USD',
    })),
    bomHeader: {
      MATNR: recipe.code,
      WERKS: 'PL01',
      STLAN: '1',
      STLNR: recipe.code + '-BOM',
      VERSION: recipe.version,
    },
    bomItems: recipe.ingredients.map((ing, idx) => ({
      POSNR: String((idx + 1) * 10).padStart(4, '0'),
      IDNRK: ing.dummyMaterial,
      MENGE: 1,
      MEINS: 'EA',
      POSTP: 'L',
    })),
    recipe: {
      RECN: recipe.code + '-REC',
      RECNO: recipe.code,
      VERSION: recipe.version,
      OPERATIONS: recipe.operations.map((op) => ({
        VORNR: op.op,
        LTXA1: `Operation ${op.op}`,
        STEUS: 'PI01',
      })),
    },
  };
};

export const rotateToken = (token) => ({ ...token, tokenId: `${token.tokenId}-R${Date.now() % 1000}`, createdAt: new Date().toISOString().slice(0, 10) });
