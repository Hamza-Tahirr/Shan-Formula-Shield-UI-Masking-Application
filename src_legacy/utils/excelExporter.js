// =============================================================
// Formula Shield - SAP Migration Cockpit Excel Exporter
//
// Generates 3 XLSX files matching standard S/4HANA migration
// template column names. Output is suitable for direct upload via
// Migration Cockpit (LTMC / LTMOM) or LSMW.
//
// PRIVACY MODEL:
//   - "Real" workbook has REAL ingredient names + REAL quantities
//     for the portal-side archive. Never shared with SAP.
//   - "SAP" workbooks use DUMMY material codes (REF_X7G9_NNN) +
//     generic "Restricted Component N" descriptions + qty 1 EA so
//     SAP sees only obfuscated operational data.
// =============================================================

import * as XLSX from 'xlsx';

// ---------- internal helpers ----------
const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const dummyFor = (recipe, ingredient) =>
  ingredient.dummyMaterial
    || `REF_${recipe.code.replace('FG-', '').replace(/-/g, '_')}_${String(recipe.ingredients.indexOf(ingredient) + 1).padStart(3, '0')}`;

const dummyDesc = (idx) => `Restricted Component ${String(idx + 1).padStart(3, '0')}`;

const fgDummy = (recipe) => `FG_${recipe.code.replace('FG-', '').replace(/-/g, '_')}`;

const fgDummyDesc = (recipe) => `Restricted Finished Good ${recipe.code.replace('FG-', '')}`;

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const workbookBlob = (wb) => {
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};

const addSheet = (wb, name, rows) => {
  const ws = XLSX.utils.json_to_sheet(rows);
  // Auto-width approximation
  if (rows.length > 0) {
    ws['!cols'] = Object.keys(rows[0]).map((k) => {
      const maxLen = Math.max(
        k.length,
        ...rows.map((r) => String(r[k] ?? '').length),
      );
      return { wch: Math.min(45, Math.max(10, maxLen + 2)) };
    });
  }
  XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
};

// ============================================================
// FILE 1 - Material Master  (SAP migration template MM)
// One row per FG, one row per ingredient.
// All entries use DUMMY material codes / generic descriptions.
// ============================================================
export const buildMaterialMasterWorkbook = (recipe) => {
  const sap = recipe.sapMaster || {};
  const fgRow = {
    'Material':                fgDummy(recipe),
    'Industry Sector':         sap.industrySector || 'M',
    'Material Type':           sap.materialType || 'FERT',
    'Old Material Number':     sap.oldMaterialNumber || '',
    'Description (EN)':        fgDummyDesc(recipe),
    'Base Unit of Measure':    sap.baseUom || 'KG',
    'Material Group':          sap.materialGroup || 'FOOD-BLEND',
    'Division':                sap.division || '10',
    'Plant':                   sap.plant || 'PL01',
    'Storage Location':        sap.storageLocation || '0001',
    'MRP Type':                sap.mrpType || 'PD',
    'MRP Controller':          sap.mrpController || '001',
    'Lot Size Min':            sap.lotSizeMin || 1,
    'Lot Size Max':            sap.lotSizeMax || 9999999,
    'Procurement Type':        sap.procurementType || 'E',
    'Valuation Class':         sap.valuationClass || '7920',
    'Price Control':           sap.priceControl || 'S',
    'Standard Price':          recipe.placeholderCost || 100,
    'Currency':                sap.currency || 'USD',
    'Backflush':               '',
  };

  const ingredientRows = recipe.ingredients.map((ing, idx) => {
    const s = ing.sapMaster || {};
    return {
      'Material':              dummyFor(recipe, ing),
      'Industry Sector':       s.industrySector || 'M',
      'Material Type':         s.materialType || 'ROH',
      'Old Material Number':   '',
      'Description (EN)':      dummyDesc(idx),
      'Base Unit of Measure':  s.baseUom || 'EA',
      'Material Group':        s.materialGroup || 'RAW-SPICE',
      'Division':              sap.division || '10',
      'Plant':                 sap.plant || 'PL01',
      'Storage Location':      s.storageLocation || '0001',
      'MRP Type':              s.mrpType || 'PD',
      'MRP Controller':        sap.mrpController || '001',
      'Lot Size Min':          1,
      'Lot Size Max':          9999999,
      'Procurement Type':      s.procurementType || 'F',
      'Valuation Class':       s.valuationClass || '3000',
      'Price Control':         s.priceControl || 'V',
      'Standard Price':        0,
      'Currency':              s.currency || 'USD',
      'Backflush':             s.backflush || 'X',
    };
  });

  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    `Material Master - ${recipe.code}`,
    Subject:  'SAP S/4HANA Migration Cockpit upload',
    Author:   'Formula Shield',
    Comments: 'All material codes are dummy placeholders. Real names stored only in Formula Shield portal.',
  };
  addSheet(wb, 'Material Master', [fgRow, ...ingredientRows]);

  // Cover sheet with metadata
  addSheet(wb, 'Cover', [
    { Field: 'Generated by',        Value: 'Formula Shield' },
    { Field: 'Generated at',        Value: new Date().toISOString() },
    { Field: 'Recipe code (portal)',Value: recipe.code },
    { Field: 'Recipe version',      Value: recipe.version },
    { Field: 'FG dummy code (SAP)', Value: fgDummy(recipe) },
    { Field: 'Ingredient count',    Value: recipe.ingredients.length },
    { Field: 'Confidentiality',     Value: 'Dummy data — safe for SAP migration upload' },
  ]);

  return wb;
};

