import { useEffect, useRef } from 'react';
import { ShieldOff } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { AUDIT_ACTIONS } from '../../utils/audit.js';

/**
 * Full-page access refusal. Data for the page is never fetched/rendered for
 * unauthorized roles — this is a data-level control, not a visual overlay.
 * The denial itself is audit-logged once per visit.
 */
export default function AccessDenied({ module, message }) {
  const { addAudit, currentUser } = useApp();
  const logged = useRef(false);

  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    addAudit({
      action: AUDIT_ACTIONS.ACCESS_DENIED, module, result: 'Denied',
      details: `${currentUser.roleLabel} attempted to open ${module}.`,
    });
  }, [addAudit, module, currentUser.roleLabel]);

  return (
    <div className="flex min-h-[420px] items-center justify-center">
      <div className="max-w-md rounded-md border border-err-line bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-err-bg">
          <ShieldOff size={22} className="text-err" />
        </div>
        <h2 className="mt-4 text-[16px] font-semibold text-ink">Access Restricted</h2>
        <p className="mt-2 text-[12px] leading-5 text-mut">
          {message || `Your current role (${currentUser.roleLabel}) is not authorized to access ${module}. This attempt has been recorded in the audit log.`}
        </p>
        <div className="mt-4 rounded border border-warn-line bg-warn-bg px-3 py-2 text-[11px] text-amberacc">
          Authorization is enforced at the data layer — restricted records are never delivered to this session.
        </div>
      </div>
    </div>
  );
}
