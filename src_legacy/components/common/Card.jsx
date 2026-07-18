import { motion } from 'framer-motion';

// SAP UI5 Panel + Toolbar
export default function Card({ title, subtitle, icon: Icon, badge, actions, children, className = '', padded = true, delay = 0, headerExtra }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay }}
      className={className}
      style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)' }}
    >
      {(title || actions) && (
        <div
          className="flex items-center gap-3 px-3 py-1.5 flex-wrap"
          style={{ background: 'var(--sap-bg-soft)', borderBottom: '1px solid var(--sap-border)', minHeight: 36 }}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {Icon ? <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} style={{ color: 'var(--sap-shell-accent)' }} /> : null}
            <div className="min-w-0">
              <p className="text-[13px] font-semibold leading-tight truncate m-0" style={{ color: 'var(--sap-text-strong)' }}>{title}</p>
              {subtitle && <p className="text-[11px] leading-tight mt-0.5 m-0" style={{ color: 'var(--sap-text-muted)' }}>{subtitle}</p>}
            </div>
            {badge ? <span className="inline-flex items-center shrink-0">{badge}</span> : null}
            {headerExtra}
          </div>
          {actions ? <div className="flex items-center gap-1.5 shrink-0">{actions}</div> : null}
        </div>
      )}
      <div className={padded ? 'p-3' : ''}>{children}</div>
    </motion.div>
  );
}
