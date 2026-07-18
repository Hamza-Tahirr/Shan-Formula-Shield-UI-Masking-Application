import { Database } from 'lucide-react';

export default function SapDummyPreview({ recipe }) {
  if (!recipe) return null;
  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-blue-300/80 font-semibold mb-1.5">Dummy Materials</p>
        <ul className="space-y-1">
          {recipe.ingredients.map((ing, i) => (
            <li key={i} className="flex items-center justify-between text-[11.5px] font-mono px-2.5 py-1.5 rounded bg-slate-950/50 border border-blue-500/20">
              <span className="text-white">{ing.dummyMaterial}</span>
              <span className="text-slate-400">1 EA</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-blue-300/80 font-semibold mb-1.5">Dummy BOM Header</p>
        <div className="px-2.5 py-1.5 rounded bg-slate-950/50 border border-blue-500/20 text-[11.5px] font-mono">
          <p className="text-white">MATNR: {recipe.code}</p>
          <p className="text-slate-400">WERKS: PL01 · STLAN: 1 · VERSION: {recipe.version}</p>
        </div>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-blue-300/80 font-semibold mb-1.5">Generic Operations</p>
        <ul className="space-y-0.5 text-[11.5px] font-mono">
          {recipe.operations.map((op, i) => (
            <li key={i} className="text-slate-300">{op.op} · Operation {op.op}</li>
          ))}
        </ul>
      </div>
      <div className="flex items-center gap-1.5 pt-1 text-[10.5px] text-blue-300/80">
        <Database className="w-3 h-3" />
        Placeholder cost {`{$${recipe.placeholderCost}/EA}`} · No real ingredient identity exposed.
      </div>
    </div>
  );
}
