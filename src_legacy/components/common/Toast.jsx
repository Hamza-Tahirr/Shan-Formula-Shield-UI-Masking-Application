import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

// SAP MessageToast / Strip styled
const TONES = {
  success: { icon: CheckCircle2, fg: '#107e3e', bg: '#ebf5eb', bd: '#107e3e' },
  error:   { icon: AlertCircle,  fg: '#bb0000', bg: '#ffe5e5', bd: '#bb0000' },
  info:    { icon: Info,         fg: '#0a6ed1', bg: '#e8f1fb', bd: '#0a6ed1' },
  warning: { icon: AlertCircle,  fg: '#df6e0c', bg: '#fff4e6', bd: '#df6e0c' },
};

export default function Toast({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => {
          const tone = TONES[t.type] || TONES.info;
          const Icon = tone.icon;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.18 }}
              className="flex items-start gap-2 p-2.5 pr-1.5"
              style={{
                background: tone.bg, color: tone.fg, borderLeft: `4px solid ${tone.bd}`,
                border: `1px solid ${tone.bd}`, borderLeftWidth: '4px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.10)',
              }}
            >
              <Icon className="w-4 h-4 mt-0.5 shrink-0" style={{ color: tone.fg }} />
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-semibold leading-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>{t.title}</p>
                {t.message && <p className="text-[11.5px] mt-0.5 leading-snug m-0" style={{ color: 'var(--sap-text)' }}>{t.message}</p>}
              </div>
              <button
                onClick={() => onDismiss(t.id)}
                className="w-5 h-5 inline-flex items-center justify-center transition-colors"
                style={{ background: 'transparent', color: 'var(--sap-text-muted)' }}
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
