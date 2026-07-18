import React from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';

/**
 * Three-lane swimlane (Portal → Adapter → SAP).
 * lanes: [{ title, subtitle, icon, tone: 'portal'|'adapter'|'sap', steps: [{label, sublabel?}] }]
 */
const TONES = {
  portal: {
    head: 'bg-shell text-white',
    body: 'border-shell-line/30 bg-card',
    step: 'border-line bg-page text-ink',
    accent: 'text-sapblue',
  },
  adapter: {
    head: 'bg-amberacc text-white',
    body: 'border-warn-line bg-card',
    step: 'border-warn-line bg-warn-bg text-ink',
    accent: 'text-amberacc',
  },
  sap: {
    head: 'bg-sapblue text-white',
    body: 'border-info-line bg-card',
    step: 'border-info-line bg-info-bg text-ink',
    accent: 'text-sapblue-dark',
  },
};

export default function SwimlaneFlow({ lanes }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
      {lanes.map((lane, laneIdx) => {
        const tone = TONES[lane.tone] || TONES.portal;
        return (
          <React.Fragment key={lane.title}>
            {laneIdx > 0 && (
              <div className="hidden items-center justify-center lg:flex">
                <ArrowRight size={22} className="text-mut" />
              </div>
            )}
            <div className={`overflow-hidden rounded-md border shadow-sm ${tone.body}`}>
              <div className={`flex items-center gap-2 px-4 py-3 ${tone.head}`}>
                {lane.icon && <lane.icon size={16} />}
                <div>
                  <div className="text-[13px] font-semibold leading-4">{lane.title}</div>
                  {lane.subtitle && <div className="text-[10.5px] opacity-80">{lane.subtitle}</div>}
                </div>
              </div>
              <div className="p-3">
                {lane.steps.map((step, i) => (
                  <React.Fragment key={step.label}>
                    {i > 0 && (
                      <div className="flex justify-center py-0.5">
                        <ChevronDown size={13} className={tone.accent} />
                      </div>
                    )}
                    <div className={`rounded border px-3 py-2 ${tone.step}`}>
                      <div className="text-[12px] font-semibold leading-4">{step.label}</div>
                      {step.sublabel && <div className="mt-0.5 text-[10.5px] text-mut">{step.sublabel}</div>}
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
