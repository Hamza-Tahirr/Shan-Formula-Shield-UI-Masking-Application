import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, children, footer, wide = false, tone = 'default' }) {
  if (!open) return null;
  const headTone = tone === 'danger'
    ? 'border-b-2 border-err bg-err-bg'
    : tone === 'warning'
      ? 'border-b-2 border-warn bg-warn-bg'
      : 'border-b border-line bg-card';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-shell-deep/50 p-4" onMouseDown={onClose}>
      <div
        className={`fs-modal flex max-h-[88vh] w-full flex-col overflow-hidden rounded-md border border-line bg-card shadow-2xl ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className={`flex items-start justify-between gap-4 px-5 py-3 ${headTone}`}>
          <div>
            <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[12px] text-mut">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-mut hover:bg-page hover:text-ink" aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-line bg-page px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
