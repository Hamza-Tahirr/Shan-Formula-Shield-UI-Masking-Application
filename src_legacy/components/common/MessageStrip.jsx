import { Info, CheckCircle2, AlertTriangle, AlertOctagon, X } from 'lucide-react';

const TONES = {
  info:    { cls: 'sap-strip-info',    icon: Info },
  success: { cls: 'sap-strip-success', icon: CheckCircle2 },
  warning: { cls: 'sap-strip-warning', icon: AlertTriangle },
  error:   { cls: 'sap-strip-error',   icon: AlertOctagon },
};

export default function MessageStrip({ type = 'info', title, children, onClose, className = '' }) {
  const t = TONES[type] || TONES.info;
  const Icon = t.icon;
  return (
    <div className={`sap-strip ${t.cls} ${className}`}>
      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        {title && <p className="text-[12.5px] font-semibold m-0" style={{ color: 'var(--sap-text-strong)' }}>{title}</p>}
        <div className="text-[12px] leading-snug" style={{ color: 'var(--sap-text)' }}>{children}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="w-5 h-5 inline-flex items-center justify-center"
          style={{ background: 'transparent', color: 'var(--sap-text-muted)' }}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
