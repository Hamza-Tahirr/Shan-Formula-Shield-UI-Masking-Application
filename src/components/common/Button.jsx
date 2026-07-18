
// SAP-style buttons: emphasized (primary blue), default (ghost), and semantic.
const VARIANTS = {
  primary: 'bg-sapblue text-white border-sapblue hover:bg-sapblue-dark hover:border-sapblue-dark',
  default: 'bg-card text-sapblue border-line hover:border-sapblue',
  ghost: 'bg-transparent text-sapblue border-transparent hover:bg-info-bg',
  positive: 'bg-ok text-white border-ok hover:opacity-90',
  negative: 'bg-err text-white border-err hover:opacity-90',
  warning: 'bg-card text-warn border-warn-line hover:border-warn',
};

export default function Button({ children, variant = 'default', icon: Icon, disabled, className = '', ...rest }) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex h-8 items-center gap-1.5 rounded border px-3 text-[12px] font-semibold transition-colors ${VARIANTS[variant]} ${disabled ? 'cursor-not-allowed opacity-45' : ''} ${className}`}
      {...rest}
    >
      {Icon && <Icon size={13} />}
      {children}
    </button>
  );
}
