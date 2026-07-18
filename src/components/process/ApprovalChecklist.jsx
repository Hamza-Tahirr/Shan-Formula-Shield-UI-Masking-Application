import { CheckCircle2, XCircle, CircleDashed } from 'lucide-react';

/**
 * Gate readiness checklist.
 * items: [{ label, ok: true|false|null, detail? }]  (null = pending)
 */
export default function ApprovalChecklist({ title = 'Release Checklist', items }) {
  const passed = items.filter((i) => i.ok === true).length;
  return (
    <div className="overflow-hidden rounded-md border border-line bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <h3 className="text-[13px] font-semibold text-ink">{title}</h3>
        <span className={`text-[11.5px] font-semibold ${passed === items.length ? 'text-ok' : 'text-warn'}`}>
          {passed} / {items.length} checks passed
        </span>
      </div>
      <ul>
        {items.map((item) => (
          <li key={item.label} className="flex items-start gap-2.5 border-b border-line/60 px-4 py-2.5 last:border-b-0">
            {item.ok === true ? (
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-ok" />
            ) : item.ok === false ? (
              <XCircle size={16} className="mt-0.5 shrink-0 text-err" />
            ) : (
              <CircleDashed size={16} className="mt-0.5 shrink-0 text-mut" />
            )}
            <div className="min-w-0">
              <div className={`text-[12.5px] font-medium ${item.ok === false ? 'text-err' : 'text-ink'}`}>{item.label}</div>
              {item.detail && <div className="text-[11px] text-mut">{item.detail}</div>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