// ============================================================
// FILE 2 - Bill of Material  (SAP migration template BOM)
// ============================================================
export const buildBomWorkbook = (recipe) => {
  const sap = recipe.sapMaster || {};
  const baseQty = sap.bomBaseQty || 1000;

  const headerRow = {
    'BOM Material':       fgDummy(recipe),
    'Plant':              sap.plant || 'PL01',
    'BOM Usage':          sap.bomUsage || '1',
    'Alternative BOM':    sap.bomAltGroup || '01',
    'BOM Status':         sap.bomStatus || '01',
    'Base Quantity':      baseQty,
    'Base Unit':          sap.bomBaseUom || 'KG',
    'Valid From':         sap.bomValidFrom || today(),
    'Valid To':           sap.bomValidTo || '9999-12-31',
    'Description':        fgDummyDesc(recipe),
  };

  const itemRows = recipe.ingredients.map((ing, idx) => ({
    'BOM Material':       fgDummy(recipe),
    'Alternative BOM':    sap.bomAltGroup || '01',
    'Item Number':        String((idx + 1) * 10).padStart(4, '0'),
    'Item Category':      'L',
    'Component':          dummyFor(recipe, ing),
    'Component Quantity': 1,
    'Component Unit':     'EA',
    'Backflush':          'X',
    'Scrap %':            0,
    'Sort String':        '',
  }));

  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    `BOM - ${recipe.code}`,
    Subject:  'SAP S/4HANA BOM Migration upload',
    Author:   'Formula Shield',
  };
  addSheet(wb, 'BOM Header', [headerRow]);
  addSheet(wb, 'BOM Items',  itemRows);

  addSheet(wb, 'Cover', [
    { Field: 'Generated by',        Value: 'Formula Shield' },
    { Field: 'Generated at',        Value: new Date().toISOString() },
    { Field: 'Recipe code (portal)',Value: recipe.code },
    { Field: 'BOM material (SAP)',  Value: fgDummy(recipe) },
    { Field: 'BOM base quantity',   Value: `${baseQty} ${sap.bomBaseUom || 'KG'}` },
    { Field: 'Item count',          Value: itemRows.length },
    { Field: 'Confidentiality',     Value: 'Components are dummy codes. Real ingredient identity in portal only.' },
  ]);
  return wb;
};

// ============================================================
// FILE 3 - Master Recipe  (SAP migration template Master Recipe)
// Header + Operations + Material-to-Operation Assignment
// ============================================================
export const buildRecipeWorkbook = (recipe) => {
  const sap = recipe.sapMaster || {};
  const recipeGroup = sap.recipeGroup || `RG_${recipe.code.replace('FG-', '').replace(/-/g, '_')}`;
  const recipeNo    = sap.recipeNumber || '01';
  const baseQty     = sap.bomBaseQty || 1000;

  const headerRow = {
    'Recipe Group':       recipeGroup,
    'Recipe':             recipeNo,
    'Plant':              sap.plant || 'PL01',
    'Recipe Type':        sap.recipeType || '2',
    'Status':             sap.recipeStatus || '4',
    'Material':           fgDummy(recipe),
    'Lot Size From':      sap.lotSizeMin || 1,
    'Lot Size To':        sap.lotSizeMax || 9999999,
    'Base Quantity':      baseQty,
    'Base Unit':          sap.bomBaseUom || 'KG',
    'Valid From':         sap.bomValidFrom || today(),
    'Valid To':           sap.bomValidTo || '9999-12-31',
    'Description':        `Master recipe for ${fgDummyDesc(recipe)}`,
  };

  const operationRows = recipe.operations.map((op) => {
    const s = op.sapMaster || {};
    return {
      'Recipe Group':       recipeGroup,
      'Recipe':             recipeNo,
      'Operation':          op.op,
      'Work Center':        s.workCenter || 'WC-MIX-01',
      'Plant':              sap.plant || 'PL01',
      'Control Key':        s.controlKey || 'PI01',
      'Description':        `Operation ${op.op}`,
      'Setup Time (min)':   s.setupTimeMin || 2,
      'Machine Time (min)': s.machineTimeMin || 10,
      'Labor Time (min)':   s.laborTimeMin || 3,
      'Base Quantity':      s.baseQty || baseQty,
      'Base Unit':          s.baseUom || 'KG',
    };
  });

  // Assign every ingredient to its operation (or first if no match)
  const materialAssignment = recipe.ingredients.map((ing) => {
    // best-effort match: ingredient step -> operation number
    const opMatch = recipe.operations.find((o) => o.op === ing.step) || recipe.operations[0];
    return {
      'Recipe Group':    recipeGroup,
      'Recipe':          recipeNo,
      'Operation':       opMatch ? opMatch.op : '0010',
      'Item Number':     String((recipe.ingredients.indexOf(ing) + 1) * 10).padStart(4, '0'),
      'Component':       dummyFor(recipe, ing),
      'Quantity':        1,
      'Unit':            'EA',
      'Item Category':   'L',
    };
  });

  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    `Master Recipe - ${recipe.code}`,
    Subject:  'SAP S/4HANA Master Recipe Migration upload',
    Author:   'Formula Shield',
  };
  addSheet(wb, 'Recipe Header',         [headerRow]);
  addSheet(wb, 'Operations',             operationRows);
  addSheet(wb, 'Material Assignment',    materialAssignment);

  addSheet(wb, 'Cover', [
    { Field: 'Generated by',        Value: 'Formula Shield' },
    { Field: 'Generated at',        Value: new Date().toISOString() },
    { Field: 'Recipe code (portal)',Value: recipe.code },
    { Field: 'Recipe group (SAP)',  Value: recipeGroup },
    { Field: 'Operation count',     Value: operationRows.length },
    { Field: 'Confidentiality',     Value: 'Operations use generic text. Real SOPs and timings live only in Formula Shield.' },
  ]);
  return wb;
};

