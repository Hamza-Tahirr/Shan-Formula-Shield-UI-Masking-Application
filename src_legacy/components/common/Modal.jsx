import { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-2xl', footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(53, 74, 95, 0.5)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className={`w-full ${maxWidth} max-h-[90vh] flex flex-col`}
            style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)', boxShadow: '0 8px 24px rgba(0,0,0,0.16)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: '1px solid var(--sap-border)', background: 'var(--sap-bg-soft)' }}>
              <h3 className="text-[14px] font-semibold m-0" style={{ color: 'var(--sap-text-strong)' }}>{title}</h3>
              <button
                onClick={onClose}
                className="w-6 h-6 inline-flex items-center justify-center transition-colors"
                style={{ background: 'transparent', color: 'var(--sap-text-muted)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#e0e3e6')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto" style={{ background: 'var(--sap-card)' }}>{children}</div>
            {footer ? (
              <div className="px-4 py-2.5 flex items-center justify-end gap-2" style={{ borderTop: '1px solid var(--sap-border)', background: 'var(--sap-bg-soft)' }}>
                {footer}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
