
// Fiori-style KPI tile.
const TONES = {
  default: 'text-ink',
  positive: 'text-ok',
  critical: 'text-warn',
  negative: 'text-err',
  info: 'text-sapblue',
};

export default function StatCard({ icon: Icon, label, value, sub, tone = 'default', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col justify-between rounded-md border border-line bg-card p-4 text-left shadow-sm transition-colors ${onClick ? 'cursor-pointer hover:border-sapblue' : 'cursor-default'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-mut">{label}</span>
        {Icon && <Icon size={16} className="shrink-0 text-mut group-hover:text-sapblue" />}
      </div>
      <div className={`mt-2 text-[26px] font-light leading-8 ${TONES[tone]}`}>{value}</div>
      {sub && <div className="mt-1 text-[11px] text-mut">{sub}</div>}
    </button>
  );
}
