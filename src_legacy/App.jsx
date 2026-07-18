import { useState, useCallback, useEffect, useMemo } from 'react';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import Toast from './components/common/Toast';
import Modal from './components/common/Modal';
import Button from './components/common/Button';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import ModelAFlow from './pages/ModelAFlow';
import SecureRecipeMaster from './pages/SecureRecipeMaster';
import TokenRegistry from './pages/TokenRegistry';
import PublishToSap from './pages/PublishToSap';
import ProcurementControl from './pages/ProcurementControl';
import RestrictedOrderGate from './pages/RestrictedOrderGate';
import ProductionMirror from './pages/ProductionMirror';
import CostEstimateCycle from './pages/CostEstimateCycle';
import MonthEndReconciliation from './pages/MonthEndReconciliation';
import DocumentGenerator from './pages/DocumentGenerator';
import AuditAccessLogs from './pages/AuditAccessLogs';
import IntegrationMonitor from './pages/IntegrationMonitor';
import GrnQualityFlow from './pages/GrnQualityFlow';
import DummySupplierMapping from './pages/DummySupplierMapping';
import ExcelExportCenter from './pages/ExcelExportCenter';
import Settings from './pages/Settings';
import {
  USERS, RECIPES, TOKEN_REGISTRY, PROCUREMENT_DOCS, PROCESS_ORDERS,
  PRODUCTION_MIRROR, COST_ESTIMATE_CYCLE, RECONCILIATION_PERIODS, SETTINGS_DEFAULT,
} from './data/mockData';
import { loadFromStorage, saveToStorage } from './utils/storage';
import { addAuditLog } from './utils/audit';

const DEMO_STEPS = [
  'Open Executive Dashboard',
  'Show concept: Portal has real data, SAP has dummy data',
  'Switch role to R&D Authorized User',
  'Open Secure Recipe Master',
  'Open Masala Mix A and show real ingredients',
  'Submit recipe for review',
  'Switch to QA Authorized User and approve',
  'Switch to Finance Authorized User and approve costing',
  'Freeze recipe version',
  'Open Token Registry and generate dummy SAP tokens',
  'Open Publish to SAP and publish dummy material/BOM/recipe mock',
  'Switch to SAP Operations User and show only dummy data',
  'Open Procurement Control',
  'Simulate SAP PO release event',
  'Resolve dummy PO to real supplier PO in portal',
  'Open Restricted Order Gate',
  'Approve SAP process order release',
  'Open Production Mirror',
  'Mirror dummy SAP consumption into real portal ledger',
  'Open Cost Estimate Cycle',
  'Recalculate real cost and publish placeholder price',
  'Open Month-End Reconciliation',
  'Compare SAP variance vs portal expected variance',
  'Open Audit Logs',
  'Show every sensitive action logged',
];

