
// Small neutral badge for counts, codes and tags (non-semantic).
const TONES = {
  neutral: 'bg-page text-body border-line',
  navy: 'bg-shell text-white border-shell',
  blue: 'bg-info-bg text-sapblue-dark border-info-line',
  amber: 'bg-warn-bg text-amberacc border-warn-line',
  code: 'bg-page text-ink border-line font-mono',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span className={`inline-flex items-center rounded border px-1.5 py-[1px] text-[11px] font-medium leading-4 whitespace-nowrap ${TONES[tone] || TONES.neutral} ${className}`}>
      {children}
    </span>
  );
}