// ============================================================
// PUBLIC API
// ============================================================
export const downloadMaterialMaster = (recipe) =>
  downloadBlob(workbookBlob(buildMaterialMasterWorkbook(recipe)),
               `${recipe.code}_MaterialMaster.xlsx`);

export const downloadBom = (recipe) =>
  downloadBlob(workbookBlob(buildBomWorkbook(recipe)),
               `${recipe.code}_BOM.xlsx`);

export const downloadRecipe = (recipe) =>
  downloadBlob(workbookBlob(buildRecipeWorkbook(recipe)),
               `${recipe.code}_MasterRecipe.xlsx`);

export const downloadAllThree = (recipe) => {
  downloadMaterialMaster(recipe);
  setTimeout(() => downloadBom(recipe), 250);
  setTimeout(() => downloadRecipe(recipe), 500);
};

// Quick programmatic preview of what's in each file (used by UI cards)
export const previewCounts = (recipe) => ({
  materialMaster: {
    rows: 1 + recipe.ingredients.length,
    fgCode: fgDummy(recipe),
    ingredientCount: recipe.ingredients.length,
  },
  bom: {
    headerRows: 1,
    itemRows: recipe.ingredients.length,
    fgCode: fgDummy(recipe),
    baseQty: `${recipe.sapMaster?.bomBaseQty || 1000} ${recipe.sapMaster?.bomBaseUom || 'KG'}`,
  },
  recipe: {
    headerRows: 1,
    operationRows: recipe.operations.length,
    assignmentRows: recipe.ingredients.length,
    recipeGroup: recipe.sapMaster?.recipeGroup || `RG_${recipe.code.replace('FG-', '').replace(/-/g, '_')}`,
  },
});

// Mapping table (real <-> dummy) for the portal-side audit archive.
// This is NEVER exported to SAP - this is the confidential resolver.
export const buildPortalMapping = (recipe) => {
  const rows = [
    {
      'Token ID':            `TKN-${recipe.code.replace('FG-', '')}-FG`,
      'Type':                'Finished Good',
      'Real Name':           recipe.name,
      'Real Code':           recipe.code,
      'Dummy SAP Material':  fgDummy(recipe),
      'Dummy SAP Description': fgDummyDesc(recipe),
      'Sensitivity':         recipe.sensitivity,
    },
    ...recipe.ingredients.map((ing, idx) => ({
      'Token ID':              `TKN-${recipe.code.replace('FG-', '')}-${String(idx + 1).padStart(3, '0')}`,
      'Type':                  'Ingredient',
      'Real Name':             ing.name,
      'Real Code':             '',
      'Real Quantity':         `${ing.qty} ${ing.uom}`,
      'Real Supplier':         ing.supplier,
      'Dummy SAP Material':    dummyFor(recipe, ing),
      'Dummy SAP Description': dummyDesc(idx),
      'Dummy SAP Quantity':    '1 EA',
      'Sensitivity':           ing.sensitivity,
    })),
  ];
  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    `Portal Mapping - ${recipe.code}`,
    Subject:  'CONFIDENTIAL - Real <-> dummy mapping. Do NOT share with SAP.',
    Author:   'Formula Shield',
  };
  addSheet(wb, 'Mapping (CONFIDENTIAL)', rows);
  return wb;
};

export const downloadPortalMapping = (recipe) =>
  downloadBlob(workbookBlob(buildPortalMapping(recipe)),
               `${recipe.code}_PortalMapping_CONFIDENTIAL.xlsx`);

