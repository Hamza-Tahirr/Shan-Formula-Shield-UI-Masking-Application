export default function ProgressBar({ value = 0, max = 100, color = 'blue', label }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colorClass = {
    blue: 'bg-gradient-to-r from-blue-500 to-blue-400',
    emerald: 'bg-gradient-to-r from-emerald-500 to-emerald-400',
    amber: 'bg-gradient-to-r from-amber-500 to-amber-400',
    red: 'bg-gradient-to-r from-red-500 to-red-400',
    purple: 'bg-gradient-to-r from-purple-500 to-purple-400',
  }[color] || 'bg-blue-500';
  return (
    <div>
      {label && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-slate-400">{label}</span>
          <span className="text-[11px] font-semibold text-slate-200">{value}/{max}</span>
        </div>
      )}
      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div className={`h-full ${colorClass} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
