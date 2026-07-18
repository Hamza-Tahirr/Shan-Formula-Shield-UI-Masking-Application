import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * Dark SAP-console process flow card.
 * nodes: [{ label, sublabel?, tone?: 'default'|'active'|'done', alt?: {label, sublabel} }]
 * A node with `alt` renders two stacked alternatives (e.g. in-house vs external).
 */
export default function ProcessFlowCard({ title, subtitle, nodes }) {
  const nodeCls = (tone) =>
    tone === 'active'
      ? 'border-sapblue bg-sapblue/15 text-white'
      : tone === 'done'
        ? 'border-ok/60 bg-ok/10 text-emerald-200'
        : 'border-shell-line bg-shell-hover text-slate-200';

  return (
    <div className="rounded-md border border-shell-line bg-shell p-4 shadow-sm">
      {(title || subtitle) && (
        <div className="mb-3">
          {title && <h3 className="text-[13px] font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
      )}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {nodes.map((node, i) => (
          <React.Fragment key={node.label}>
            {i > 0 && <ArrowRight size={16} className="shrink-0 text-slate-500" />}
            {node.alt ? (
              <div className="flex shrink-0 flex-col gap-1.5">
                <div className={`rounded border px-3 py-1.5 ${nodeCls(node.tone)}`}>
                  <div className="text-[11.5px] font-semibold whitespace-nowrap">{node.label}</div>
                  {node.sublabel && <div className="text-[10px] text-slate-400 whitespace-nowrap">{node.sublabel}</div>}
                </div>
                <div className={`rounded border px-3 py-1.5 ${nodeCls(node.alt.tone)}`}>
                  <div className="text-[11.5px] font-semibold whitespace-nowrap">{node.alt.label}</div>
                  {node.alt.sublabel && <div className="text-[10px] text-slate-400 whitespace-nowrap">{node.alt.sublabel}</div>}
                </div>
              </div>
            ) : (
              <div className={`shrink-0 rounded border px-3 py-2 ${nodeCls(node.tone)}`}>
                <div className="text-[11.5px] font-semibold whitespace-nowrap">{node.label}</div>
                {node.sublabel && <div className="text-[10px] text-slate-400 whitespace-nowrap">{node.sublabel}</div>}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
