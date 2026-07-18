import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

const TONES = {
  success: { icon: CheckCircle2, cls: 'border-l-4 border-ok' },
  warning: { icon: AlertTriangle, cls: 'border-l-4 border-warn' },
  error: { icon: XCircle, cls: 'border-l-4 border-err' },
  info: { icon: Info, cls: 'border-l-4 border-sapblue' },
};

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  const { icon: Icon, cls } = TONES[toast.tone] || TONES.info;
  return (
    <div key={toast.key} className="fs-toast pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2">
      <div className={`flex items-center gap-2 rounded-md bg-shell px-4 py-2.5 text-[12px] font-medium text-white shadow-xl ${cls}`}>
        <Icon size={15} className="shrink-0" />
        <span className="max-w-md">{toast.message}</span>
      </div>
    </div>
  );
}
