import { Eye, ShieldCheck, ArrowRight } from 'lucide-react';
import Badge from '../common/Badge';

export default function SplitFlowView({ leftTitle = 'Portal Real Master Data', rightTitle = 'SAP Dummy Operational Data', leftSubtitle, rightSubtitle, left, right }) {
  return (
    <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
      <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-emerald-500/20">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <div>
              <p className="text-[12.5px] font-semibold text-white">{leftTitle}</p>
              {leftSubtitle && <p className="text-[10.5px] text-emerald-300/80">{leftSubtitle}</p>}
            </div>
          </div>
          <Badge color="emerald">Real portal view</Badge>
        </div>
        <div className="p-3.5">{left}</div>
      </div>

      <div className="hidden lg:flex flex-col items-center justify-center px-2">
        <div className="px-2 py-1 rounded bg-slate-800/60 border border-slate-700 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Tokenize</div>
        <ArrowRight className="w-5 h-5 text-slate-500 my-2" />
        <div className="px-2 py-1 rounded bg-slate-800/60 border border-slate-700 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Publish</div>
      </div>

      <div className="rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-500/5 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-blue-500/20">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-300" />
            <div>
              <p className="text-[12.5px] font-semibold text-white">{rightTitle}</p>
              {rightSubtitle && <p className="text-[10.5px] text-blue-300/80">{rightSubtitle}</p>}
            </div>
          </div>
          <Badge color="blue">Dummy SAP view</Badge>
        </div>
        <div className="p-3.5">{right}</div>
      </div>
    </div>
  );
}
