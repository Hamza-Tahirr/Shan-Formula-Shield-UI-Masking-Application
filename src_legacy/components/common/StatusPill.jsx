import { statusColor } from '../../utils/formatters';

// SAP UI5 ObjectStatus — coloured bullet dot + text
const COLOR_TO_VARIANT = {
  emerald: 'success',
  blue:    'info',
  amber:   'warning',
  red:     'error',
  slate:   'neutral',
  purple:  'neutral',
  gold:    'warning',
};

export default function StatusPill({ status, className = '' }) {
  const c = statusColor(status);
  const variant = COLOR_TO_VARIANT[c] || 'neutral';
  return <span className={`sap-os sap-os-${variant} ${className}`}>{status}</span>;
}
