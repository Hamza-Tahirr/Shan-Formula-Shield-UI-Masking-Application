import { Routes, Route, Navigate } from 'react-router-dom';
import Shell from './components/layout/Shell.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ModelAFlow from './pages/ModelAFlow.jsx';
import MaterialMaster from './pages/MaterialMaster.jsx';
import BomFormulaBuilder from './pages/BomFormulaBuilder.jsx';
import MasterRecipeRouting from './pages/MasterRecipeRouting.jsx';
import TokenMappingRegistry from './pages/TokenMappingRegistry.jsx';
import QuantityFactorization from './pages/QuantityFactorization.jsx';
import SapCodedPreview from './pages/SapCodedPreview.jsx';
import ProcurementControl from './pages/ProcurementControl.jsx';
import GrnQuality from './pages/GrnQuality.jsx';
import ProductionOrders from './pages/ProductionOrders.jsx';
import RestrictedOrderGate from './pages/RestrictedOrderGate.jsx';
import ProductionMirror from './pages/ProductionMirror.jsx';
import CostEstimateCycle from './pages/CostEstimateCycle.jsx';
import MonthEndReconciliation from './pages/MonthEndReconciliation.jsx';
import ExcelExportCenter from './pages/ExcelExportCenter.jsx';
import FieldMapping from './pages/FieldMapping.jsx';
import AuditLogs from './pages/AuditLogs.jsx';
import IntegrationMonitor from './pages/IntegrationMonitor.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/model-a-flow" element={<ModelAFlow />} />
        <Route path="/material-master" element={<MaterialMaster />} />
        <Route path="/bom-formula" element={<BomFormulaBuilder />} />
        <Route path="/master-recipe" element={<MasterRecipeRouting />} />
        <Route path="/token-registry" element={<TokenMappingRegistry />} />
        <Route path="/factorization" element={<QuantityFactorization />} />
        <Route path="/procurement" element={<ProcurementControl />} />
        <Route path="/grn-quality" element={<GrnQuality />} />
        <Route path="/production-orders" element={<ProductionOrders />} />
        <Route path="/release-gate" element={<RestrictedOrderGate />} />
        <Route path="/production-mirror" element={<ProductionMirror />} />
        <Route path="/cost-estimate" element={<CostEstimateCycle />} />
        <Route path="/reconciliation" element={<MonthEndReconciliation />} />
        <Route path="/sap-preview" element={<SapCodedPreview />} />
        <Route path="/export-center" element={<ExcelExportCenter />} />
        <Route path="/field-mapping" element={<FieldMapping />} />
        <Route path="/integration-monitor" element={<IntegrationMonitor />} />
        <Route path="/audit-logs" element={<AuditLogs />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
