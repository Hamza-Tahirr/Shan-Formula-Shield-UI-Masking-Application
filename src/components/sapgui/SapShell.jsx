import { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, Eye, Pencil, Plus, MonitorCog } from 'lucide-react';

/* ============================================================
   SAP GUI-inspired transaction chrome (layout homage only —
   no SAP assets). Used inside the existing product shell.
   ============================================================ */

/** Message state helper: const [message, say] = useSapMessage(); say('text','error') */
export function useSapMessage() {
  const [message, setMessage] = useState(null);
  const say = (text, type = 'success') => setMessage({ text, type, ts: Date.now() });
  return [message, say];
}

/** Small SAP GUI style toolbar button. */
export function SapBtn({ icon: Icon, children, onClick, disabled, active, title, tone }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-7 items-center gap-1 rounded-[3px] border px-2 text-[11.5px] font-medium transition-colors
        ${active
          ? 'border-sapblue bg-sapblue text-white'
          : tone === 'positive'
            ? 'border-ok-line bg-ok-bg text-ok hover:border-ok'
            : tone === 'negative'
              ? 'border-err-line bg-err-bg text-err hover:border-err'
              : 'border-[#B6C9D9] bg-gradient-to-b from-white to-[#E9F0F6] text-body hover:border-sapblue hover:text-sapblue'}
        ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
    >
      {Icon && <Icon size={13} />}
      {children}
    </button>
  );
}

/** Thin vertical divider between toolbar button clusters. */
export function SapSep() {
  return <span className="mx-1 h-5 w-px shrink-0 bg-[#C3D2E0]" />;
}

/** Display / Change / Create mode toggle (MM03/MM02/MM01 feel). */
export function SapModeToggle({ mode, onMode }) {
  const MODES = [
    { key: 'display', label: 'Display', icon: Eye },
    { key: 'change', label: 'Change', icon: Pencil },
    { key: 'create', label: 'Create', icon: Plus },
  ];
  return (
    <div className="inline-flex overflow-hidden rounded-[3px] border border-[#B6C9D9]">
      {MODES.map((m, i) => (
        <button
          key={m.key}
          type="button"
          onClick={() => onMode(m.key)}
          className={`inline-flex h-7 items-center gap-1 px-2.5 text-[11.5px] font-semibold transition-colors
            ${mode === m.key ? 'bg-sapblue text-white' : 'bg-gradient-to-b from-white to-[#E9F0F6] text-body hover:text-sapblue'}
            ${i > 0 ? 'border-l border-[#B6C9D9]' : ''}`}
        >
          <m.icon size={12} /> {m.label}
        </button>
      ))}
    </div>
  );
}

/** Toolbar document selector (object picker), SAP field look. */
export function SapDocSelect({ label, value, onChange, options, width = 'w-64' }) {
  return (
    <label className="inline-flex items-center gap-1.5">
      {label && <span className="text-[11.5px] text-mut">{label}</span>}
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className={`h-7 rounded-[2px] border border-[#9DBBD4] bg-white px-1.5 font-mono text-[12px] text-ink outline-none focus:border-sapblue ${width}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

const MSG_STYLE = {
  success: { icon: CheckCircle2, cls: 'text-ok', bar: 'bg-[#F1F8F3]' },
  error: { icon: XCircle, cls: 'text-err', bar: 'bg-[#FBEFEF]' },
  warning: { icon: AlertTriangle, cls: 'text-warn', bar: 'bg-[#FdF6EC]' },
  info: { icon: Info, cls: 'text-sapblue', bar: 'bg-[#EFF5FB]' },
};

/** SAP-like status/message bar pinned to the bottom of the transaction card. */
export function SapMessageBar({ message, transaction = 'FSHD' }) {
  const style = message ? (MSG_STYLE[message.type] || MSG_STYLE.info) : null;
  const Icon = style?.icon;
  return (
    <div className={`flex h-8 items-center gap-2 border-t border-[#C3D2E0] px-3 ${style ? style.bar : 'bg-[#EDF2F7]'}`}>
      {message ? (
        <>
          <Icon size={14} className={`shrink-0 ${style.cls}`} />
          <span key={message.ts} className="fs-toast truncate text-[12px] font-medium text-ink" title={message.text}>
            {message.text}
          </span>
        </>
      ) : (
        <span className="text-[11.5px] text-mut">Ready.</span>
      )}
      <span className="ml-auto hidden shrink-0 items-center gap-1.5 font-mono text-[10.5px] text-mut sm:flex">
        <MonitorCog size={11} /> {transaction} · FS1 (1) 100 · MOCK · INS
      </span>
    </div>
  );
}

/**
 * Transaction screen frame:
 * [application toolbar] / [transaction title] / [striped content] / [message bar]
 */
export default function SapTransaction({ title, toolbar, message, children, transaction }) {
  return (
    <div className="flex min-h-[560px] flex-col overflow-hidden rounded-md border border-[#B6C9D9] bg-card shadow-sm">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#C3D2E0] bg-[#EDF2F7] px-2.5 py-1.5">
        {toolbar}
      </div>
      <div className="border-b border-[#D9E2EC] bg-white px-4 py-2">
        <h2 className="truncate text-[17px] font-light text-ink">{title}</h2>
      </div>
      <div className="sap-stripes flex-1 space-y-3 overflow-x-auto p-3">
        {children}
      </div>
      <SapMessageBar message={message} transaction={transaction} />
    </div>
  );
}
