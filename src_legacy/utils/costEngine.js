// =============================================================
// costEngine — computes real cost from invoices, derives placeholder
// cost, and supports the monthly cost estimate cycle windows.
// =============================================================

export const computeRealCost = (recipe, priceMap = {}) => {
  if (!recipe) return 0;
  return recipe.ingredients.reduce((sum, ing) => {
    const unitPrice = priceMap[ing.id] ?? ing.unitPrice ?? estimateUnitPrice(ing);
    return sum + unitPrice * ing.qty;
  }, 0);
};

const estimateUnitPrice = (ing) => {
  switch (ing.sensitivity) {
    case 'Critical': return 740;
    case 'Restricted': return 295;
    default: return 18;
  }
};

export const placeholderCost = (realCost, rule = 'Round-down to nearest 10') => {
  if (!realCost) return 0;
  if (rule === 'Round-down to nearest 10') return Math.floor(realCost / 10) * 10 / 5;
  if (rule === 'Fixed 20% of real') return Math.round(realCost * 0.2 * 100) / 100;
  return Math.round(realCost / 5);
};

export const costWindows = () => [
  { id: 'w1', label: 'Window 1', period: 'Last week of month', actions: ['Pull real invoice prices', 'Recalculate real cost', 'Generate placeholder cost'] },
  { id: 'w2', label: 'Window 2', period: 'Last 2 days', actions: ['Publish placeholder price to SAP future planned price'] },
  { id: 'w3', label: 'Window 3', period: 'First days of month', actions: ['SAP costing run', 'BOM explodes dummy components', 'Mark and release', 'Standard price updated'] },
  { id: 'w4', label: 'Window 4', period: 'After release', actions: ['Read SAP standard price', 'Confirm released price matches', 'Lock period placeholders'] },
];
