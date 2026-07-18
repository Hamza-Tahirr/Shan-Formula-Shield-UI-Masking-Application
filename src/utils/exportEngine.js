// Excel export engine — builds the two workbooks:
//  1) SAP Safe Dummy Export  — coded/tokenized values only, leakage-validated
//  2) Restricted Mapping Export — real ↔ dummy mapping, watermarked, role-gated
import * as XLSX from 'xlsx';
import { sanitizeBomForSap, sanitizeRoutingForSap } from './security.js';
import { mappingStatement } from './factorizationEngine.js';
import { PLACEHOLDER_PRICE, PLACEHOLDER_CURRENCY } from './tokenEngine.js';

const byId = (list, key = 'id') => Object.fromEntries((list || []).map((x) => [x[key], x]));

// ---------------------------------------------------------------------------
// 1) SAP SAFE DUMMY EXPORT — the only file that ever travels toward SAP.
// ---------------------------------------------------------------------------

/** Build the SAP-safe payload object (also used by leakage validation). */
export function buildSapSafePayload(state) {
  const materialsById = byId(state.materials);
  const suppliersById = byId(state.suppliers);

  const materialMasterCoded = (state.materials || []).map((m) => ({
    'SAP Material': m.sapCode,
    'SAP Description': m.sapDescription,
    'Material Type': m.type === 'FG' ? 'FERT' : 'ROH',
    'Material Group': m.sapMaterialGroup,
    'Base UoM': 'EA',
    'Plant': m.plant,
    'Standard Price': PLACEHOLDER_PRICE.toFixed(2),
    'Currency': PLACEHOLDER_CURRENCY,
    'Vendor': (suppliersById[m.supplierId] || {}).dummyVendorCode || '',
    'Status': m.status,
  }));

  const bomCoded = (state.boms || []).flatMap((bom) => {
    const coded = sanitizeBomForSap(bom, { materialsById });
    return coded.items.map((it) => ({
      'BOM Number': coded.bomNumber,
      'Header Material': coded.headerMaterial,
      'Header Description': coded.headerDescription,
      'Plant': coded.plant,
      'Base Qty': coded.baseQty,
      'Base UoM': coded.baseUom,
      'Item': it.itemNo,
      'Component': it.component,
      'Component Description': it.componentDescription,
      'Quantity': it.quantity,
      'UoM': it.uom,
      'Item Cat.': it.itemCategory,
    }));
  });

  const recipeGeneric = (state.recipes || []).flatMap((r) => {
    const coded = sanitizeRoutingForSap(r, { materialsById });
    return coded.operations.map((op) => ({
      'Recipe': coded.recipeNumber,
      'Material': coded.material,
      'Plant': coded.plant,
      'Operation': op.opNo,
      'Description': op.description,
      'Work Center': op.workCenter,
      'Control Key': op.controlKey,
      'Duration': op.duration,
      'Unit': op.durationUnit,
      'Instruction': op.instruction,
    }));
  });

  const supplierDummy = (state.suppliers || []).map((s) => ({
    'Vendor Code': s.dummyVendorCode,
    'Vendor Alias': s.dummyAlias,
    'Vendor Description': s.dummyDescription,
    'Country': 'PK',
    'Payment Terms': 'Standard',
    'Status': 'Active',
  }));

  const purchaseCycle = [
    ...(state.purchaseRequisitions || []).map((pr) => ({
      'Document': 'Purchase Requisition',
      'Number': pr.prNumber,
      'Material': (byId(state.materials)[pr.materialId] || {}).sapCode || '',
      'Quantity': pr.sapQty,
      'UoM': pr.sapUom,
      'Vendor': (suppliersById[pr.supplierId] || {}).dummyVendorCode || '',
      'Status': pr.status,
      'Date': pr.date,
    })),
    ...(state.purchaseOrders || []).map((po) => ({
      'Document': 'Purchase Order',
      'Number': po.poNumber,
      'Material': (byId(state.materials)[po.materialId] || {}).sapCode || '',
      'Quantity': po.sapQty,
      'UoM': po.sapUom,
      'Vendor': (suppliersById[po.supplierId] || {}).dummyVendorCode || '',
      'Status': po.sapStatus,
      'Date': po.date,
    })),
    ...(state.grns || []).map((g) => ({
      'Document': 'Goods Receipt',
      'Number': g.grnNumber,
      'Material': (byId(state.materials)[g.materialId] || {}).sapCode || '',
      'Quantity': g.sapQty,
      'UoM': g.sapUom,
      'Vendor': '',
      'Status': g.stockStatus,
      'Date': g.date,
    })),
  ];

  const productionFlow = (state.processOrders || []).map((o) => ({
    'Process Order': o.orderNumber,
    'Planned Order': o.plannedOrderNumber,
    'Material': (materialsById[o.fgMaterialId] || {}).sapCode || '',
    'Order Qty': o.sapQty,
    'UoM': o.sapUom,
    'Status': o.sapStatus,
    'Gate': o.gateStatus,
    'Confirmed': o.confirmations?.length ? 'Yes' : 'No',
    'FG Receipt': o.fgReceipt ? o.fgReceipt.matDoc : '',
    'TECO': o.teco ? 'Yes' : 'No',
  }));

  const payloadSummary = [
    { 'Payload Section': 'Material Master (coded)', 'Records': materialMasterCoded.length, 'Contains Real Data': 'No' },
    { 'Payload Section': 'Bill of Material (coded)', 'Records': bomCoded.length, 'Contains Real Data': 'No' },
    { 'Payload Section': 'Master Recipe (generic)', 'Records': recipeGeneric.length, 'Contains Real Data': 'No' },
    { 'Payload Section': 'Vendors (dummy)', 'Records': supplierDummy.length, 'Contains Real Data': 'No' },
    { 'Payload Section': 'Purchase Cycle (coded)', 'Records': purchaseCycle.length, 'Contains Real Data': 'No' },
    { 'Payload Section': 'Production Flow (coded)', 'Records': productionFlow.length, 'Contains Real Data': 'No' },
    { 'Payload Section': 'Generated (UTC)', 'Records': new Date().toISOString(), 'Contains Real Data': '—' },
    { 'Payload Section': 'Handoff Mode', 'Records': 'Excel handoff (SAP not connected — mock mode)', 'Contains Real Data': '—' },
  ];

  return {
    Material_Master_Coded: materialMasterCoded,
    BOM_Coded: bomCoded,
    Master_Recipe_Generic: recipeGeneric,
    Supplier_Dummy: supplierDummy,
    Purchase_Cycle: purchaseCycle,
    Production_Flow: productionFlow,
    SAP_Payload_Summary: payloadSummary,
  };
}

