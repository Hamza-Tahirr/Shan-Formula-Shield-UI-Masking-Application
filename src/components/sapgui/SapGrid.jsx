/* SAP GUI item-overview grid: visible gridlines, row selector column,
   dense cells, optional inline editing, filler rows for the classic look. */

export default function SapGrid({
  columns, rows, selectedIndex, onSelect, minRows = 6, footer,
  onCellChange, // (rowIndex, key, value) — enables editing for columns with editable:true
}) {
  const fillers = Math.max(0, minRows - rows.length);
  return (
    <div className="overflow-hidden rounded-[2px] border border-[#9DBBD4] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr>
              <th className="w-6 border border-[#C3D2E0] bg-[#DCE7F0] px-1 py-1" />
              {columns.map((c) => (
                <th
                  key={c.key}
                  style={c.width ? { width: c.width } : undefined}
                  className={`border border-[#C3D2E0] bg-[#DCE7F0] px-2 py-1 text-left text-[11.5px] font-semibold text-ink whitespace-nowrap ${c.align === 'right' ? 'text-right' : ''}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const sel = selectedIndex === i;
              return (
                <tr
                  key={row.id ?? i}
                  onClick={onSelect ? () => onSelect(i) : undefined}
                  className={`${onSelect ? 'cursor-pointer' : ''} ${sel ? 'bg-[#FDF3D8]' : i % 2 ? 'bg-[#F7FAFC]' : 'bg-white'} hover:bg-[#EAF2FA]`}
                >
                  <td className={`border border-[#D9E2EC] px-1 text-center ${sel ? 'bg-[#F2C879]' : 'bg-[#EDF2F7]'}`}>
                    <span className="text-[10px] text-mut">▸</span>
                  </td>
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={`border border-[#D9E2EC] px-2 py-[3px] whitespace-nowrap ${c.align === 'right' ? 'text-right' : ''} ${c.mono ? 'font-mono' : ''} ${c.className || ''}`}
                    >
                      {c.editable && onCellChange ? (
                        <input
                          value={row[c.key] ?? ''}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => onCellChange(i, c.key, e.target.value)}
                          className="w-full min-w-14 border border-transparent bg-transparent font-mono text-[12px] outline-none focus:border-sapblue focus:bg-white"
                        />
                      ) : c.render ? c.render(row, i) : (row[c.key] ?? '')}
                    </td>
                  ))}
                </tr>
              );
            })}
            {Array.from({ length: fillers }).map((_, i) => (
              <tr key={`f${i}`} className={(rows.length + i) % 2 ? 'bg-[#F7FAFC]' : 'bg-white'}>
                <td className="border border-[#D9E2EC] bg-[#EDF2F7] px-1">&nbsp;</td>
                {columns.map((c) => (
                  <td key={c.key} className="border border-[#D9E2EC] px-2 py-[3px]">&nbsp;</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && (
        <div className="border-t border-[#C3D2E0] bg-[#EDF2F7] px-2 py-1 text-[11px] text-mut">{footer}</div>
      )}
    </div>
  );
}
