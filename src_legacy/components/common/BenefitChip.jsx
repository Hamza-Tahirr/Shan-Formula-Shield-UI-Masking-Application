import {
  ShieldCheck, Lock, EyeOff, TrendingUp, Activity, CheckCircle2, Sparkles,
} from 'lucide-react';

const ICONS = { ShieldCheck, Lock, EyeOff, TrendingUp, Activity, CheckCircle2, Sparkles };

// Subtle SAP feature chip — used in launchpad hero
export default function BenefitChip({ icon = 'ShieldCheck', children }) {
  const Icon = ICONS[icon] || ShieldCheck;
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium"
      style={{ background: 'var(--sap-bg-soft)', color: 'var(--sap-text-strong)', border: '1px solid var(--sap-border)' }}
    >
      <Icon className="w-3 h-3" style={{ color: 'var(--sap-shell-accent)' }} />
      {children}
    </span>
  );
}
