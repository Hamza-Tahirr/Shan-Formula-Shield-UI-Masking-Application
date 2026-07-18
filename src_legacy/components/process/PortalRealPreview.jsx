import { ShieldCheck } from 'lucide-react';
import SensitivityChip from '../common/SensitivityChip';

export default function PortalRealPreview({ recipe }) {
  if (!recipe) return null;
  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-emerald-300/80 font-semibold mb-1.5">Real Ingredients</p>
        <ul className="space-y-1">
          {recipe.ingredients.map((ing, i) => (
            <li key={i} className="flex items-center justify-between text-[11.5px] px-2.5 py-1.5 rounded bg-slate-950/50 border border-emerald-500/20">
              <div>
                <p className="text-white font-medium">{ing.name}</p>
                <p className="text-slate-400 text-[10.5px]">{ing.purpose} · {ing.supplier}</p>
              </div>
              <div className="text-right">
                <p className="text-emerald-200 font-semibold">{ing.qty} {ing.uom}</p>
                <SensitivityChip level={ing.sensitivity} />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-emerald-300/80 font-semibold mb-1.5">Real SOPs</p>
        <ul className="space-y-0.5 text-[11.5px]">
          {recipe.operations.map((op, i) => (
            <li key={i} className="text-slate-300">{op.op} · {op.step} <span className="text-slate-500">({op.time}, {op.temp})</span></li>
          ))}
        </ul>
      </div>
      <div className="flex items-center gap-1.5 pt-1 text-[10.5px] text-emerald-300/80">
        <ShieldCheck className="w-3 h-3" />
        Real cost {`{$${recipe.realCost}/KG}`} · Source of truth for confidential recipe intelligence.
      </div>
    </div>
  );
}