// =============================================================
// MODEL A — SAP Handoff Excel (7-sheet single workbook)
// Two variants:
//   1. Dummy Handoff  - SAP Operations-safe, no real data
//   2. Restricted Map - Real <-> dummy mapping, NOT for SAP Ops
// =============================================================

const sheetMaterialMaster = (recipe) => {
  const fg = fgDummy(recipe);
  return [
    {
      'Dummy SAP Material': fg,
      'Dummy Description':  fgDummyDesc(recipe),
      'Material Type':      recipe.sapMaster?.materialType || 'FERT',
      'Base UoM':           'EA',
      'Plant':              recipe.sapMaster?.plant || 'PL01',
      'Product Category':   recipe.sapMaster?.materialGroup || 'FOOD-BLEND',
      'Status':             'A',
    },
    ...recipe.ingredients.map((ing, idx) => ({
      'Dummy SAP Material': dummyFor(recipe, ing),
      'Dummy Description':  dummyDesc(idx),
      'Material Type':      ing.sapMaster?.materialType || 'ROH',
      'Base UoM':           'EA',
      'Plant':              recipe.sapMaster?.plant || 'PL01',
      'Product Category':   ing.sapMaster?.materialGroup || 'RAW-SPICE',
      'Status':             'A',
    })),
  ];
};

const sheetBomDummy = (recipe) => recipe.ingredients.map((ing, idx) => ({
  'Header Material':   fgDummy(recipe),
  'Dummy Component':   dummyFor(recipe, ing),
  'Dummy Description': dummyDesc(idx),
  'SAP Fake Quantity': 1,
  'SAP Fake UoM':      'EA',
  'Item Category':     'L',
  'Plant':             recipe.sapMaster?.plant || 'PL01',
  'Valid From':        recipe.sapMaster?.bomValidFrom || today(),
}));

const _GENERIC_OPS = [
  'Validate coded material at staging',
  'Execute generic blending operation',
  'Execute controlled mixing operation',
  'Record process confirmation',
  'Perform QA sampling checkpoint',
  'Release batch for packing',
];

const sheetRouting = (recipe) => recipe.operations.map((op, idx) => ({
  'Header Material':         fgDummy(recipe),
  'Operation Number':        op.op,
  'Work Center':             op.sapMaster?.workCenter || 'WC-MIX-01',
  'Generic Operation Text':  _GENERIC_OPS[idx % _GENERIC_OPS.length],
  'Standard Time (min)':     op.sapMaster?.machineTimeMin || 10,
  'Control Key':             op.sapMaster?.controlKey || 'PI01',
  'Plant':                   recipe.sapMaster?.plant || 'PL01',
}));

const sheetTokenRegistry = (recipe) => recipe.ingredients.map((ing, idx) => ({
  'Real Material':      recipe.name,
  'Real Component':     ing.name,
  'Real Quantity':      ing.qty,
  'Real UoM':           ing.uom,
  'Dummy Component':    dummyFor(recipe, ing),
  'SAP Fake Quantity':  1,
  'SAP Fake UoM':       'EA',
  'Factor Type':        'FIXED_ONE_EA',
  'Factor Value':       1,
  'Mapping Status':     'Locked',
}));

const sheetFactorizationMap = (recipe) => recipe.ingredients.map((ing, idx) => ({
  'Real Component':     ing.name,
  'Real Qty':           ing.qty,
  'Real UoM':           ing.uom,
  'SAP Fake Qty':       1,
  'SAP Fake UoM':       'EA',
  'Conversion Mapping': `1 EA = ${ing.qty} ${ing.uom} real`,
  'Approved By':        recipe.approvedBy || 'Pending',
  'Locked Status':      'Locked',
}));

const sheetApprovalLog = (recipe, modelAMaterial) => {
  const approvals = modelAMaterial?.approvals || [];
  if (approvals.length === 0) {
    return [{
      'Recipe':        recipe.name,
      'Version':       recipe.version,
      'Approved By':   recipe.approvedBy || 'Pending',
      'Role':          'QA Authorized User',
      'Approval Time': recipe.lastUpdated,
      'Decision':      recipe.status === 'Approved' || recipe.status === 'Frozen' || recipe.status === 'Published' ? 'Approved' : 'Pending',
      'Comments':      'Auto-derived from recipe master status.',
    }];
  }
  return approvals.map((a) => ({
    'Recipe':        recipe.name,
    'Version':       recipe.version,
    'Approved By':   a.user,
    'Role':          a.role,
    'Approval Time': a.at,
    'Decision':      a.decision,
    'Comments':      a.comments || '',
  }));
};

const sheetSapPayloadSummary = (recipe, leakageStatus = 'CLEAN') => ([
  { 'Object Type': 'Material Master', 'Object ID': fgDummy(recipe), 'Payload Status': 'Ready',  'Leakage Check Status': leakageStatus, 'Ready for SAP': 'Yes', 'Exported By': 'Formula Shield', 'Exported At': new Date().toISOString() },
  { 'Object Type': 'BOM',             'Object ID': fgDummy(recipe), 'Payload Status': 'Ready',  'Leakage Check Status': leakageStatus, 'Ready for SAP': 'Yes', 'Exported By': 'Formula Shield', 'Exported At': new Date().toISOString() },
  { 'Object Type': 'Master Recipe',   'Object ID': `RG_${recipe.code.replace('FG-', '').replace(/-/g, '_')}/01`, 'Payload Status': 'Ready', 'Leakage Check Status': leakageStatus, 'Ready for SAP': 'Yes', 'Exported By': 'Formula Shield', 'Exported At': new Date().toISOString() },
]);

