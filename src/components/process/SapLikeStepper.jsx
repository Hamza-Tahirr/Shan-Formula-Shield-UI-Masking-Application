import React from 'react';
import { Check } from 'lucide-react';

/**
 * Horizontal document-flow stepper.
 * steps: [{ label, sublabel?, status: 'done' | 'active' | 'pending' | 'blocked' }]
 */
export default function SapLikeStepper({ steps }) {
  return (
    <div className="overflow-x-auto rounded-md border border-line bg-card p-4 shadow-sm">
      <div className="flex min-w-max items-start">
        {steps.map((step, i) => (
          <React.Fragment key={step.label}>
            {i > 0 && (
              <div className={`mt-[13px] h-[2px] w-10 shrink-0 lg:w-16 ${steps[i].status === 'pending' && steps[i - 1].status !== 'done' ? 'bg-line' : steps[i - 1].status === 'done' ? 'bg-ok' : 'bg-line'}`} />
            )}
            <div className="flex w-32 shrink-0 flex-col items-center text-center lg:w-36">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                  step.status === 'done'
                    ? 'border-ok bg-ok text-white'
                    : step.status === 'active'
                      ? 'border-sapblue bg-info-bg text-sapblue'
                      : step.status === 'blocked'
                        ? 'border-err bg-err-bg text-err'
                        : 'border-line bg-page text-mut'
                }`}
              >
                {step.status === 'done' ? <Check size={13} strokeWidth={3} /> : i + 1}
              </div>
              <div className={`mt-1.5 text-[11.5px] font-semibold leading-4 ${step.status === 'pending' ? 'text-mut' : 'text-ink'}`}>
                {step.label}
              </div>
              {step.sublabel && <div className="mt-0.5 text-[10px] leading-3.5 text-mut">{step.sublabel}</div>}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
