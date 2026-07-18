// Quantity Factorization Engine
// Transforms real portal quantities into SAP-safe fake quantities.
// The reverse mapping (SAP qty -> real qty) stays inside Formula Shield.

export const FACTOR_TYPES = {
  FIXED_EA: 'FIXED_EA',
  RATIO: 'RATIO',
  BATCH_NORM: 'BATCH_NORM',
  MANUAL: 'MANUAL',
};

export const FACTOR_TYPE_LABELS = {
  FIXED_EA: 'Fixed 1 EA',
  RATIO: 'Ratio',
  BATCH_NORM: 'Batch Normalized',
  MANUAL: 'Manual Override',
};

const round3 = (n) => Math.round(n * 1000) / 1000;

/**
 * Compute the SAP-safe quantity for a real quantity.
 * @returns {{ sapFakeQty:number, sapFakeUom:string }}
 */
export function computeSapQty({ realQty, factorType, factorValue, manualQty, manualUom }) {
  const qty = Number(realQty) || 0;
  switch (factorType) {
    case FACTOR_TYPES.FIXED_EA:
      return { sapFakeQty: 1, sapFakeUom: 'EA' };
    case FACTOR_TYPES.RATIO: {
      const f = Number(factorValue) || 1;
      return { sapFakeQty: round3(qty / f), sapFakeUom: 'EA' };
    }
    case FACTOR_TYPES.BATCH_NORM: {
      // Normalize against the batch factor: SAP sees a neutral "units per batch".
      const f = Number(factorValue) || 1;
      return { sapFakeQty: Math.max(0.1, round3(qty / f)), sapFakeUom: 'UN' };
    }
    case FACTOR_TYPES.MANUAL:
      return { sapFakeQty: Number(manualQty) || 1, sapFakeUom: manualUom || 'EA' };
    default:
      return { sapFakeQty: 1, sapFakeUom: 'EA' };
  }
}

/** Human-readable mapping statement, e.g. "1 EA in SAP = 32.5 KG real in portal". */
export function mappingStatement({ realQty, realUom, sapFakeQty, sapFakeUom }) {
  const sap = Number(sapFakeQty) || 1;
  const real = Number(realQty) || 0;
  const perUnit = sap !== 0 ? Math.round((real / sap) * 1000) / 1000 : real;
  return `1 ${sapFakeUom} in SAP = ${perUnit} ${realUom} real in portal`;
}

/** Reverse a SAP quantity back to the real quantity using the locked mapping. */
export function reverseToReal({ sapQty, realQty, sapFakeQty }) {
  const base = Number(sapFakeQty) || 1;
  return Math.round(((Number(sapQty) || 0) / base) * (Number(realQty) || 0) * 1000) / 1000;
}

/** Scale a BOM component's SAP qty for an order quantity (in base batches). */
export function scaleSapQty(item, batches) {
  return Math.round((Number(item.sapFakeQty) || 0) * batches * 1000) / 1000;
}

/** Build a factorization record for the token registry. */
export function buildFactorizationRecord(item, user) {
  return {
    realQty: item.realQty,
    realUom: item.realUom,
    sapFakeQty: item.sapFakeQty,
    sapFakeUom: item.sapFakeUom,
    factorType: item.factorType,
    factorValue: item.factorValue,
    reverseMappingLocked: item.mappingStatus === 'Locked',
    approvedBy: user || null,
    createdAt: new Date().toISOString(),
  };
}
