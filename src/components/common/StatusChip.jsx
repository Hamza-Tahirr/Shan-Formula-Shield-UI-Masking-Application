
// SAP-style semantic status chip. Data-driven: pass any status string and it
// resolves the semantic family (positive / negative / critical / info / neutral).
const FAMILY = {
  positive: 'bg-ok-bg text-ok border-ok-line',
  negative: 'bg-err-bg text-err border-err-line',
  critical: 'bg-warn-bg text-warn border-warn-line',
  info: 'bg-info-bg text-sapblue-dark border-info-line',
  neutral: 'bg-page text-mut border-line',
  locked: 'bg-shell text-white border-shell',
};

const STATUS_MAP = {
  approved: 'positive', released: 'positive', passed: 'positive', posted: 'positive',
  accepted: 'positive', settled: 'positive', 'signed off': 'positive', published: 'positive',
  active: 'positive', unrestricted: 'positive', complete: 'positive', success: 'positive',
  matched: 'positive', confirmed: 'positive', 'within tolerance': 'positive',
  'approved for release': 'positive', 'ready for release': 'positive', 'gr posted': 'positive',
  generated: 'positive', sent: 'positive', yes: 'positive',

  rejected: 'negative', blocked: 'negative', failed: 'negative', denied: 'negative',
  error: 'negative', overdue: 'negative', 'high secret': 'negative',

  pending: 'critical', 'in review': 'critical', 'pending approval': 'critical',
  'pending approvals': 'critical', 'quality inspection': 'critical', warning: 'critical',
  queued: 'critical', 'in process': 'critical', 'not sent': 'critical', open: 'critical',
  confidential: 'critical', unlocked: 'critical', planned: 'critical', 'not due': 'critical',

  submitted: 'info', exported: 'info', info: 'info', created: 'info', 'in progress': 'info',
  converted: 'info', mapped: 'info', outbound: 'info', inbound: 'info',

  locked: 'locked', teco: 'locked',
};

export default function StatusChip({ status, className = '' }) {
  if (status == null || status === '') return <span className="text-mut">—</span>;
  const family = STATUS_MAP[String(status).toLowerCase()] || 'neutral';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-[2px] text-[11px] font-semibold leading-4 whitespace-nowrap ${FAMILY[family]} ${className}`}
    >
      {status}
    </span>
  );
}
