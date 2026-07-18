import { Search, RotateCcw } from 'lucide-react';

/** SAP-style filter bar shown above list reports. */
export function FilterField({ label, children }) {
  return (
    <label className="flex min-w-[150px] flex-col gap-1">
      <span className="text-[11px] font-medium text-mut">{label}</span>
      {children}
    </label>
  );
}

export function FilterSelect({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-8 rounded border border-line bg-card px-2 text-[12px] text-ink outline-none focus:border-sapblue"
    >
      {options.map((o) => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  );
}

export function FilterInput({ value, onChange, placeholder }) {
  return (
    <div className="relative">
      <Search size={13} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-mut" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 w-full min-w-[210px] rounded border border-line bg-card pl-7 pr-2 text-[12px] text-ink outline-none placeholder:text-mut/70 focus:border-sapblue"
      />
    </div>
  );
}

export default function FilterBar({ children, onReset, right }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3 rounded-md border border-line bg-card px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-end gap-4">{children}</div>
      <div className="flex items-center gap-2">
        {right}
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="flex h-8 items-center gap-1 rounded border border-line px-3 text-[12px] font-medium text-body hover:border-sapblue hover:text-sapblue"
          >
            <RotateCcw size={12} /> Reset
          </button>
        )}
      </div>
    </div>
  );
}
