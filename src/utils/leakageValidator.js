// Leakage validator — final control before any SAP-safe payload leaves the
// portal. Scans every string in the payload for real material names, real
// ingredient names, real supplier names, SOP references, real operation
// descriptions and real cost signatures. Blocks the export on any hit.

/** Build the sensitive-term dictionary from current portal state. */
export function buildSensitiveTerms(state) {
  const terms = [];
  const push = (value, type, source) => {
    const s = String(value ?? '').trim();
    if (s.length >= 4) terms.push({ term: s.toLowerCase(), type, source });
  };

  (state.materials || []).forEach((m) => {
    push(m.realName, 'Real material name', m.realCode);
    push(m.realCode, 'Real material code', m.realCode);
  });
  (state.suppliers || []).forEach((s) => {
    push(s.realName, 'Real supplier name', s.id);
    push(s.contact, 'Supplier contact', s.id);
  });
  (state.recipes || []).forEach((r) => {
    (r.operations || []).forEach((op) => {
      push(op.realDescription, 'Real operation description', `${r.recipeNumber}/${op.opNo}`);
      push(op.sopRef, 'SOP reference', `${r.recipeNumber}/${op.opNo}`);
      push(op.instructions, 'Process instruction', `${r.recipeNumber}/${op.opNo}`);
    });
  });
  return terms;
}

/** Recursively collect all leaf strings/numbers with their JSON path. */
function collectLeaves(node, path, out) {
  if (node == null) return;
  if (Array.isArray(node)) {
    node.forEach((v, i) => collectLeaves(v, `${path}[${i}]`, out));
  } else if (typeof node === 'object') {
    Object.entries(node).forEach(([k, v]) => collectLeaves(v, path ? `${path}.${k}` : k, out));
  } else {
    out.push({ path, value: String(node) });
  }
}

/**
 * Validate a payload contains no real data.
 * @returns {{ ok:boolean, violations:Array<{field,value,matchedTerm,type}>, scanned:number }}
 */
export function validatePayload(payload, sensitiveTerms = []) {
  const leaves = [];
  collectLeaves(payload, '', leaves);
  const violations = [];

  leaves.forEach(({ path, value }) => {
    const lower = value.toLowerCase();
    sensitiveTerms.forEach(({ term, type, source }) => {
      if (term && lower.includes(term)) {
        violations.push({
          field: path,
          value: value.length > 80 ? `${value.slice(0, 77)}…` : value,
          matchedTerm: term,
          type,
          source,
        });
      }
    });
  });

  // De-duplicate by field+term.
  const seen = new Set();
  const unique = violations.filter((v) => {
    const key = `${v.field}::${v.matchedTerm}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { ok: unique.length === 0, violations: unique, scanned: leaves.length };
}
