import { ShieldCheck, Database, ScrollText, Lock, KeyRound } from 'lucide-react';

const ICONS = { ShieldCheck, Database, ScrollText, Lock, KeyRound };

export default function TrustBadge({ icon, title, desc }) {
  const Icon = ICONS[icon] || ShieldCheck;
  return (
    <div
      className="flex items-start gap-2.5 px-3 py-2 sap-tile"
    >
      <div
        className="w-8 h-8 flex items-center justify-center shrink-0"
        style={{ background: 'var(--sap-info-bg)', color: 'var(--sap-shell-accent)', border: '1px solid var(--sap-info-border)' }}
      >
        <Icon className="w-4 h-4" strokeWidth={2} />
      </div>
      <div>
        <p className="text-[12px] font-semibold leading-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{title}</p>
        <p className="text-[10.5px] mt-0.5 leading-snug m-0" style={{ color: 'var(--sap-text-muted)' }}>{desc}</p>
      </div>
    </div>
  );
}
