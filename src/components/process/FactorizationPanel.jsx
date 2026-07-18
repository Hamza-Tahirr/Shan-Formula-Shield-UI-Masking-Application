import { ArrowRight, Lock } from 'lucide-react';
import { FACTOR_TYPES, FACTOR_TYPE_LABELS, computeSapQty, mappingStatement } from '../../utils/factorizationEngine.js';

const MODE_HELP = {
  FIXED_EA: 'Any real quantity becomes 1 EA in SAP. The conversion mapping stays in the portal.',
  RATIO: 'SAP Qty = Real Qty ÷ Factor Value. SAP sees a neutral EA figure.',
  BATCH_NORM: 'SAP shows a normalized unit count based on the batch factor.',
  MANUAL: 'An authorized user enters the SAP fake quantity directly.',
};

/**
 * Interactive factorization configurator with live preview.
 * value: { realQty, realUom, factorType, factorValue, manualQty, manualUom }
 */
export default function FactorizationPanel({ value, onChange, locked = false }) {
  const result = computeSapQty(value);
  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="rounded-md border border-line bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[13px] font-semibold text-ink">Factorization Mode</h3>
        {locked && (
          <span className="inline-flex items-center gap-1 rounded border border-shell bg-shell px-2 py-0.5 text-[10.5px] font-semibold text-white">
            <Lock size={11} /> Mapping Locked
          </span>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {Object.values(FACTOR_TYPES).map((mode) => (
          <button
            key={mode}
            type="button"
            disabled={locked}
            onClick={() => set({ factorType: mode })}
            className={`rounded border p-2.5 text-left transition-colors ${
              value.factorType === mode
                ? 'border-sapblue bg-info-bg'
                : 'border-line bg-card hover:border-sapblue/60'
            } ${locked ? 'cursor-not-allowed opacity-60' : ''}`}
          >
            <div className="text-[12px] font-semibold text-ink">{FACTOR_TYPE_LABELS[mode]}</div>
            <div className="mt-0.5 text-[10.5px] leading-4 text-mut">{MODE_HELP[mode]}</div>
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-mut">Real Quantity</span>
          <div className="flex">
            <input
              type="number" value={value.realQty} disabled={locked}
              onChange={(e) => set({ realQty: Number(e.target.value) })}
              className="h-8 w-full rounded-l border border-line px-2 text-[12px] outline-none focus:border-sapblue disabled:bg-page"
            />
            <span className="flex h-8 items-center rounded-r border border-l-0 border-line bg-page px-2 text-[11px] font-semibold text-mut">
              {value.realUom}
            </span>
          </div>
        </label>
        {value.factorType === FACTOR_TYPES.RATIO || value.factorType === FACTOR_TYPES.BATCH_NORM ? (
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-mut">
              {value.factorType === FACTOR_TYPES.RATIO ? 'Factor Value' : 'Batch Factor'}
            </span>
            <input
              type="number" value={value.factorValue ?? ''} disabled={locked}
              onChange={(e) => set({ factorValue: Number(e.target.value) })}
              className="h-8 rounded border border-line px-2 text-[12px] outline-none focus:border-sapblue disabled:bg-page"
            />
          </label>
        ) : value.factorType === FACTOR_TYPES.MANUAL ? (
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-mut">SAP Fake Qty (manual)</span>
            <div className="flex">
              <input
                type="number" value={value.manualQty ?? 1} disabled={locked}
                onChange={(e) => set({ manualQty: Number(e.target.value) })}
                className="h-8 w-full rounded-l border border-line px-2 text-[12px] outline-none focus:border-sapblue disabled:bg-page"
              />
              <select
                value={value.manualUom || 'EA'} disabled={locked}
                onChange={(e) => set({ manualUom: e.target.value })}
                className="h-8 rounded-r border border-l-0 border-line bg-page px-1 text-[11px] font-semibold text-mut outline-none"
              >
                <option>EA</option><option>UN</option><option>PC</option>
              </select>
            </div>
          </label>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-mut">Factor Value</span>
            <div className="flex h-8 items-center rounded border border-line bg-page px-2 text-[12px] text-mut">Fixed — always 1 EA</div>
          </div>
        )}
      </div>

      {/* Live preview */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded border border-info-line bg-info-bg px-4 py-3">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wide text-mut">Real Quantity (Portal)</div>
          <div className="text-[16px] font-semibold text-ink">{value.realQty} {value.realUom}</div>
        </div>
        <ArrowRight size={18} className="text-sapblue" />
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wide text-mut">SAP Quantity (Coded)</div>
          <div className="text-[16px] font-semibold text-sapblue-dark">{result.sapFakeQty} {result.sapFakeUom}</div>
        </div>
        <div className="ml-auto rounded border border-line bg-card px-3 py-1.5 text-[11.5px] font-medium text-body">
          Mapping: {mappingStatement({ realQty: value.realQty, realUom: value.realUom, ...result })}
        </div>
      </div>
    </div>
  );
}
