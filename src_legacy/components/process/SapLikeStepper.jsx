import { CheckCircle2, Circle, ChevronRight } from 'lucide-react';

const STEPS = [
  { n: 1, label: 'Create Material' },
  { n: 2, label: 'Create BOM' },
  { n: 3, label: 'Create Routing' },
  { n: 4, label: 'Factorization' },
  { n: 5, label: 'Validate & Approve' },
  { n: 6, label: 'Publish to SAP' },
];

// SAP UI5 WizardProgress-style stepper
export default function SapLikeStepper({ activeStep, completedSteps = {}, onStep }) {
  return (
    <div className="flex items-center gap-0.5 overflow-x-auto pb-0.5">
      {STEPS.map((s, i) => {
        const isActive = activeStep === s.n;
        const isDone = completedSteps[s.n];
        let bg = 'transparent';
        let fg = 'var(--sap-text)';
        let bd = 'var(--sap-border)';
        if (isActive) { bg = '#0a6ed1'; fg = '#fff'; bd = '#0a6ed1'; }
        else if (isDone) { bg = '#fff'; fg = '#107e3e'; bd = '#107e3e'; }
        return (
          <div key={s.n} className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onStep?.(s.n)}
              className="flex items-center gap-1.5 px-2.5 h-7 text-[11.5px] font-semibold transition-colors"
              style={{ background: bg, color: fg, border: `1px solid ${bd}` }}
              onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'var(--sap-bg-soft)'; }}
              onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = bg; }}
            >
              {isDone && !isActive
                ? <CheckCircle2 className="w-3.5 h-3.5" />
                : isActive
                  ? <Circle className="w-3.5 h-3.5" style={{ fill: '#fff' }} />
                  : <Circle className="w-3.5 h-3.5" />}
              <span className="font-bold">{s.n}</span>
              <span>{s.label}</span>
            </button>
            {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 shrink-0" style={{ color: 'var(--sap-text-muted)' }} />}
          </div>
        );
      })}
    </div>
  );
}
