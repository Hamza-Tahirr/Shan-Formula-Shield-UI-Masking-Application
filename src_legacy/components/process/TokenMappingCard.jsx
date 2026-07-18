import { ArrowRight, Lock } from 'lucide-react';
import Badge from '../common/Badge';
import { HIDDEN_PLACEHOLDER, PROTECTED_PLACEHOLDER } from '../../utils/security';

export default function TokenMappingCard({ token, masked }) {
  if (!token) return null;
  const realName = masked ? (token.realIngredient || PROTECTED_PLACEHOLDER) : token.realIngredient;
  const realSupp = masked ? (token.realSupplier || HIDDEN_PLACEHOLDER) : token.realSupplier;
  const realQty  = masked ? (token.realQty || HIDDEN_PLACEHOLDER) : token.realQty;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <code className="text-[11px] font-mono text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">{token.tokenId}</code>
          {token.lockStatus === 'Locked' && <Badge color="amber" icon={Lock}>Locked</Badge>}
        </div>
        <Badge color="slate">{token.version}</Badge>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold">Real (Portal)</p>
          <p className="text-[13px] text-white font-medium mt-0.5">{realName}</p>
          <p className="text-[11px] text-slate-400">{realQty}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{realSupp}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-600" />
        <div>
          <p className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold">Dummy (SAP)</p>
          <p className="text-[13px] text-white font-mono mt-0.5">{token.dummyMaterial}</p>
          <p className="text-[11px] text-slate-400">{token.dummyQty}</p>
          <p className="text-[11px] text-slate-500 mt-0.5 font-mono">{token.dummySupplier}</p>
        </div>
      </div>
    </div>
  );
}