const KEYS = {
  user: 'formulashield_user',
  recipes: 'formulashield_recipes',
  tokens: 'formulashield_tokens',
  procurement: 'formulashield_procurement',
  processOrders: 'formulashield_process_orders',
  production: 'formulashield_production',
  costCycle: 'formulashield_cost_cycle',
  reconciliation: 'formulashield_reconciliation',
  settings: 'formulashield_settings',
  audit: 'formulashield_audit_logs',
};

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(() => loadFromStorage(KEYS.user, USERS[0]));
  const [recipes, setRecipes] = useState(() => loadFromStorage(KEYS.recipes, RECIPES));
  const [tokens, setTokens] = useState(() => loadFromStorage(KEYS.tokens, TOKEN_REGISTRY));
  const [procurementDocs, setProcurementDocs] = useState(() => loadFromStorage(KEYS.procurement, PROCUREMENT_DOCS));
  const [processOrders, setProcessOrders] = useState(() => loadFromStorage(KEYS.processOrders, PROCESS_ORDERS));
  const [productionMirror, setProductionMirror] = useState(() => loadFromStorage(KEYS.production, PRODUCTION_MIRROR));
  const [costCycle, setCostCycle] = useState(() => loadFromStorage(KEYS.costCycle, COST_ESTIMATE_CYCLE));
  const [reconciliationPeriods, setReconciliationPeriods] = useState(() => loadFromStorage(KEYS.reconciliation, RECONCILIATION_PERIODS));
  const [settings, setSettings] = useState(() => loadFromStorage(KEYS.settings, SETTINGS_DEFAULT));

  const [selectedRecipeId, setSelectedRecipeId] = useState('r1');
  const [toasts, setToasts] = useState([]);
  const [showDemoGuide, setShowDemoGuide] = useState(false);

  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);
  const dismissToast = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const persist = (key, value, setter) => {
    setter(value);
    saveToStorage(key, value);
  };

  const handleUserChange = (user) => {
    persist(KEYS.user, user, setCurrentUser);
    addAuditLog({ user: user.name, role: user.role, module: 'Auth', action: 'Role switched', objectId: user.id, sensitive: false, details: `Active role is now ${user.role}` });
    addToast({ type: 'info', title: 'Role switched', message: `Now viewing as ${user.name} · ${user.role}` });
  };

  const onUpdateRecipe = (updated) => {
    const exists = recipes.some((r) => r.id === updated.id);
    const next = exists ? recipes.map((r) => r.id === updated.id ? updated : r) : [updated, ...recipes];
    persist(KEYS.recipes, next, setRecipes);
  };
  const onUpdateTokens = (next) => persist(KEYS.tokens, next, setTokens);
  const onUpdateProcurement = (next) => persist(KEYS.procurement, next, setProcurementDocs);
  const onUpdateProcessOrders = (next) => persist(KEYS.processOrders, next, setProcessOrders);
  const onUpdateProduction = (next) => persist(KEYS.production, next, setProductionMirror);
  const onUpdateCostCycle = (next) => persist(KEYS.costCycle, next, setCostCycle);
  const onUpdateReconciliation = (next) => persist(KEYS.reconciliation, next, setReconciliationPeriods);
  const onUpdateSettings = (next) => persist(KEYS.settings, next, setSettings);

  const resetDemoData = () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    setCurrentUser(USERS[0]);
    setRecipes(RECIPES);
    setTokens(TOKEN_REGISTRY);
    setProcurementDocs(PROCUREMENT_DOCS);
    setProcessOrders(PROCESS_ORDERS);
    setProductionMirror(PRODUCTION_MIRROR);
    setCostCycle(COST_ESTIMATE_CYCLE);
    setReconciliationPeriods(RECONCILIATION_PERIODS);
    setSettings(SETTINGS_DEFAULT);
  };

  useEffect(() => {
    // Scroll to top on page change
    window.scrollTo({ top: 0 });
  }, [currentPage]);

  const badges = useMemo(() => ({
    'order-gate': processOrders.filter((o) => o.portalStatus === 'Pending Approval').length || null,
    'procurement': procurementDocs.filter((d) => d.portalStatus === 'Awaiting Resolution').length || null,
  }), [processOrders, procurementDocs]);

  const pageProps = {
    currentUser, recipes, tokens, procurementDocs, processOrders,
    productionMirror, costCycle, reconciliationPeriods, settings,
    selectedRecipeId,
    onSelectRecipe: setSelectedRecipeId,
    onNavigate: setCurrentPage,
    onShowDemoGuide: () => setShowDemoGuide(true),
    onUpdateRecipe, onUpdateTokens, onUpdateProcurement, onUpdateProcessOrders,
    onUpdateProduction, onUpdateCostCycle, onUpdateReconciliation, onUpdateSettings,
    onResetDemoData: resetDemoData,
    onAddToast: addToast,
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':      return <ExecutiveDashboard {...pageProps} />;
      case 'model-a-flow':   return <ModelAFlow {...pageProps} />;
      case 'recipe-master':  return <SecureRecipeMaster {...pageProps} />;
      case 'token-registry': return <TokenRegistry {...pageProps} />;
      case 'publish':        return <PublishToSap {...pageProps} />;
      case 'procurement':    return <ProcurementControl {...pageProps} />;
      case 'order-gate':     return <RestrictedOrderGate {...pageProps} />;
      case 'production':     return <ProductionMirror {...pageProps} />;
      case 'cost-cycle':     return <CostEstimateCycle {...pageProps} />;
      case 'reconciliation': return <MonthEndReconciliation {...pageProps} />;
      case 'documents':      return <DocumentGenerator {...pageProps} />;
      case 'audit':          return <AuditAccessLogs {...pageProps} />;
      case 'integration':    return <IntegrationMonitor {...pageProps} />;
      case 'grn-quality':    return <GrnQualityFlow {...pageProps} />;
      case 'supplier-mapping': return <DummySupplierMapping {...pageProps} />;
      case 'export-center':  return <ExcelExportCenter {...pageProps} />;
      case 'settings':       return <Settings {...pageProps} />;
      default:               return <ExecutiveDashboard {...pageProps} />;
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--sap-bg)', color: 'var(--sap-text)' }}>
      <Topbar
        currentUser={currentUser}
        onUserChange={handleUserChange}
        onShowDemoGuide={() => setShowDemoGuide(true)}
        pendingAlerts={badges['order-gate'] || 0}
        environment={settings.sapEnvLabel}
      />
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} badges={badges} />

      <main className="ml-60 pt-11 min-h-screen">
        <div className="px-4 py-3 max-w-screen-2xl mx-auto">
          {renderPage()}
        </div>
      </main>

      <Toast toasts={toasts} onDismiss={dismissToast} />

      <Modal
        open={showDemoGuide}
        onClose={() => setShowDemoGuide(false)}
        title="Boss Demo Guide — 25-step walkthrough"
        maxWidth="max-w-2xl"
        footer={<Button onClick={() => setShowDemoGuide(false)}>Start Demo</Button>}
      >
        <p className="text-[12.5px] mb-2.5" style={{ color: 'var(--sap-text-muted)' }}>Follow this sequence to give a complete executive walkthrough of Formula Shield. Estimated duration: 10–12 minutes.</p>
        <ol className="max-h-[60vh] overflow-y-auto pr-1" style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-divider)' }}>
          {DEMO_STEPS.map((step, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 px-3 py-1.5"
              style={{ borderBottom: i < DEMO_STEPS.length - 1 ? '1px solid var(--sap-divider)' : 'none' }}
            >
              <span
                className="w-5 h-5 flex items-center justify-center text-[10.5px] font-bold shrink-0"
                style={{ background: 'var(--sap-info-bg)', color: 'var(--sap-info)', border: '1px solid var(--sap-info-border)' }}
              >{i + 1}</span>
              <span className="text-[12.5px] leading-snug" style={{ color: 'var(--sap-text)' }}>{step}</span>
            </li>
          ))}
        </ol>
      </Modal>
    </div>
  );
}

export default App;
