import { Cpu } from 'lucide-react';

/**
 * "SAP Coded View" card — tokenized/dummy values only, safe for all roles.
 * entries: [{ label, value, mono? }]
 */
export default function SapDummyPayloadPreview({ title = 'SAP Coded View', entries = [], footer }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-info-line bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-info-line bg-sapblue px-4 py-2.5">
        <span className="text-[12px] font-semibold text-white">{title}</span>
        <span className="inline-flex items-center gap-1 rounded border border-white/40 bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-white">
          <Cpu size={10} /> SAP-SAFE
        </span>
      </div>
      <div className="flex-1 p-4">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
          {entries.map((e) => (
            <div key={e.label} className="min-w-0">
              <dt className="text-[10.5px] text-mut">{e.label}</dt>
              <dd className={`truncate text-[12.5px] font-medium text-sapblue-dark ${e.mono ? 'font-mono' : ''}`} title={typeof e.value === 'string' ? e.value : undefined}>
                {e.value ?? '—'}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {footer && <div className="border-t border-info-line bg-info-bg px-4 py-2 text-[11px] text-sapblue-dark">{footer}</div>}
    </div>
  );
}
