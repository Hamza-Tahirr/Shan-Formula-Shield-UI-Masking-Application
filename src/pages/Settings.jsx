import { useState } from 'react';
import { RotateCcw, Users, EyeOff, KeySquare, Database } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import Modal from '../components/common/Modal.jsx';
import AccessDenied from '../components/common/AccessDenied.jsx';
import { canManageSettings, ROLE_LABELS } from '../utils/security.js';
import { resetDemo } from '../utils/storage.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

const TABS = [
  { key: 'users', label: 'Users & Roles', icon: Users },
  { key: 'masking', label: 'Masking Rules', icon: EyeOff },
  { key: 'tokens', label: 'Token Policy', icon: KeySquare },
  { key: 'demo', label: 'Demo Data', icon: Database },
];

const RULE_COLS = [
  { key: 'rndVisible', label: 'R&D' },
  { key: 'qaVisible', label: 'QA' },
  { key: 'finVisible', label: 'Finance' },
  { key: 'sapOpsVisible', label: 'SAP Ops' },
  { key: 'auditorVisible', label: 'Auditor' },
];

export default function Settings() {
  const { state, update, role, addAudit, showToast } = useApp();
  const [tab, setTab] = useState('users');
  const [resetOpen, setResetOpen] = useState(false);

  if (!canManageSettings(role)) {
    return <AccessDenied module="Settings" message="User management, masking rules and token policy are Admin-only." />;
  }

  const toggleUser = (u) => {
    update('settings', (prev) => ({
      ...prev,
      users: prev.users.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x)),
    }));
    addAudit({ action: AUDIT_ACTIONS.SETTINGS_CHANGED, module: 'Settings', objectId: u.id, details: `User ${u.name} ${u.active ? 'deactivated' : 'activated'}.` });
    showToast(`User ${u.name} ${u.active ? 'deactivated' : 'activated'}.`);
  };

  const toggleRule = (rule, colKey) => {
    if (colKey === 'sapOpsVisible') {
      showToast('SAP Operations can never be granted real-data visibility — hard policy.', 'error');
      return;
    }
    update('settings', (prev) => ({
      ...prev,
      maskingRules: prev.maskingRules.map((r) => (r.id === rule.id ? { ...r, [colKey]: !r[colKey] } : r)),
    }));
    addAudit({ action: AUDIT_ACTIONS.SETTINGS_CHANGED, module: 'Settings', objectId: rule.id, sensitive: true, details: `Masking rule "${rule.field}" changed: ${colKey} → ${!rule[colKey]}.` });
    showToast(`Masking rule updated for "${rule.field}".`);
  };

  return (
    <div>
      <PageHeader
        title="Settings · Roles · Masking Rules"
        subtitle="Administer users, per-role visibility rules, token policy and demo data. Every change is written to the audit log."
      />

      <div className="mb-4 flex flex-wrap gap-1 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key} type="button" onClick={() => setTab(t.key)}
            className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12.5px] font-semibold transition-colors ${tab === t.key ? 'border-sapblue text-sapblue' : 'border-transparent text-mut hover:text-ink'}`}
          >
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <DataTable
          title="Portal Users"
          rows={state.settings.users.map((u) => ({ ...u, id: u.id }))}
          columns={[
            { key: 'id', label: 'User ID', render: (r) => <span className="font-mono text-[11.5px]">{r.id}</span> },
            { key: 'name', label: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
            { key: 'role', label: 'Role', render: (r) => <Badge tone="blue">{ROLE_LABELS[r.role]}</Badge> },
            { key: 'dept', label: 'Department' },
            { key: 'active', label: 'Status', render: (r) => <StatusChip status={r.active ? 'Active' : 'Blocked'} /> },
            { key: 'action', label: 'Action', render: (r) => <Button variant="ghost" className="!h-6 !px-2 !text-[11px]" onClick={(e) => { e.stopPropagation(); toggleUser(r); }}>{r.active ? 'Deactivate' : 'Activate'}</Button> },
          ]}
        />
      )}

      {tab === 'masking' && (
        <div className="overflow-hidden rounded-md border border-line bg-card shadow-sm">
          <div className="border-b border-line px-4 py-2.5">
            <h3 className="text-[13px] font-semibold text-ink">Field-Level Masking Rules</h3>
            <p className="text-[11px] text-mut">Checked = role receives the real value. Unchecked = value is sanitized before rendering. SAP Operations is hard-locked to masked.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-line bg-page text-left text-[11px] uppercase tracking-wide text-mut">
                  <th className="px-4 py-2">Protected Field</th>
                  {RULE_COLS.map((c) => <th key={c.key} className="px-3 py-2 text-center">{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {state.settings.maskingRules.map((rule) => (
                  <tr key={rule.id} className="border-b border-line/60">
                    <td className="px-4 py-2 font-medium text-ink">{rule.field}</td>
                    {RULE_COLS.map((c) => (
                      <td key={c.key} className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={rule[c.key]}
                          disabled={c.key === 'sapOpsVisible'}
                          onChange={() => toggleRule(rule, c.key)}
                          className="h-3.5 w-3.5 accent-[#0A6ED1] disabled:opacity-40"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-page px-4 py-2 text-[11px] text-mut">
            Demo note: the running app enforces the built-in security matrix in security.js; this table documents and audits intended rule changes.
          </div>
        </div>
      )}

      {tab === 'tokens' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-line bg-card p-4 shadow-sm">
            <h3 className="text-[13px] font-semibold text-ink">Token Generation Policy</h3>
            <dl className="mt-3 space-y-2">
              {Object.entries({
                'FG token prefix': state.settings.tokenPolicy.fgPrefix,
                'RM token prefix': state.settings.tokenPolicy.rmPrefix,
                'Reference prefix': state.settings.tokenPolicy.refPrefix,
                'Vendor prefix': state.settings.tokenPolicy.vendorPrefix,
                'Placeholder price': `${state.settings.tokenPolicy.placeholderPrice.toFixed(2)} ${state.settings.tokenPolicy.placeholderCurrency}`,
              }).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-line/60 pb-2">
                  <dt className="text-[12px] text-mut">{k}</dt>
                  <dd className="font-mono text-[12px] font-semibold text-sapblue-dark">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-md border border-line bg-card p-4 shadow-sm">
            <h3 className="text-[13px] font-semibold text-ink">Planned Backend Hardening (Phase 2)</h3>
            <ul className="mt-3 space-y-2 text-[12px] text-body">
              <li>• Python FastAPI + PostgreSQL with AES-256-GCM encryption on sensitive fields</li>
              <li>• Server-side sessions — HttpOnly, Secure, SameSite cookies</li>
              <li>• Redis-backed background workers for exports and adapter sync</li>
              <li>• Every sensitive access audited server-side, not just in the UI</li>
              <li>• SAP connectivity via backend proxy adapter and released APIs only</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'demo' && (
        <div className="max-w-xl rounded-md border border-line bg-card p-5 shadow-sm">
          <h3 className="text-[13px] font-semibold text-ink">Demo Data</h3>
          <p className="mt-1 text-[12px] text-mut">
            All demo state (materials, documents, approvals, audit trail) persists in this browser's localStorage. Resetting restores the original seed dataset.
          </p>
          <Button variant="negative" icon={RotateCcw} className="mt-4" onClick={() => setResetOpen(true)}>Reset Demo Data…</Button>
        </div>
      )}

      <Modal
        open={resetOpen} onClose={() => setResetOpen(false)} tone="danger"
        title="Reset Demo Data"
        subtitle="All changes made in this demo session will be discarded."
        footer={<>
          <Button onClick={() => setResetOpen(false)}>Cancel</Button>
          <Button variant="negative" icon={RotateCcw} onClick={resetDemo}>Reset & Reload</Button>
        </>}
      >
        <p className="text-[12.5px] text-body">
          The localStorage state is cleared and the application reloads with the original seed data (materials, BOMs, orders, audit history).
        </p>
      </Modal>
    </div>
  );
}
