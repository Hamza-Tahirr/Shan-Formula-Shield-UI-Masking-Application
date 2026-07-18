import { motion } from 'framer-motion';

export default function FlowCard({ title, subtitle, badge, icon: Icon, tone = 'blue', children, className = '' }) {
  const tones = {
    blue:    'from-blue-500/10 to-cyan-500/5 border-blue-500/20',
    emerald: 'from-emerald-500/10 to-teal-500/5 border-emerald-500/20',
    amber:   'from-amber-500/10 to-orange-500/5 border-amber-500/20',
    purple:  'from-purple-500/10 to-pink-500/5 border-purple-500/20',
    slate:   'from-slate-700/10 to-slate-800/10 border-slate-700/30',
  };
  const iconColor = {
    blue: 'text-blue-300', emerald: 'text-emerald-300', amber: 'text-amber-300', purple: 'text-purple-300', slate: 'text-slate-300',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`relative rounded-xl border bg-gradient-to-br ${tones[tone] || tones.blue} backdrop-blur-sm ${className}`}
    >
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5 border-b border-slate-800/40">
        <div className="flex items-center gap-2">
          {Icon ? <Icon className={`w-4 h-4 ${iconColor[tone] || iconColor.blue}`} /> : null}
          <div>
            <p className="text-[13px] font-semibold text-white leading-tight">{title}</p>
            {subtitle && <p className="text-[10.5px] text-slate-400">{subtitle}</p>}
          </div>
        </div>
        {badge}
      </div>
      <div className="p-4">{children}</div>
    </motion.div>
  );
}
