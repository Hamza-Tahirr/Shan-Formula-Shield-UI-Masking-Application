import { useNavigate } from 'react-router-dom';
import { ShieldHalf, Shuffle, Server, ArrowRight, Database, Lock, FileCheck2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import SwimlaneFlow from '../components/process/SwimlaneFlow.jsx';
import PortalRealDataPreview from '../components/process/PortalRealDataPreview.jsx';
import SapDummyPayloadPreview from '../components/process/SapDummyPayloadPreview.jsx';
import Button from '../components/common/Button.jsx';
import { useApp } from '../context/AppContext.jsx';
import { canViewRealIngredient } from '../utils/security.js';

const LANES = [
  {
    title: 'Formula Shield Portal',
    subtitle: 'Real confidential master data',
    tone: 'portal',
    icon: ShieldHalf,
    steps: [
      { label: 'Create Material', sublabel: 'Real code, name, supplier, cost' },
      { label: 'Create BOM / Formula', sublabel: 'Real components & quantities' },
      { label: 'Create Routing / Master Recipe', sublabel: 'Real SOPs, temps, speeds' },
      { label: 'Define Quantity Factorization', sublabel: 'Fixed EA / Ratio / Batch / Manual' },
      { label: 'Validate & Approve', sublabel: 'R&D → QA → Finance workflow' },
      { label: 'Publish Dummy Payload / Export Excel', sublabel: 'Only tokenized data leaves' },
    ],
  },
  {
    title: 'Export / Adapter Layer',
    subtitle: 'Transformation · validation · handoff',
    tone: 'adapter',
    icon: Shuffle,
    steps: [
      { label: 'Token Generation', sublabel: 'Dummy material / vendor codes' },
      { label: 'Mapping Lock', sublabel: 'Reverse mapping sealed in portal' },
      { label: 'Leakage Validation', sublabel: 'Payload scanned for real values' },
      { label: 'SAP-Safe Payload Creation', sublabel: 'Coded records only' },
      { label: 'Excel Handoff', sublabel: 'Current phase — mock mode' },
      { label: 'Future SAP API Adapter', sublabel: 'Released APIs · Integration Suite' },
    ],
  },
  {
    title: 'SAP System',
    subtitle: 'Coded / dummy operational data',
    tone: 'sap',
    icon: Server,
    steps: [
      { label: 'Dummy Material', sublabel: 'FG-SEC-0001 · RM-Z0003' },
      { label: 'Dummy BOM', sublabel: 'Factorized quantities (1 EA)' },
      { label: 'Dummy Routing / Master Recipe', sublabel: 'Generic operation text' },
      { label: 'MRP / PR / PO Visibility', sublabel: 'Standard procurement runs' },
      { label: 'GR / Quality / Invoice', sublabel: 'Standard logistics execution' },
      { label: 'Production Confirmation & Reports', sublabel: 'Reports show dummy values only' },
    ],
  },
];

export default function ModelAFlow() {
  const nav = useNavigate();
  const { role } = useApp();
  const realOk = canViewRealIngredient(role);

  return (
    <div>
      <PageHeader
        title="Model A: Portal Creates, SAP Executes"
        subtitle="Portal authors confidential master data. SAP runs standard operations using dummy/tokenized records. The real-to-dummy mapping never leaves Formula Shield."
        actions={<Button variant="primary" onClick={() => nav('/material-master')}>Start in Material Master</Button>}
      />

      <SwimlaneFlow lanes={LANES} />

      {/* Principle cards */}
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="rounded-md border border-line bg-card p-4 shadow-sm">
          <Database size={16} className="text-sapblue" />
          <h3 className="mt-2 text-[13px] font-semibold text-ink">Portal holds the truth</h3>
          <p className="mt-1 text-[11.5px] leading-4.5 text-mut">
            Real material master, BOMs, recipes, suppliers, costs, SOPs and the factorization mapping are stored and encrypted inside Formula Shield with full audit coverage.
          </p>
        </div>
        <div className="rounded-md border border-line bg-card p-4 shadow-sm">
          <Lock size={16} className="text-amberacc" />
          <h3 className="mt-2 text-[13px] font-semibold text-ink">SAP sees tokens only</h3>
          <p className="mt-1 text-[11.5px] leading-4.5 text-mut">
            SAP Operations users work with coded materials, dummy vendors, factorized quantities and generic operation text. Nothing in SAP reveals the formula.
          </p>
        </div>
        <div className="rounded-md border border-line bg-card p-4 shadow-sm">
          <FileCheck2 size={16} className="text-ok" />
          <h3 className="mt-2 text-[13px] font-semibold text-ink">Every handoff is validated</h3>
          <p className="mt-1 text-[11.5px] leading-4.5 text-mut">
            Leakage validation blocks any export containing real names, quantities, suppliers, SOPs or costs — and every attempt is audit-logged.
          </p>
        </div>
      </div>

      {/* Worked example */}
      <h2 className="fs-section-title mb-2 mt-6">Worked Example — one component, end to end</h2>
      <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <PortalRealDataPreview
          restricted={!realOk}
          entries={[
            { label: 'Component', value: 'Secret Spice Blend X7' },
            { label: 'Material Code', value: 'RM-3007', mono: true },
            { label: 'Real Quantity', value: '32.5 KG per 100 KG batch' },
            { label: 'Supplier', value: 'Supplier Alpha Foods' },
            { label: 'Real Price', value: '18.75 USD / KG' },
            { label: 'SOP', value: 'SOP-MMA-001 · low-shear pre-blend' },
          ]}
          footer="Stored encrypted in Formula Shield · access audit-logged"
        />
        <div className="flex items-center justify-center">
          <div className="flex flex-col items-center gap-1 rounded-md border border-warn-line bg-warn-bg px-4 py-3">
            <Shuffle size={18} className="text-amberacc" />
            <span className="text-[10.5px] font-bold uppercase tracking-wide text-amberacc">Tokenize</span>
            <ArrowRight size={16} className="text-amberacc" />
          </div>
        </div>
        <SapDummyPayloadPreview
          entries={[
            { label: 'Component', value: 'RM-Z0003', mono: true },
            { label: 'Description', value: 'REF_X7G9_003', mono: true },
            { label: 'SAP Quantity', value: '1 EA' },
            { label: 'Vendor', value: 'VEN-90012 (SUPP_X7)', mono: true },
            { label: 'Price', value: '1.00 USD (placeholder)' },
            { label: 'Operation Text', value: 'Processing operation step 0010' },
          ]}
          footer="Mapping stored in portal: 1 EA in SAP = 32.5 KG real in portal"
        />
      </div>
    </div>
  );
}
