// SAP Fiori-style ObjectStatus / Indicator
const VARIANTS = {
  emerald: { bg: 'var(--sap-success-bg)', fg: 'var(--sap-success)', bd: 'var(--sap-success-border)' },
  blue:    { bg: 'var(--sap-info-bg)',    fg: 'var(--sap-info)',    bd: 'var(--sap-info-border)' },
  amber:   { bg: 'var(--sap-warning-bg)', fg: 'var(--sap-warning)', bd: 'var(--sap-warning-border)' },
  red:     { bg: 'var(--sap-error-bg)',   fg: 'var(--sap-error)',   bd: 'var(--sap-error-border)' },
  purple:  { bg: '#f1ebf7',               fg: '#6f42c1',            bd: '#d5c4ea' },
  slate:   { bg: 'var(--sap-neutral-bg)', fg: 'var(--sap-text-muted)', bd: 'var(--sap-neutral-border)' },
  gold:    { bg: 'var(--sap-warning-bg)', fg: '#9a4a06',            bd: 'var(--sap-warning-border)' },
  cream:   { bg: '#fafafa',               fg: 'var(--sap-text)',    bd: 'var(--sap-border)' },
  navy:    { bg: '#e6ecf1',               fg: 'var(--sap-shell-bg)',bd: '#b3c3d2' },
  fmcgRed: { bg: 'var(--sap-error-bg)',   fg: 'var(--sap-error)',   bd: 'var(--sap-error-border)' },
};

export default function Badge({ children, color = 'slate', icon: Icon, className = '' }) {
  const v = VARIANTS[color] || VARIANTS.slate;
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-semibold leading-none ${className}`}
      style={{ background: v.bg, color: v.fg, border: `1px solid ${v.bd}`, borderRadius: '2px' }}
    >
      {Icon ? <Icon className="w-3 h-3" /> : null}
      {children}
    </span>
  );
}
