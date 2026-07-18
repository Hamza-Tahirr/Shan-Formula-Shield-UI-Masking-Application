import { motion } from 'framer-motion';
import {
  ShieldCheck, FlaskConical, Layers, ListChecks, Calculator, CheckCircle2, UploadCloud,
  Database, Boxes, FileBarChart2, ClipboardCheck, Truck, BarChart3, ChevronRight,
} from 'lucide-react';

const PORTAL_STEPS = [
  { id: 'p1', n: 1, title: 'Create Material',           icon: FlaskConical, sub: 'Real FG code, name, UoM, plant — captured securely in portal' },
  { id: 'p2', n: 2, title: 'Create BOM',                icon: Layers,        sub: 'Real components + real quantities + real suppliers' },
  { id: 'p3', n: 3, title: 'Create Routing / Recipe',   icon: ListChecks,    sub: 'Real SOP steps, times, temps, mix speeds' },
  { id: 'p4', n: 4, title: 'Quantity Factorization',    icon: Calculator,    sub: 'Real qty → SAP fake qty mapping. Token registry locked.' },
  { id: 'p5', n: 5, title: 'Validate & Approve',         icon: CheckCircle2,  sub: 'R&D + QA + Finance sign-off · leakage scan passes' },
  { id: 'p6', n: 6, title: 'Publish Dummy to SAP',       icon: UploadCloud,   sub: 'Only sanitized payload leaves portal' },
];

const SAP_STEPS = [
  { id: 's1', n: 1, title: 'Auto-create Dummy Material',  icon: Database,         sub: 'REF_FG_X7G9_NNN · Generic description · Standard SAP master' },
  { id: 's2', n: 2, title: 'Create Dummy BOM',             icon: Boxes,            sub: 'All components shown as 1 EA · Generic names · No real qty' },
  { id: 's3', n: 3, title: 'Create Dummy Routing',         icon: FileBarChart2,    sub: 'Generic operation text · No real SOP visible' },
  { id: 's4', n: 4, title: 'SAP MRP / PR / PO',            icon: ClipboardCheck,   sub: 'Standard SAP planning + procurement on dummy materials' },
  { id: 's5', n: 5, title: 'SAP GR / Confirmation',        icon: Truck,            sub: 'Operator confirms goods movement on dummy components' },
  { id: 's6', n: 6, title: 'SAP Reports show Dummy',       icon: BarChart3,        sub: 'Standard reporting on dummy values · Real values stay in portal' },
];

export default function SwimlaneFlow({ activeStep = 0, onStepClick }) {
  return (
    <div className="space-y-2">
      <Lane
        side="portal"
        title="Portal Side"
        subtitle="Real confidential master data — authorized users only"
        icon={ShieldCheck}
        accent="#0a6ed1"
        steps={PORTAL_STEPS}
        activeStep={activeStep}
        onStepClick={onStepClick}
      />
      <div className="flex items-center justify-center py-1">
        <div className="flex items-center gap-1.5 px-2.5 py-1" style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)', color: 'var(--sap-text-muted)' }}>
          <span className="text-[10px] uppercase tracking-wider font-semibold">Sanitize</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[10px] uppercase tracking-wider font-semibold">Publish dummy payload</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[10px] uppercase tracking-wider font-semibold">SAP</span>
        </div>
      </div>
      <Lane
        side="sap"
        title="SAP Side"
        subtitle="Dummy operational data — visible to SAP Operations users"
        icon={Database}
        accent="#107e3e"
        steps={SAP_STEPS}
      />
    </div>
  );
}

function Lane({ side, title, subtitle, icon: Icon, accent, steps, activeStep, onStepClick }) {
  const isPortal = side === 'portal';
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)' }}
    >
      <div
        className="flex items-center justify-between gap-3 px-3.5 py-2 flex-wrap"
        style={{ background: 'var(--sap-bg-soft)', borderBottom: '1px solid var(--sap-border)', borderLeft: `3px solid ${accent}` }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: '#fff', color: accent, border: `1px solid ${accent}` }}>
            <Icon className="w-4 h-4" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[14px] font-semibold leading-tight tracking-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{title}</p>
            <p className="text-[11px] leading-tight mt-0.5 m-0" style={{ color: 'var(--sap-text-muted)' }}>{subtitle}</p>
          </div>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: '#fff', color: accent, border: `1px solid ${accent}` }}>
          {isPortal ? 'Real data' : 'Dummy data'}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0">
        {steps.map((s, idx) => {
          const isActive = activeStep === s.n;
          const isClickable = isPortal && typeof onStepClick === 'function';
          const StepIcon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={isClickable ? () => onStepClick(s.n) : undefined}
              disabled={!isClickable}
              className="text-left px-3 py-2.5 relative transition-colors"
              style={{
                background: isActive ? 'var(--sap-info-bg)' : 'var(--sap-card)',
                borderRight: idx < steps.length - 1 ? '1px solid var(--sap-divider)' : 'none',
                borderTop: isActive ? `2px solid ${accent}` : '2px solid transparent',
                cursor: isClickable ? 'pointer' : 'default',
              }}
              onMouseEnter={(e) => { if (isClickable && !isActive) e.currentTarget.style.background = 'var(--sap-bg-soft)'; }}
              onMouseLeave={(e) => { if (isClickable && !isActive) e.currentTarget.style.background = 'var(--sap-card)'; }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-5 h-5 flex items-center justify-center text-[10.5px] font-bold" style={{ background: accent, color: '#fff' }}>
                  {s.n}
                </div>
                <StepIcon className="w-3.5 h-3.5" style={{ color: accent }} />
              </div>
              <p className="text-[12px] font-semibold leading-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{s.title}</p>
              <p className="text-[10.5px] leading-snug mt-0.5 m-0" style={{ color: 'var(--sap-text-muted)' }}>{s.sub}</p>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
