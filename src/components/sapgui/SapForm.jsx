import { Check } from 'lucide-react';

/* SAP GUI-inspired form primitives: group boxes, label/field rows, tab strip. */

/** Group box with blue-underlined title (SAP "General Data" style). */
export function SapGroup({ title, children, className = '' }) {
  return (
    <fieldset className={`rounded-[2px] border border-[#C9D6E2] bg-white/85 ${className}`}>
      {title && (
        <div className="border-b-2 border-sapblue/50 px-3 pb-1 pt-1.5 text-[12.5px] font-semibold text-ink">
          {title}
        </div>
      )}
      <div className="grid gap-x-10 gap-y-[5px] p-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Full-width child inside a SapGroup grid. */
export function SapSpan({ children }) {
  return <div className="sm:col-span-2">{children}</div>;
}

/**
 * SAP field row: fixed label column + boxed value.
 * readOnly → gray display box; editable → white input; required → tick mark when empty.
 */
export function SapField({
  label, value, onChange, readOnly = true, required = false,
  width = 'w-56', type = 'text', options, uom, mono = true, placeholder,
}) {
  const empty = value === '' || value == null;
  const boxBase = `h-[26px] rounded-[2px] border px-1.5 text-[12px] leading-6 ${mono ? 'font-mono' : ''}`;
  return (
    <div className="flex items-start gap-2">
      <span className="w-44 shrink-0 pt-[4px] text-[12px] leading-4 text-body">{label}</span>
      <div className="flex min-w-0 items-center gap-1.5">
        {readOnly ? (
          <div
            className={`${boxBase} ${width} truncate border-[#C9D6E2] bg-[#EEF2F5] text-ink`}
            title={typeof value === 'string' ? value : undefined}
          >
            {empty ? '' : value}
          </div>
        ) : options ? (
          <select
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            className={`${boxBase} ${width} border-[#9DBBD4] bg-white text-ink outline-none focus:border-sapblue`}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((o) => (
              <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
            ))}
          </select>
        ) : (
          <div className={`relative ${width}`}>
            {required && empty && (
              <span className="pointer-events-none absolute left-1 top-1/2 flex h-3.5 w-3.5 -translate-y-1/2 items-center justify-center border border-[#9DBBD4] bg-white">
                <Check size={9} className="text-mut" />
              </span>
            )}
            <input
              type={type}
              value={value ?? ''}
              placeholder={placeholder}
              onChange={(e) => onChange(type === 'number' ? e.target.value : e.target.value)}
              className={`${boxBase} w-full border-[#9DBBD4] bg-white text-ink outline-none focus:border-sapblue ${required && empty ? 'pl-6' : ''}`}
            />
          </div>
        )}
        {uom && <span className="shrink-0 text-[12px] text-mut">{uom}</span>}
      </div>
    </div>
  );
}

/** SAP tab strip (Basic data 1 / Purchasing / MRP … look). */
export function SapTabs({ tabs, active, onChange }) {
  return (
    <div className="flex flex-wrap items-end gap-x-0.5 border-b-2 border-sapblue">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          className={`-mb-[2px] rounded-t-[3px] border border-b-0 px-3 py-[5px] text-[12px] transition-colors
            ${active === t.key
              ? 'border-sapblue bg-white font-semibold text-ink shadow-[inset_0_2px_0_#0A6ED1]'
              : 'border-[#C3D2E0] bg-[#E4ECF3] text-body hover:bg-[#EFF4F9]'}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** SAP system-status text line (REL PRC MACM SETC style). */
export function SapStatusLine({ label = 'System Status', statuses = [] }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-44 shrink-0 text-[12px] text-body">{label}</span>
      <span className="font-mono text-[12px] font-semibold tracking-wide text-ink">
        {statuses.filter(Boolean).join('  ') || '—'}
      </span>
    </div>
  );
}
