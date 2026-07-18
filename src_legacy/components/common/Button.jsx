// SAP Fiori-style buttons (light theme, square corners, semantic colors)
const VARIANTS = {
  primary:   { bg: '#0a6ed1', fg: '#ffffff', bd: '#0a6ed1', hover: '#085caf' },
  emerald:   { bg: '#107e3e', fg: '#ffffff', bd: '#107e3e', hover: '#0c6630' },
  amber:     { bg: '#df6e0c', fg: '#ffffff', bd: '#df6e0c', hover: '#b85a0a' },
  red:       { bg: '#bb0000', fg: '#ffffff', bd: '#bb0000', hover: '#990000' },
  ghost:     { bg: '#ffffff', fg: '#0a6ed1', bd: '#0a6ed1', hover: '#e8f1fb' },
  outline:   { bg: '#ffffff', fg: 'var(--sap-text-strong)', bd: 'var(--sap-border-strong)', hover: 'var(--sap-bg-soft)' },
  subtle:    { bg: 'transparent', fg: 'var(--sap-text)', bd: 'transparent', hover: 'var(--sap-bg-soft)' },
  // Legacy variants — keep names, swap to SAP-clean
  fmcgRed:   { bg: '#bb0000', fg: '#fff', bd: '#bb0000', hover: '#990000' },
  fmcgGold:  { bg: '#df6e0c', fg: '#fff', bd: '#df6e0c', hover: '#b85a0a' },
  fmcgNavy:  { bg: '#354A5F', fg: '#fff', bd: '#354A5F', hover: '#283848' },
};

const SIZES = {
  sm: 'h-6 px-2 text-[11px]',
  md: 'h-7 px-3 text-[12.5px]',
  lg: 'h-9 px-4 text-[13px]',
};

export default function Button({ children, variant = 'primary', size = 'md', icon: Icon, className = '', disabled, ...rest }) {
  const v = VARIANTS[variant] || VARIANTS.primary;
  const sizeCls = SIZES[size] || SIZES.md;
  const style = {
    background: v.bg,
    color: v.fg,
    border: `1px solid ${v.bd}`,
    borderRadius: '2px',
    fontWeight: 600,
    transition: 'background 0.12s ease, color 0.12s ease, border-color 0.12s ease',
    opacity: disabled ? 0.5 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
  };

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 ${sizeCls} ${className}`}
      style={style}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = v.hover; }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = v.bg; }}
      {...rest}
    >
      {Icon ? <Icon className="w-3.5 h-3.5" /> : null}
      {children}
    </button>
  );
}
