import { motion } from 'framer-motion';
import { ChevronRight, Home } from 'lucide-react';

// SAP Object Page Header
// Props:
//   icon, title, subtitle
//   badge       — semantic chip rendered next to title
//   breadcrumb  — [{ label, onClick? }, ...] — first item gets a Home icon
//   kpis        — [{ label, value, tone }] — inline summary tiles right of title
//   actions     — buttons / nodes rendered top-right
export default function PageHeader({ icon: Icon, title, subtitle, badge, breadcrumb, kpis, actions }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="mb-3"
      style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)' }}
    >
      {breadcrumb && breadcrumb.length > 0 && (
        <div
          className="flex items-center gap-1 px-4 py-1 text-[11.5px]"
          style={{ borderBottom: '1px solid var(--sap-divider)', color: 'var(--sap-text-muted)' }}
        >
          {breadcrumb.map((c, i) => (
            <span key={i} className="inline-flex items-center gap-1">
              {i === 0 && <Home className="w-3 h-3" />}
              <button
                onClick={c.onClick}
                className={`hover:underline ${c.onClick ? 'cursor-pointer' : 'cursor-default'}`}
                style={{ background: 'transparent', border: 0, padding: 0, color: i === breadcrumb.length - 1 ? 'var(--sap-text-strong)' : 'var(--sap-link)' }}
              >
                {c.label}
              </button>
              {i < breadcrumb.length - 1 && <ChevronRight className="w-3 h-3" />}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3 px-4 py-2.5 flex-wrap">
        {Icon ? (
          <div
            className="w-9 h-9 flex items-center justify-center shrink-0"
            style={{ background: 'var(--sap-info-bg)', border: '1px solid var(--sap-info-border)', color: 'var(--sap-shell-accent)' }}
          >
            <Icon className="w-4.5 h-4.5" strokeWidth={1.8} />
          </div>
        ) : null}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap leading-tight">
            <h1 className="text-[18px] font-semibold tracking-tight leading-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{title}</h1>
            {badge ? <span className="inline-flex items-center">{badge}</span> : null}
          </div>
          {subtitle && <p className="text-[12px] mt-0.5 leading-snug m-0" style={{ color: 'var(--sap-text-muted)' }}>{subtitle}</p>}
        </div>
        {kpis && kpis.length > 0 && (
          <div className="flex items-stretch gap-0 ml-2" style={{ borderLeft: '1px solid var(--sap-divider)' }}>
            {kpis.map((k, i) => (
              <div key={i} className="px-3 py-0.5 min-w-[88px]" style={{ borderRight: i < kpis.length - 1 ? '1px solid var(--sap-divider)' : 'none' }}>
                <p className="text-[10px] uppercase tracking-wider font-semibold m-0" style={{ color: 'var(--sap-text-muted)' }}>{k.label}</p>
                <p
                  className="text-[16px] font-semibold leading-tight m-0 sap-numeric"
                  style={{ color: TONE[k.tone] || 'var(--sap-text-strong)', textAlign: 'left' }}
                >
                  {k.value}
                </p>
              </div>
            ))}
          </div>
        )}
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </motion.div>
  );
}

const TONE = {
  success: 'var(--sap-success)',
  info:    'var(--sap-info)',
  warning: 'var(--sap-warning)',
  error:   'var(--sap-error)',
};
