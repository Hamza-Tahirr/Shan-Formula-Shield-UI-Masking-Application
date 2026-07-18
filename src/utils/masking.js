// Low-level masking primitives. All role-based decisions live in security.js.
// These helpers produce sanitized *values*; they are applied to data objects
// BEFORE rendering — never rely on CSS blur alone.

export const MASK = '••••••••';
export const MASK_SHORT = '••••';
export const MASK_QTY = '•••';

/** Replace a value with a mask token unless allowed. */
export function maskUnless(allowed, value, mask = MASK) {
  return allowed ? value : mask;
}

/** Mask a numeric value (qty / cost) unless allowed. */
export function maskNumberUnless(allowed, value, mask = MASK_QTY) {
  return allowed ? value : mask;
}

/** For SAP Operations view: substitute the coded/dummy value entirely. */
export function codedOr(allowed, realValue, codedValue) {
  return allowed ? realValue : codedValue;
}

/** Partially mask an identifier, keeping a recognizable tail: "SOP-•••-001". */
export function partialMask(value) {
  if (value == null) return MASK_SHORT;
  const s = String(value);
  if (s.length <= 4) return MASK_SHORT;
  return `${s.slice(0, 3)}${'•'.repeat(Math.max(3, s.length - 6))}${s.slice(-3)}`;
}

/** Label shown in place of restricted content. */
export const RESTRICTED_LABEL = 'Restricted — authorization required';