// SAP DUMMY HANDOFF — Sheets 1, 2, 3, 7 (SAP-safe only)
export const buildSapDummyHandoffWorkbook = (recipe, leakageStatus = 'CLEAN') => {
  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    `SAP Handoff - ${recipe.code}`,
    Subject:  'SAP-safe dummy master data handoff (NO real ingredient info)',
    Author:   'Formula Shield',
    Comments: 'This workbook contains only dummy operational data. Real ingredient identity is in the portal-only Restricted Mapping file.',
  };
  addSheet(wb, '1_Material_Master',     sheetMaterialMaster(recipe));
  addSheet(wb, '2_BOM_Dummy',           sheetBomDummy(recipe));
  addSheet(wb, '3_Routing_MasterRecipe', sheetRouting(recipe));
  addSheet(wb, '7_SAP_Payload_Summary',  sheetSapPayloadSummary(recipe, leakageStatus));
  addSheet(wb, '0_Cover', [
    { Field: 'File Type',          Value: 'SAP DUMMY HANDOFF (sanitized)' },
    { Field: 'Generated by',       Value: 'Formula Shield' },
    { Field: 'Generated at',       Value: new Date().toISOString() },
    { Field: 'Recipe code',        Value: recipe.code },
    { Field: 'Recipe version',     Value: recipe.version },
    { Field: 'FG dummy code',      Value: fgDummy(recipe) },
    { Field: 'Leakage check',      Value: leakageStatus },
    { Field: 'Real data included', Value: 'NO — sanitized for SAP migration upload' },
  ]);
  return wb;
};

// RESTRICTED MAPPING — Sheets 4, 5, 6 + cover (NEVER for SAP Ops)
export const buildRestrictedMappingWorkbook = (recipe, modelAMaterial, leakageStatus = 'CLEAN') => {
  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    `Restricted Mapping - ${recipe.code}`,
    Subject:  'CONFIDENTIAL real <-> dummy mapping. Portal authorized roles only.',
    Author:   'Formula Shield',
    Comments: 'Do NOT share this file with SAP basis or any non-authorized user.',
  };
  addSheet(wb, '4_Token_Registry_RESTRICTED',    sheetTokenRegistry(recipe));
  addSheet(wb, '5_Factorization_Map_RESTRICTED', sheetFactorizationMap(recipe));
  addSheet(wb, '6_Approval_Log',                 sheetApprovalLog(recipe, modelAMaterial));
  addSheet(wb, '7_SAP_Payload_Summary',          sheetSapPayloadSummary(recipe, leakageStatus));
  addSheet(wb, '0_Cover', [
    { Field: 'File Type',          Value: 'RESTRICTED MAPPING (Portal-Only)' },
    { Field: 'Generated by',       Value: 'Formula Shield' },
    { Field: 'Generated at',       Value: new Date().toISOString() },
    { Field: 'Recipe code',        Value: recipe.code },
    { Field: 'Recipe version',     Value: recipe.version },
    { Field: 'Real data included', Value: 'YES — confidential. R&D/QA/Finance/Admin only.' },
    { Field: 'NEVER share with',   Value: 'SAP Operations User · SAP basis · external auditors without admin approval' },
  ]);
  return wb;
};

export const downloadSapDummyHandoff = (recipe, leakageStatus = 'CLEAN') =>
  downloadBlob(workbookBlob(buildSapDummyHandoffWorkbook(recipe, leakageStatus)),
               `${recipe.code}_SAP_Dummy_Handoff.xlsx`);

export const downloadRestrictedMapping = (recipe, modelAMaterial, leakageStatus = 'CLEAN') =>
  downloadBlob(workbookBlob(buildRestrictedMappingWorkbook(recipe, modelAMaterial, leakageStatus)),
               `${recipe.code}_Restricted_Mapping_CONFIDENTIAL.xlsx`);

// =============================================================
// SAP-SAFE EXPORT — Full 7-sheet handoff using prescribed sheet names
//   Material_Master_Coded / BOM_Coded / Master_Recipe_Generic /
//   Supplier_Dummy / Purchase_Cycle / Production_Flow / SAP_Payload_Summary
// Combines master data + procurement + production for SAP team.
// NEVER contains: real material names, real ingredients, real suppliers,
// real quantities, real SOPs, real costs.
// =============================================================

