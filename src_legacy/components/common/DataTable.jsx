// SAP UI5 ResponsiveTable look
// columns: [{ key, header, render, width, align, className, cellClassName }]
//   align: 'left' | 'right' (use 'right' for numerics)
export default function DataTable({ columns, rows, emptyText = 'No records', dense = false, onRowClick, stickyHeader = true, title }) {
  return (
    <div
      className="overflow-auto"
      style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)', maxHeight: stickyHeader ? undefined : 'none' }}
    >
      {title && (
        <div className="px-3 py-1.5 flex items-center" style={{ background: 'var(--sap-bg-soft)', borderBottom: '1px solid var(--sap-border)' }}>
          <span className="text-[12.5px] font-semibold" style={{ color: 'var(--sap-text-strong)' }}>{title}</span>
          <span className="text-[11.5px] ml-1" style={{ color: 'var(--sap-text-muted)' }}>({rows.length})</span>
        </div>
      )}
      <table style={{ fontSize: '12.5px' }}>
        <thead style={stickyHeader ? { position: 'sticky', top: 0, zIndex: 1 } : undefined}>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className={c.className || ''}
                style={{
                  textAlign: c.align || 'left',
                  padding: dense ? '5px 10px' : '7px 10px',
                  ...(c.width ? { width: c.width } : {}),
                }}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: '24px', textAlign: 'center', color: 'var(--sap-text-muted)' }}>
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.id || row.tokenId || row.sapPo || i}
                onClick={() => onRowClick?.(row)}
                style={{ cursor: onRowClick ? 'pointer' : 'default' }}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={`${c.align === 'right' ? 'sap-numeric' : ''} ${c.cellClassName || ''}`}
                    style={{
                      padding: dense ? '4px 10px' : '6px 10px',
                      verticalAlign: 'top',
                      textAlign: c.align || 'left',
                    }}
                  >
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
