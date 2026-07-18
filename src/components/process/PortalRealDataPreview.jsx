import { LockKeyhole } from 'lucide-react';

/**
 * "Portal Original View" card — real confidential values.
 * entries: [{ label, value, mono? }]
 * If restricted=true the card explains that this session cannot see real data.
 */
export default function PortalRealDataPreview({ title = 'Portal Original View', entries = [], restricted = false, footer }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-line bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-line bg-shell px-4 py-2.5">
        <span className="text-[12px] font-semibold text-white">{title}</span>
        <span className="inline-flex items-center gap-1 rounded border border-amberacc/60 bg-amberacc/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
          <LockKeyhole size={10} /> CONFIDENTIAL
        </span>
      </div>
      <div className="flex-1 p-4">
        {restricted ? (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center gap-2 rounded border border-dashed border-line bg-page p-4 text-center">
            <LockKeyhole size={20} className="text-mut" />
            <div className="text-[12px] font-semibold text-ink">Real values withheld for this role</div>
            <div className="max-w-xs text-[11px] text-mut">
              Original master data is only delivered to authorized portal sessions. This view has been sanitized at the data layer.
            </div>
          </div>
        ) : (
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
            {entries.map((e) => (
              <div key={e.label} className="min-w-0">
                <dt className="text-[10.5px] text-mut">{e.label}</dt>
                <dd className={`truncate text-[12.5px] font-medium text-ink ${e.mono ? 'font-mono' : ''}`} title={typeof e.value === 'string' ? e.value : undefined}>
                  {e.value ?? '—'}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {footer && <div className="border-t border-line bg-page px-4 py-2 text-[11px] text-mut">{footer}</div>}
    </div>
  );
}
