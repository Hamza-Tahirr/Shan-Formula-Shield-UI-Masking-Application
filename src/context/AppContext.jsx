import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { seedState } from '../data/mockData.js';
import { loadState, saveState } from '../utils/storage.js';
import { makeAuditEntry, AUDIT_ACTIONS } from '../utils/audit.js';
import { ROLE_LABELS, ROLE_USERS } from '../utils/security.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadState(seedState));
  const [role, setRoleState] = useState(() => sessionStorage.getItem('fs_role') || 'ADMIN');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => { saveState(state); }, [state]);

  const currentUser = useMemo(() => ({
    ...ROLE_USERS[role],
    role,
    roleLabel: ROLE_LABELS[role],
  }), [role]);

  /** Update one collection: update('boms', prev => next) or update('boms', next). */
  const update = useCallback((collection, valueOrFn) => {
    setState((prev) => ({
      ...prev,
      [collection]: typeof valueOrFn === 'function' ? valueOrFn(prev[collection]) : valueOrFn,
    }));
  }, []);

  /** Append an audit entry (newest first). User/role auto-filled from session. */
  const addAudit = useCallback((entry) => {
    setState((prev) => {
      const user = ROLE_USERS[entry.role || role] || ROLE_USERS.ADMIN;
      const full = makeAuditEntry({ user: user.name, role: entry.role || role, ...entry });
      return { ...prev, auditLogs: [full, ...prev.auditLogs] };
    });
  }, [role]);

  const showToast = useCallback((message, tone = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, tone, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const setRole = useCallback((next) => {
    if (next === role) return;
    sessionStorage.setItem('fs_role', next);
    const user = ROLE_USERS[next];
    setState((s) => ({
      ...s,
      auditLogs: [
        makeAuditEntry({
          user: user.name, role: next, action: AUDIT_ACTIONS.ROLE_SWITCHED,
          module: 'Shell', objectId: user.id,
          details: `Session context switched to ${ROLE_LABELS[next]} (demo role switcher).`,
        }),
        ...s.auditLogs,
      ],
    }));
    setRoleState(next);
  }, [role]);

  // Convenience lookups used across pages.
  const materialsById = useMemo(
    () => Object.fromEntries(state.materials.map((m) => [m.id, m])), [state.materials]);
  const suppliersById = useMemo(
    () => Object.fromEntries(state.suppliers.map((s) => [s.id, s])), [state.suppliers]);

  const value = useMemo(() => ({
    state, update, role, setRole, currentUser, addAudit, toast, showToast,
    materialsById, suppliersById,
  }), [state, update, role, setRole, currentUser, addAudit, toast, showToast, materialsById, suppliersById]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
