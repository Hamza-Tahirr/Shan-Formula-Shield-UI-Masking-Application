// =============================================================
// reconciliationEngine — compare SAP variance posting vs. portal-derived
// expected variance and produce a month-end report.
// =============================================================

export const computeExpectedVariance = (row) => {
  if (!row) return 0;
  // Expected variance ≈ (real cost - placeholder) * orders qty proxy
  // For demo we use the difference and an implied qty derived from sapVariance.
  return Math.round((row.realCost - row.placeholderCost) * (row.sapVariance / Math.max(row.realCost - row.placeholderCost, 1)));
};

export const compareVariance = (sapVariance, expectedVariance) => {
  const diff = sapVariance - expectedVariance;
  let status;
  if (Math.abs(diff) === 0) status = 'Reconciled';
  else if (Math.abs(diff) < 2500) status = 'Under Review';
  else status = 'Investigate';
  return { diff, status };
};

export const generateReconciliationReport = (rows, period) => {
  const totalSap = rows.reduce((s, r) => s + r.sapVariance, 0);
  const totalExpected = rows.reduce((s, r) => s + r.expectedVariance, 0);
  return {
    period,
    generatedAt: new Date().toISOString(),
    products: rows.length,
    totalSapVariance: totalSap,
    totalExpectedVariance: totalExpected,
    totalDiff: totalSap - totalExpected,
    rows,
  };
};
