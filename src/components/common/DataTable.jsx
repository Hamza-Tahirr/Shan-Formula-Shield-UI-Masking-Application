
/**
 * Smart-table style dense enterprise table.
 * columns: [{ key, label, render?(row), align?, className?, width? }]
 * dark: SAP-console styling (used for consumption panels / process flows).
 */
export default function DataTable({ columns, rows, onRowClick, emptyText = 'No data', dark = false, footer = null, title = null, toolbar = null }) {
  const shellCls = dark
    ? 'rounded-md border border-shell-line bg-shell text-slate-200'
    : 'rounded-md border border-line bg-card shadow-sm';
  const headCls = dark
    ? 'bg-shell-deep text-slate-400 border-b border-shell-line'
    : 'bg-page text-mut border-b border-line';
  const rowCls = dark
    ? 'border-b border-shell-line/60 hover:bg-shell-hover'
    : 'border-b border-line/70 hover:bg-info-bg/60';

  return (
    <div className={`${shellCls} overflow-hidden`}>
      {(title || toolbar) && (
        <div className={`flex items-center justify-between gap-3 px-3 py-2 ${dark ? 'border-b border-shell-line' : 'border-b border-line'}`}>
          {title && (
            <h3 className={`text-[13px] font-semibold ${dark ? 'text-white' : 'text-ink'}`}>
              {title}
              <span className={`ml-2 text-[11px] font-normal ${dark ? 'text-slate-400' : 'text-mut'}`}>({rows.length})</span>
            </h3>
          )}
          {toolbar}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr className={headCls}>
              {columns.map((c) => (
                <th
                  key={c.key}
                  style={c.width ? { width: c.width } : undefined}
                  className={`px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap ${c.align === 'right' ? 'text-right' : ''} ${c.headClassName || ''}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className={`px-3 py-8 text-center ${dark ? 'text-slate-500' : 'text-mut'}`}>
                  {emptyText}
                </td>
              </tr>
            )}
            {rows.map((row, i) => (
              <tr
                key={row.id || row.key || i}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`${rowCls} ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={`px-3 py-1.5 align-middle whitespace-nowrap ${c.align === 'right' ? 'text-right' : ''} ${c.className || ''}`}
                  >
                    {c.render ? c.render(row) : (row[c.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && <div className={`px-3 py-2 text-[11px] ${dark ? 'border-t border-shell-line text-slate-400' : 'border-t border-line text-mut'}`}>{footer}</div>}
    </div>
  );
}
