import StatusChip from './StatusChip.jsx';

/**
 * SAP object-page header: title + identifier, status chips, attribute grid,
 * action buttons on the right.
 */
export default function ObjectHeader({ eyebrow, title, subtitle, statuses = [], attributes = [], actions }) {
  return (
    <div className="mb-4 rounded-md border border-line bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <div className="text-[11px] font-semibold uppercase tracking-wide text-mut">{eyebrow}</div>}
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <h2 className="text-[19px] font-semibold text-ink">{title}</h2>
            {statuses.map((s, i) => <StatusChip key={i} status={s} />)}
          </div>
          {subtitle && <p className="mt-1 text-[12px] text-mut">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {attributes.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-line pt-3 sm:grid-cols-3 lg:grid-cols-6">
          {attributes.map((a) => (
            <div key={a.label} className="min-w-0">
              <div className="text-[11px] text-mut">{a.label}</div>
              <div className="truncate text-[12px] font-medium text-ink" title={typeof a.value === 'string' ? a.value : undefined}>
                {a.value ?? '—'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
