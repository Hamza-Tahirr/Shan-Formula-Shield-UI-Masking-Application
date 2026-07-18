// Audit logging — every major action creates an immutable entry.
// Entries are prepended so the newest event is always first.

let seq = Date.now() % 100000;

const MOCK_DEVICES = ['CORP-LT-0142 / Edge 126', 'CORP-LT-0077 / Chrome 137', 'CORP-WS-0031 / Edge 126'];
const MOCK_IPS = ['10.24.8.112', '10.24.8.57', '10.24.12.201'];

/**
 * Create a normalized audit entry.
 * Required: user, role, action, module. Optional: objectId, sensitive,
 * result ('Success'|'Denied'|'Failed'|'Warning'), details.
 */
export function makeAuditEntry({
  user, role, action, module, objectId = '—',
  sensitive = false, result = 'Success', details = '',
}) {
  seq += 1;
  return {
    id: `AUD-${String(seq).padStart(8, '0')}`,
    timestamp: new Date().toISOString(),
    user,
    role,
    action,
    module,
    objectId,
    sensitiveDataAccessed: sensitive ? 'Yes' : 'No',
    result,
    ip: MOCK_IPS[seq % MOCK_IPS.length],
    device: MOCK_DEVICES[seq % MOCK_DEVICES.length],
    details,
  };
}

/** Canonical action names — keeps the log filterable and consistent. */
export const AUDIT_ACTIONS = {
  LOGIN: 'User login',
  LOGOUT: 'User logout',
  ROLE_SWITCHED: 'Role switched',
  MATERIAL_CREATED: 'Material created',
  BOM_CREATED: 'BOM created',
  BOM_SUBMITTED: 'BOM submitted for approval',
  ROUTING_CREATED: 'Routing / master recipe created',
  FACTORIZATION_ASSIGNED: 'Factorization assigned',
  TOKEN_GENERATED: 'Dummy token generated',
  TOKEN_ROTATED: 'Token rotated',
  MAPPING_LOCKED: 'Token mapping locked',
  SAP_PREVIEW_VIEWED: 'SAP dummy preview viewed',
  EXCEL_EXPORTED: 'SAP Safe Excel exported',
  RESTRICTED_EXPORT: 'Restricted mapping exported',
  LEAKAGE_PASSED: 'Leakage validation passed',
  LEAKAGE_FAILED: 'Leakage validation failed',
  REAL_INGREDIENT_VIEWED: 'Real ingredient viewed',
  REAL_QTY_VIEWED: 'Real quantity viewed',
  REAL_SUPPLIER_VIEWED: 'Real supplier viewed',
  REAL_COST_VIEWED: 'Real cost viewed',
  RECIPE_APPROVED: 'Recipe approved',
  RECIPE_REJECTED: 'Recipe rejected',
  MAPPING_VIEWED: 'Token mapping viewed',
  SETTINGS_CHANGED: 'Settings changed',
  GATE_APPROVED: 'Production release gate approved',
  GATE_REJECTED: 'Production release gate rejected',
  RECON_SIGNED: 'Month-end reconciliation signed off',
  ACCESS_DENIED: 'Access denied',
  PR_CREATED: 'Purchase requisition created',
  PO_CREATED: 'Purchase order created',
  GRN_POSTED: 'Goods receipt posted',
  QA_DECISION: 'Quality inspection decision recorded',
  INVOICE_POSTED: 'Supplier invoice posted',
  CONFIRMATION_POSTED: 'Production confirmation posted',
  FG_RECEIPT_POSTED: 'Finished goods receipt posted',
  ORDER_TECO: 'Process order technically completed',
  COSTING_APPROVED: 'Cost estimate approved',
};