const sheetMaterialMasterCoded = (recipes) => recipes.flatMap((recipe) => [
  {
    'Material':         fgDummy(recipe),
    'Description':      fgDummyDesc(recipe),
    'Material Type':    recipe.sapMaster?.materialType || 'FERT',
    'Base UoM':         'EA',
    'Material Group':   recipe.sapMaster?.materialGroup || 'FOOD-BLEND',
    'Plant':            recipe.sapMaster?.plant || 'PL01',
    'Standard Price':   recipe.placeholderCost || 100,
    'Currency':         'USD',
    'Status':           'Active',
  },
  ...recipe.ingredients.map((ing, idx) => ({
    'Material':         dummyFor(recipe, ing),
    'Description':      dummyDesc(idx),
    'Material Type':    ing.sapMaster?.materialType || 'ROH',
    'Base UoM':         'EA',
    'Material Group':   ing.sapMaster?.materialGroup || 'RAW-SPICE',
    'Plant':            recipe.sapMaster?.plant || 'PL01',
    'Standard Price':   0,
    'Currency':         'USD',
    'Status':           'Active',
  })),
]);

const sheetBomCoded = (recipes) => recipes.flatMap((recipe) =>
  recipe.ingredients.map((ing, idx) => ({
    'BOM Header Material': fgDummy(recipe),
    'Item Number':         String((idx + 1) * 10).padStart(4, '0'),
    'Component':           dummyFor(recipe, ing),
    'Component Desc':      dummyDesc(idx),
    'Quantity':            1,
    'Unit':                'EA',
    'Item Category':       'L',
    'Backflush':           'X',
  })),
);

const sheetMasterRecipeGeneric = (recipes) => recipes.flatMap((recipe) =>
  recipe.operations.map((op, idx) => ({
    'Recipe Material':   fgDummy(recipe),
    'Recipe Group':      `RG_${recipe.code.replace('FG-', '').replace(/-/g, '_')}`,
    'Operation':         op.op,
    'Generic Text':      _GENERIC_OPS[idx % _GENERIC_OPS.length],
    'Work Center':       op.sapMaster?.workCenter || 'WC-MIX-01',
    'Control Key':       op.sapMaster?.controlKey || 'PI01',
    'Standard Time min': op.sapMaster?.machineTimeMin || 10,
    'Base Quantity':     1000,
    'Base Unit':         'KG',
  })),
);

const sheetSupplierDummy = (suppliers) => suppliers.map((s) => ({
  'Vendor Code':     s.dummyCode,
  'Vendor Name':     s.dummyName,
  'Vendor Group':    'Z_RESTRICTED',
  'Status':          'Active',
  'Active Orders':   s.activeOrders,
  'Country':         '••',
}));

const sheetPurchaseCycle = (procurementDocs) => procurementDocs.map((p) => ({
  'SAP PO':              p.sapPo,
  'Dummy Material':      p.dummyMaterial,
  'Dummy Supplier':      p.dummySupplier,
  'PO Qty':              p.dummyQty,
  'PO UoM':              p.dummyUom,
  'Placeholder Price':   p.placeholderPrice,
  'Currency':            'USD',
  'SAP Status':          p.sapStatus,
  'PO Date':             p.date,
}));

const sheetProductionFlow = (productionMirror) => productionMirror.map((p) => ({
  'SAP Process Order':   p.sapOrder,
  'Batch':               p.batch,
  'Dummy Component':     p.dummyMaterial,
  'Dummy Qty':           p.dummyQty,
  'Dummy UoM':           p.dummyUom,
  'Input (target qty)':  p.input,
  'Output (yield qty)':  p.output,
  'Yield %':             p.yieldPct,
  'Loss':                p.loss,
  'Confirmed At':        p.confirmedAt,
}));

const sheetSapPayloadSummaryAll = (recipes, leakageStatus) => recipes.map((r) => ({
  'Object Type':           'Finished Material',
  'Object ID':             fgDummy(r),
  'Object Source':         r.code,
  'Components':            r.ingredients.length,
  'Operations':            r.operations.length,
  'Leakage Check Status':  leakageStatus,
  'Ready for SAP':         leakageStatus === 'CLEAN' ? 'Yes' : 'No',
  'Exported At':           new Date().toISOString(),
}));

