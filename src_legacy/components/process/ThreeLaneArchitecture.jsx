import { motion } from 'framer-motion';
import {
  ShieldCheck, FlaskConical, Layers, ListChecks, Calculator,
  Database, Boxes, Truck, Factory, FileSpreadsheet,
  ScanLine, ChevronDown, KeyRound,
} from 'lucide-react';

const LANES = [
  {
    id: 'portal',
    title: 'Portal System',
    badge: 'Real Confidential Master Data',
    subtitle: 'Authored by R&D · Approved by QA + Finance · Locked portal-side',
    accent: '#0a6ed1',
    steps: [
      { icon: FlaskConical, title: 'Portal Material Master', sub: 'Real FG code · name · UoM · plant · sensitivity' },
      { icon: Layers,       title: 'Portal BOM',              sub: 'Real components · real qty · real supplier' },
      { icon: ListChecks,   title: 'Portal Master Recipe',    sub: 'Real SOP · times · temps · mix speeds' },
      { icon: KeyRound,     title: 'Token Mapping Registry',  sub: 'Real ↔ dummy tokens · factorization locked' },
    ],
  },
  {
    id: 'api',
    title: 'API / Export Layer',
    badge: 'Transform · Sanitize · Validate',
    subtitle: 'Factorization engine + leakage validator before anything leaves the portal',
    accent: '#df6e0c',
    steps: [
      { icon: Calculator,      title: 'UOM + Qty Conversion',      sub: 'Fixed 1 EA · Ratio · Batch normalized · Manual' },
      { icon: ScanLine,        title: 'Leakage Validator',         sub: 'Blocks real names / qty / suppliers / SOPs / costs' },
      { icon: FileSpreadsheet, title: 'SAP Safe Export',           sub: '7 sheets · Material / BOM / Recipe / Supplier / PO / Production / Summary' },
      { icon: ShieldCheck,     title: 'Restricted Mapping Export', sub: '5 sheets · Real↔Dummy · Factorization · Suppliers · Approvals · Audit' },
    ],
  },
  {
    id: 'sap',
    title: 'SAP System',
    badge: 'Coded / Dummy Operational Data',
    subtitle: 'SAP S/4HANA Cloud runs standard MM / BOM / PP / Purchase / GR / Production on dummy data',
    accent: '#107e3e',
    steps: [
      { icon: Database, title: 'Dummy Material Master',  sub: 'REF_FG_X7G9_NNN · Generic description · Std SAP master' },
      { icon: Boxes,    title: 'Dummy BOM',               sub: 'All components = 1 EA · Generic component names' },
      { icon: Truck,    title: 'Purchase + GRN + QC',     sub: 'PO / PR / GR / Inspection lot on dummy material' },
      { icon: Factory,  title: 'Process Order + Reports', sub: 'SAP reports show dummy values; real values stay in portal' },
    ],
  },
];

export default function ThreeLaneArchitecture({ compact = false }) {
  return (
    <div className="space-y-2">
      {LANES.map((lane, idx) => (
        <div key={lane.id}>
          <Lane lane={lane} compact={compact} />
          {idx < LANES.length - 1 && (
            <div className="flex items-center justify-center py-1">
              <div
                className="flex items-center gap-1.5 px-2.5 py-1"
                style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)', color: 'var(--sap-text-muted)' }}
              >
                <span className="text-[10px] uppercase tracking-wider font-semibold">
                  {idx === 0 ? 'Sanitize + Factorize' : 'Excel Handoff · Released APIs'}
                </span>
                <ChevronDown className="w-3 h-3" />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Lane({ lane }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)' }}
    >
      {/* Lane header — flat SAP panel with colored left rail */}
      <div
        className="flex items-center justify-between gap-3 px-3.5 py-2 flex-wrap"
        style={{
          background: 'var(--sap-bg-soft)',
          borderBottom: '1px solid var(--sap-border)',
          borderLeft: `3px solid ${lane.accent}`,
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 flex items-center justify-center"
            style={{ background: '#fff', color: lane.accent, border: `1px solid ${lane.accent}` }}
          >
            <ShieldCheck className="w-4 h-4" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[14px] font-semibold leading-tight tracking-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{lane.title}</p>
            <p className="text-[11px] leading-tight mt-0.5 m-0" style={{ color: 'var(--sap-text-muted)' }}>{lane.subtitle}</p>
          </div>
        </div>
        <span
          className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
          style={{ background: '#fff', color: lane.accent, border: `1px solid ${lane.accent}` }}
        >
          {lane.badge}
        </span>
      </div>

      {/* Step tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
        {lane.steps.map((s, idx) => {
          const StepIcon = s.icon;
          return (
            <div
              key={idx}
              className="px-3 py-2.5 relative"
              style={{
                background: 'var(--sap-card)',
                borderRight: idx < lane.steps.length - 1 ? '1px solid var(--sap-divider)' : 'none',
                borderBottom: '0',
              }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <div
                  className="w-5 h-5 flex items-center justify-center text-[10px] font-bold"
                  style={{ background: lane.accent, color: '#fff' }}
                >
                  {idx + 1}
                </div>
                <StepIcon className="w-3.5 h-3.5" style={{ color: lane.accent }} />
              </div>
              <p className="text-[12px] font-semibold leading-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{s.title}</p>
              <p className="text-[10.5px] leading-snug mt-0.5 m-0" style={{ color: 'var(--sap-text-muted)' }}>{s.sub}</p>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
