import { motion } from 'framer-motion';
import {
  ChefHat, Flame, Soup, Beaker, UtensilsCrossed, IceCream, Droplets, Pizza,
  Wheat, Cookie, Cake, Salad, ShieldAlert,
} from 'lucide-react';

const ICONS = {
  ChefHat, Flame, Soup, Beaker, UtensilsCrossed, IceCream, Droplets, Pizza,
  Wheat, Cookie, Cake, Salad,
};

const RISK_TONE = {
  Critical:   { bg: 'var(--sap-error-bg)',   fg: 'var(--sap-error)',   bd: 'var(--sap-error-border)' },
  Restricted: { bg: 'var(--sap-warning-bg)', fg: 'var(--sap-warning)', bd: 'var(--sap-warning-border)' },
  Normal:     { bg: 'var(--sap-success-bg)', fg: 'var(--sap-success)', bd: 'var(--sap-success-border)' },
};

export default function CategoryCard({ category, onClick, active }) {
  const Icon = ICONS[category.icon] || ChefHat;
  const risk = RISK_TONE[category.risk] || RISK_TONE.Restricted;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -1 }}
      className="sap-tile text-left relative w-full p-3"
      style={{
        outline: active ? '2px solid var(--sap-shell-accent)' : 'none',
        outlineOffset: '-2px',
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div
          className="w-9 h-9 flex items-center justify-center"
          style={{ background: 'var(--sap-info-bg)', color: 'var(--sap-shell-accent)', border: '1px solid var(--sap-info-border)' }}
        >
          <Icon className="w-4.5 h-4.5" strokeWidth={2} />
        </div>
        <span
          className="px-1.5 py-0.5 text-[9.5px] font-bold inline-flex items-center gap-1"
          style={{ background: risk.bg, color: risk.fg, border: `1px solid ${risk.bd}` }}
        >
          {category.risk === 'Critical' && <ShieldAlert className="w-2.5 h-2.5" />}
          {category.risk}
        </span>
      </div>
      <p className="text-[12.5px] font-semibold tracking-tight leading-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{category.label}</p>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-[10.5px]">
        <div className="px-1.5 py-1" style={{ background: 'var(--sap-bg-soft)', border: '1px solid var(--sap-divider)' }}>
          <p className="uppercase tracking-wider text-[9px] font-bold m-0" style={{ color: 'var(--sap-text-muted)' }}>Protected</p>
          <p className="font-bold text-[12.5px] leading-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{category.protected}</p>
        </div>
        <div className="px-1.5 py-1" style={{ background: 'var(--sap-bg-soft)', border: '1px solid var(--sap-divider)' }}>
          <p className="uppercase tracking-wider text-[9px] font-bold m-0" style={{ color: 'var(--sap-text-muted)' }}>SAP Dummy</p>
          <p className="font-bold text-[12.5px] leading-tight m-0" style={{ color: 'var(--sap-shell-accent)' }}>{category.published}</p>
        </div>
      </div>
    </motion.button>
  );
}
