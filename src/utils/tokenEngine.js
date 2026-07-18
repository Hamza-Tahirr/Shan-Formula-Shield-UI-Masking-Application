// Token engine — generates SAP-safe dummy identifiers.
// The real ↔ dummy mapping never leaves Formula Shield; SAP only ever
// receives the generated tokens.

const ALPHANUM = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function randomBlock(len = 4) {
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += ALPHANUM[Math.floor(Math.random() * ALPHANUM.length)];
  }
  return out;
}

function pad(num, width) {
  return String(num).padStart(width, '0');
}

/** Next sequence number given existing codes with a numeric tail. */
export function nextSequence(existingCodes, width = 4) {
  const max = existingCodes.reduce((acc, code) => {
    const m = String(code || '').match(/(\d+)\s*$/);
    return m ? Math.max(acc, parseInt(m[1], 10)) : acc;
  }, 0);
  return pad(max + 1, width);
}

/** Dummy SAP material code: FG-SEC-0007 or RM-Z0007. */
export function generateMaterialToken(type, existingCodes = []) {
  const prefix = type === 'FG' ? 'FG-SEC-' : 'RM-Z';
  const family = existingCodes.filter((c) => String(c || '').startsWith(prefix));
  return `${prefix}${nextSequence(family, 4)}`;
}

/** Dummy SAP description reference: REF_X7G9_003 / REF_FG_X7G9_001. */
export function generateRefCode(type, existingCodes = []) {
  const block = randomBlock(4);
  const seq = nextSequence(existingCodes, 3);
  return type === 'FG' ? `REF_FG_${block}_${seq}` : `REF_${block}_${seq}`;
}

/** Dummy vendor identifiers: VEN-90012 + short alias SUPP_X7. */
export function generateVendorToken(existingCodes = []) {
  const seq = nextSequence(existingCodes.map((c) => String(c).replace('VEN-', '')), 5);
  return {
    vendorCode: `VEN-${seq}`,
    vendorAlias: `SUPP_${randomBlock(2)}`,
  };
}

/** Rotate an existing token: keep the family, mint a new random block. */
export function rotateToken(existingToken) {
  const s = String(existingToken || '');
  if (s.startsWith('REF_FG_')) {
    return s.replace(/REF_FG_[A-Z0-9]{4}/, `REF_FG_${randomBlock(4)}`);
  }
  if (s.startsWith('REF_')) {
    return s.replace(/REF_[A-Z0-9]{4}/, `REF_${randomBlock(4)}`);
  }
  if (s.startsWith('SUPP_')) {
    return `SUPP_${randomBlock(2)}`;
  }
  // Numeric family (RM-Z0003, FG-SEC-0001, VEN-90012): bump into a new range.
  const m = s.match(/^(.*?)(\d+)$/);
  if (m) {
    const bumped = parseInt(m[2], 10) + 500 + Math.floor(Math.random() * 90);
    return `${m[1]}${pad(bumped, m[2].length)}`;
  }
  return `TOK_${randomBlock(6)}`;
}

/** Generic operation text used in SAP-coded routings. */
export function genericOperationText(opIndex) {
  const n = pad((opIndex + 1) * 10, 4);
  return `Processing operation step ${n}`;
}

/** Placeholder cost sent to SAP instead of the real price. */
export const PLACEHOLDER_PRICE = 1.0;
export const PLACEHOLDER_CURRENCY = 'USD';