/** Write the SAP-safe workbook to a downloaded .xlsx file. */
export function downloadSapSafeWorkbook(payload) {
  const wb = XLSX.utils.book_new();
  Object.entries(payload).forEach(([sheetName, rows]) => {
    const ws = XLSX.utils.json_to_sheet(rows);
    autoWidth(ws, rows);
    XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  });
  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `FormulaShield_SAP_Safe_Export_${stamp}.xlsx`);
}

// ---------------------------------------------------------------------------
// 2) RESTRICTED MAPPING EXPORT — confidential, watermarked, audit-logged.
// ---------------------------------------------------------------------------

export function downloadRestrictedWorkbook(state, user) {
  const materialsById = byId(state.materials);
  const wb = XLSX.utils.book_new();
  const stampIso = new Date().toISOString();
  const watermark = [
    ['*** CONFIDENTIAL — FORMULA SHIELD RESTRICTED MAPPING EXPORT ***'],
    [`Exported by: ${user.name} (${user.id}) · ${stampIso} · Distribution outside authorized roles is prohibited.`],
    [],
  ];

  const addSheet = (name, rows) => {
    const ws = XLSX.utils.aoa_to_sheet(watermark);
    XLSX.utils.sheet_add_json(ws, rows, { origin: 'A4' });
    autoWidth(ws, rows);
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  };

  addSheet('Real_To_Dummy_Mapping', (state.tokenMappings || []).map((t) => ({
    'Real Material Code': t.realMaterialCode,
    'Real Material Name': t.realMaterialName,
    'Dummy SAP Material': t.dummySapMaterialCode,
    'Real Component': t.realComponent,
    'Dummy Component': t.dummyComponent,
    'Mapping Status': t.mappingStatus,
    'Lock Status': t.lockStatus,
    'Recipe Version': t.recipeVersion,
    'Approved By': t.approvedBy,
    'Published To SAP': t.publishedToSap ? 'Yes' : 'No',
    'Last Updated': t.lastUpdated,
  })));

  addSheet('Quantity_Factorization', (state.boms || []).flatMap((bom) =>
    (bom.items || []).map((it) => {
      const comp = materialsById[it.componentId] || {};
      return {
        'BOM': bom.bomNumber,
        'Real Component': comp.realName || it.realComponent,
        'Real Qty': it.realQty,
        'Real UoM': it.realUom,
        'Dummy Component': it.dummyComponent,
        'SAP Fake Qty': it.sapFakeQty,
        'SAP Fake UoM': it.sapFakeUom,
        'Factor Type': it.factorType,
        'Factor Value': it.factorValue,
        'Mapping': mappingStatement(it),
        'Mapping Status': it.mappingStatus,
      };
    })));

  addSheet('Real_Supplier_Mapping', (state.suppliers || []).map((s) => ({
    'Real Supplier': s.realName,
    'Contact': s.contact,
    'Address': s.address,
    'Payment Terms': s.paymentTerms,
    'Dummy Vendor Code': s.dummyVendorCode,
    'Dummy Alias': s.dummyAlias,
    'Dummy Description': s.dummyDescription,
    'Linked Materials': (state.materials || [])
      .filter((m) => m.supplierId === s.id).map((m) => m.realName).join(', '),
  })));

  addSheet('Approval_Log', (state.auditLogs || [])
    .filter((l) => /approv|reject|sign|gate/i.test(l.action))
    .map((l) => ({
      'Timestamp': l.timestamp, 'User': l.user, 'Role': l.role,
      'Action': l.action, 'Object': l.objectId, 'Result': l.result, 'Details': l.details,
    })));

  addSheet('Audit_Log', (state.auditLogs || []).map((l) => ({
    'Timestamp': l.timestamp, 'User': l.user, 'Role': l.role, 'Action': l.action,
    'Module': l.module, 'Object': l.objectId, 'Sensitive': l.sensitiveDataAccessed,
    'Result': l.result, 'IP': l.ip, 'Device': l.device, 'Details': l.details,
  })));

  const stamp = stampIso.slice(0, 10);
  XLSX.writeFile(wb, `FormulaShield_RESTRICTED_Mapping_${stamp}.xlsx`);
}

// ---------------------------------------------------------------------------

function autoWidth(ws, rows) {
  if (!rows || !rows.length) return;
  const keys = Object.keys(rows[0]);
  ws['!cols'] = keys.map((k) => ({
    wch: Math.min(48, Math.max(k.length, ...rows.map((r) => String(r[k] ?? '').length)) + 2),
  }));
}
