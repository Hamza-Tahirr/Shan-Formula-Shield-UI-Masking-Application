import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

// SAP UI5 NumericContent / GenericTile
const ICON_TONE = {
  blue:    { fg: '#0a6ed1', bg: 'var(--sap-info-bg)',    bd: 'var(--sap-info-border)' },
  emerald: { fg: '#107e3e', bg: 'var(--sap-success-bg)', bd: 'var(--sap-success-border)' },
  amber:   { fg: '#df6e0c', bg: 'var(--sap-warning-bg)', bd: 'var(--sap-warning-border)' },
  red:     { fg: '#bb0000', bg: 'var(--sap-error-bg)',   bd: 'var(--sap-error-border)' },
  purple:  { fg: '#6f42c1', bg: '#f1ebf7',               bd: '#d5c4ea' },
  slate:   { fg: '#6a6d70', bg: 'var(--sap-bg-soft)',    bd: 'var(--sap-border)' },
  gold:    { fg: '#9a4a06', bg: 'var(--sap-warning-bg)', bd: 'var(--sap-warning-border)' },
};

export default function StatCard({ label, value, sub, icon: Icon, tone = 'blue', trend, delay = 0 }) {
  const t = ICON_TONE[tone] || ICON_TONE.blue;
  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  const trendColor = trend > 0 ? '#107e3e' : trend < 0 ? '#bb0000' : '#6a6d70';

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay }}
      className="sap-tile p-3"
      style={{ minHeight: 88 }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide font-semibold m-0 truncate" style={{ color: 'var(--sap-text-muted)' }}>{label}</p>
          <div className="flex items-baseline gap-2 mt-1 flex-wrap">
            <p className="text-[22px] font-semibold tracking-tight leading-none m-0 sap-numeric" style={{ color: 'var(--sap-text-strong)', textAlign: 'left' }}>{value}</p>
            {trend != null && (
              <span className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold" style={{ color: trendColor }}>
                <TrendIcon className="w-3 h-3" />
                {Math.abs(trend)}%
              </span>
            )}
          </div>
        </div>
        {Icon ? (
          <div className="w-7 h-7 flex items-center justify-center shrink-0" style={{ background: t.bg, color: t.fg, border: `1px solid ${t.bd}` }}>
            <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
          </div>
        ) : null}
      </div>
      {sub && <p className="text-[11px] mt-1.5 leading-snug m-0" style={{ color: 'var(--sap-text-muted)' }}>{sub}</p>}
    </motion.div>
  );
}
