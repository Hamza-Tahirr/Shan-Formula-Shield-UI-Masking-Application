import { ROLES } from '../data/mockData';

// =============================================================
// Formula Shield — Role-based access matrix
// Single source of truth for what each role is allowed to see.
// Pages call these helpers; pages never inspect role strings directly.
// =============================================================

const r = (role) => role || '';

export const canViewRealIngredient = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canViewRealQuantity = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.ADMIN].includes(r(role));

export const canViewRealSupplier = (role) =>
  [ROLES.RND, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canViewRealCost = (role) =>
  [ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canViewSOP = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.ADMIN].includes(r(role));

export const canEditRecipe = (role) =>
  [ROLES.RND, ROLES.ADMIN].includes(r(role));

export const canApproveRecipe = (role) =>
  [ROLES.QA, ROLES.ADMIN].includes(r(role));

export const canApproveCosting = (role) =>
  [ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canApproveReleaseGate = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canViewTokenRegistry = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.AUDITOR, ROLES.ADMIN].includes(r(role));

export const canViewTokenRealMapping = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canPublishToSap = (role) =>
  [ROLES.ADMIN].includes(r(role));

export const canResolveDummyPo = (role) =>
  [ROLES.RND, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canSendSupplierDocument = (role) =>
  [ROLES.RND, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canGenerateRealPoDocument = (role) =>
  [ROLES.RND, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canMirrorProduction = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.ADMIN].includes(r(role));

export const canRunCostCycle = (role) =>
  [ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canSignOffReconciliation = (role) =>
  [ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canManageSettings = (role) =>
  [ROLES.ADMIN].includes(r(role));

export const canViewAuditLogs = (role) =>
  [ROLES.AUDITOR, ROLES.ADMIN].includes(r(role));

export const canGenerateRecipeApproval = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.ADMIN].includes(r(role));

export const canGenerateAuditReport = (role) =>
  [ROLES.AUDITOR, ROLES.ADMIN].includes(r(role));

export const canGenerateCostReconciliation = (role) =>
  [ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canSeeDummyOnly = (role) => role === ROLES.SAP_OPS;

export const isAuditor = (role) => role === ROLES.AUDITOR;

// ---------- Model A Flow specific ----------
export const canRunModelAFlow = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canCreateMaterial = (role) =>
  [ROLES.RND, ROLES.ADMIN].includes(r(role));

export const canCreateBom = (role) =>
  [ROLES.RND, ROLES.ADMIN].includes(r(role));

export const canCreateRouting = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.ADMIN].includes(r(role));

export const canAssignFactorization = (role) =>
  [ROLES.RND, ROLES.ADMIN].includes(r(role));

export const canViewFactorizationMapping = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canViewRealMaterialName = (role) =>
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const canExportDummyHandoff = (role) =>
  // Dummy SAP-safe file: even SAP Ops can pull it
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.SAP_OPS, ROLES.ADMIN].includes(r(role));

export const canExportRestrictedMapping = (role) =>
  // Confidential real <-> dummy mapping: NEVER for SAP Ops/Auditor
  [ROLES.RND, ROLES.QA, ROLES.FINANCE, ROLES.ADMIN].includes(r(role));

export const HIDDEN_PLACEHOLDER = 'Hidden by policy';
export const PROTECTED_PLACEHOLDER = 'Protected Component';
export const DUMMY_BADGE = 'Dummy SAP view';
export const REAL_BADGE = 'Real portal view';
export const RESTRICTED_BADGE = 'Restricted access';