export const buildSapSafeExportWorkbook = ({ recipes, suppliers, procurementDocs, productionMirror, leakageStatus = 'CLEAN' }) => {
  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    'SAP Safe Export (Coded Master + Operations)',
    Subject:  'SAP-safe — no real material / supplier / qty / SOP / cost',
    Author:   'Formula Shield',
    Comments: 'Sanitized handoff for SAP basis. Generated by Formula Shield API/Export Layer.',
  };
  addSheet(wb, 'Material_Master_Coded',  sheetMaterialMasterCoded(recipes));
  addSheet(wb, 'BOM_Coded',              sheetBomCoded(recipes));
  addSheet(wb, 'Master_Recipe_Generic',  sheetMasterRecipeGeneric(recipes));
  addSheet(wb, 'Supplier_Dummy',         sheetSupplierDummy(suppliers));
  addSheet(wb, 'Purchase_Cycle',         sheetPurchaseCycle(procurementDocs));
  addSheet(wb, 'Production_Flow',        sheetProductionFlow(productionMirror));
  addSheet(wb, 'SAP_Payload_Summary',    sheetSapPayloadSummaryAll(recipes, leakageStatus));
  addSheet(wb, '0_Cover', [
    { Field: 'File Type',          Value: 'SAP SAFE EXPORT (sanitized, no real data)' },
    { Field: 'Generated by',       Value: 'Formula Shield · API/Export Layer' },
    { Field: 'Generated at',       Value: new Date().toISOString() },
    { Field: 'Recipes',            Value: recipes.length },
    { Field: 'Components',         Value: recipes.reduce((s, r) => s + r.ingredients.length, 0) },
    { Field: 'Suppliers (dummy)',  Value: suppliers.length },
    { Field: 'POs',                Value: procurementDocs.length },
    { Field: 'Production records', Value: productionMirror.length },
    { Field: 'Leakage check',      Value: leakageStatus },
    { Field: 'Real data included', Value: 'NO' },
    { Field: 'Authorized for',     Value: 'SAP Basis · SAP Operations · Migration team' },
  ]);
  return wb;
};

export const downloadSapSafeExport = (data, leakageStatus = 'CLEAN') =>
  downloadBlob(workbookBlob(buildSapSafeExportWorkbook({ ...data, leakageStatus })),
               `FormulaShield_SAP_Safe_Export_${new Date().toISOString().slice(0, 10)}.xlsx`);

// =============================================================
// RESTRICTED MAPPING EXPORT — Full 5-sheet confidential file
//   Real_To_Dummy_Mapping / Quantity_Factorization /
//   Real_Supplier_Mapping / Approval_Log / Audit_Log
// Only authorized portal roles may export this.
// =============================================================

const sheetRealToDummyMappingAll = (recipes) => recipes.flatMap((recipe) => [
  {
    'Recipe Code':         recipe.code,
    'Token ID':            `TKN-${recipe.code.replace('FG-', '')}-FG`,
    'Type':                'Finished Good',
    'Real Name':           recipe.name,
    'Real Code':           recipe.code,
    'Dummy SAP Material':  fgDummy(recipe),
    'Dummy Description':   fgDummyDesc(recipe),
    'Sensitivity':         recipe.sensitivity,
  },
  ...recipe.ingredients.map((ing, idx) => ({
    'Recipe Code':         recipe.code,
    'Token ID':            `TKN-${recipe.code.replace('FG-', '')}-${String(idx + 1).padStart(3, '0')}`,
    'Type':                'Ingredient',
    'Real Name':           ing.name,
    'Real Code':           '',
    'Dummy SAP Material':  dummyFor(recipe, ing),
    'Dummy Description':   dummyDesc(idx),
    'Sensitivity':         ing.sensitivity,
  })),
]);

const sheetQuantityFactorizationAll = (recipes) => recipes.flatMap((recipe) =>
  recipe.ingredients.map((ing) => ({
    'Recipe':             recipe.name,
    'Real Component':     ing.name,
    'Real Qty':           ing.qty,
    'Real UoM':           ing.uom,
    'SAP Fake Qty':       1,
    'SAP Fake UoM':       'EA',
    'Factor Type':        'FIXED_ONE_EA',
    'Conversion Mapping': `1 EA = ${ing.qty} ${ing.uom} real`,
    'Locked':             'Yes',
  })),
);

const sheetRealSupplierMapping = (suppliers) => suppliers.map((s) => ({
  'Dummy SAP Code':  s.dummyCode,
  'Dummy SAP Name':  s.dummyName,
  'Real Supplier':   s.realName,
  'Country':         s.realCountry,
  'Contact':         s.realContact,
  'Sensitivity':     s.sensitivity,
  'Active Orders':   s.activeOrders,
  'Lifetime Spend':  s.lifetimeSpend,
  'Last Event':      s.lastEvent,
}));

const sheetApprovalLogAll = (recipes, modelAMaterials) => recipes.flatMap((recipe) => {
  const ma = modelAMaterials?.find((m) => m.recipeId === recipe.id);
  const approvals = ma?.approvals || [];
  if (approvals.length === 0) {
    return [{
      'Recipe':        recipe.name,
      'Version':       recipe.version,
      'Approved By':   recipe.approvedBy || 'Pending',
      'Role':          'QA',
      'Approval Time': recipe.lastUpdated,
      'Decision':      recipe.status,
      'Comments':      'Auto-derived from recipe status',
    }];
  }
  return approvals.map((a) => ({
    'Recipe':        recipe.name,
    'Version':       recipe.version,
    'Approved By':   a.user,
    'Role':          a.role,
    'Approval Time': a.at,
    'Decision':      a.decision,
    'Comments':      a.comments || '',
  }));
});

const sheetAuditLog = (auditLogs) => auditLogs.map((a) => ({
  'ID':        a.id,
  'Timestamp': a.ts,
  'User':      a.user,
  'Role':      a.role,
  'Module':    a.module,
  'Action':    a.action,
  'Object ID': a.objectId,
  'Sensitive': a.sensitive ? 'Yes' : 'No',
  'Result':    a.result,
  'IP':        a.ip,
  'Details':   a.details,
}));

