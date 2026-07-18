import { motion } from 'framer-motion';

export default function Timeline({ items }) {
  return (
    <ol className="relative pl-5 space-y-3">
      <span className="absolute left-1.5 top-1 bottom-1 w-px bg-slate-800" />
      {items.map((it, i) => (
        <motion.li
          key={it.id || i}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, delay: i * 0.04 }}
          className="relative"
        >
          <span className={`absolute -left-[18px] top-1.5 w-2.5 h-2.5 rounded-full border-2 ${it.dotColor || 'border-blue-400 bg-slate-950'}`} />
          <div className="text-[11.5px] text-slate-500 leading-tight">{it.ts || it.time}</div>
          <div className="text-[12.5px] text-slate-100 font-medium leading-snug mt-0.5">{it.title || it.text}</div>
          {it.sub && <div className="text-[11px] text-slate-400 mt-0.5">{it.sub}</div>}
        </motion.li>
      ))}
    </ol>
  );
}