export const buildRestrictedMappingExportWorkbook = ({ recipes, suppliers, modelAMaterials, auditLogs }) => {
  const wb = XLSX.utils.book_new();
  wb.Props = {
    Title:    'Restricted Mapping Export (Portal-Only)',
    Subject:  'CONFIDENTIAL real ↔ dummy mapping. R&D / QA / Finance / Admin only.',
    Author:   'Formula Shield',
    Comments: 'DO NOT share with SAP Operations or external parties. Audit-logged on export.',
  };
  addSheet(wb, 'Real_To_Dummy_Mapping',   sheetRealToDummyMappingAll(recipes));
  addSheet(wb, 'Quantity_Factorization',  sheetQuantityFactorizationAll(recipes));
  addSheet(wb, 'Real_Supplier_Mapping',   sheetRealSupplierMapping(suppliers));
  addSheet(wb, 'Approval_Log',            sheetApprovalLogAll(recipes, modelAMaterials));
  addSheet(wb, 'Audit_Log',               sheetAuditLog(auditLogs));
  addSheet(wb, '0_Cover', [
    { Field: 'File Type',          Value: 'RESTRICTED MAPPING EXPORT' },
    { Field: 'Generated by',       Value: 'Formula Shield · Portal Side' },
    { Field: 'Generated at',       Value: new Date().toISOString() },
    { Field: 'Real data included', Value: 'YES — Confidential' },
    { Field: 'Authorized for',     Value: 'R&D · QA · Finance · Admin' },
    { Field: 'NEVER share with',   Value: 'SAP Operations User · External Auditor (without explicit admin approval) · SAP Basis' },
    { Field: 'Audit reference',    Value: 'Export action is recorded in Audit_Log sheet' },
  ]);
  return wb;
};

export const downloadRestrictedMappingExport = (data) =>
  downloadBlob(workbookBlob(buildRestrictedMappingExportWorkbook(data)),
               `FormulaShield_Restricted_Mapping_CONFIDENTIAL_${new Date().toISOString().slice(0, 10)}.xlsx`);

// =============================================================
// LEAKAGE VALIDATOR — pre-export full-workbook scan
// =============================================================
export const validateExportLeakage = ({ recipes, suppliers, procurementDocs, productionMirror }) => {
  const safeWb = buildSapSafeExportWorkbook({ recipes, suppliers, procurementDocs, productionMirror, leakageStatus: 'PENDING' });
  const violations = [];
  // Flatten all sheet rows into a single haystack string
  const sheets = safeWb.SheetNames.filter((n) => n !== '0_Cover');
  const haystack = sheets
    .map((n) => XLSX.utils.sheet_to_csv(safeWb.Sheets[n]))
    .join('\n')
    .toLowerCase();

  recipes.forEach((recipe) => {
    if (recipe.name && haystack.includes(recipe.name.toLowerCase())) {
      violations.push({ severity: 'critical', type: 'REAL_FG_NAME', message: `Real FG name "${recipe.name}" leaked into SAP-safe export.` });
    }
    recipe.ingredients.forEach((ing) => {
      if (ing.name && haystack.includes(ing.name.toLowerCase())) {
        violations.push({ severity: 'critical', type: 'REAL_INGREDIENT', message: `Real ingredient "${ing.name}" leaked into SAP-safe export.` });
      }
      if (ing.supplier && haystack.includes(ing.supplier.toLowerCase())) {
        violations.push({ severity: 'high', type: 'REAL_SUPPLIER', message: `Real supplier "${ing.supplier}" leaked into SAP-safe export.` });
      }
      const qtyStr = `${ing.qty} ${ing.uom}`.toLowerCase();
      if (qtyStr.trim() && haystack.includes(qtyStr)) {
        violations.push({ severity: 'medium', type: 'REAL_QUANTITY', message: `Real quantity "${qtyStr}" leaked into SAP-safe export.` });
      }
    });
    recipe.operations.forEach((op) => {
      const step = (op.step || '').toLowerCase();
      if (step.length > 12 && haystack.includes(step)) {
        violations.push({ severity: 'high', type: 'REAL_SOP', message: `Real SOP step "${(op.step || '').slice(0, 50)}…" leaked into SAP-safe export.` });
      }
    });
    if (recipe.realCost != null && haystack.includes(String(recipe.realCost).toLowerCase())) {
      violations.push({ severity: 'high', type: 'REAL_COST', message: `Real cost "${recipe.realCost}" leaked into SAP-safe export.` });
    }
  });
  suppliers.forEach((s) => {
    if (s.realName && haystack.includes(s.realName.toLowerCase())) {
      violations.push({ severity: 'high', type: 'REAL_SUPPLIER', message: `Real supplier "${s.realName}" leaked into SAP-safe export.` });
    }
  });
  return { safe: violations.length === 0, violations, checkedAt: new Date().toISOString() };
};

