import { useState } from 'react';
import { Settings as SettingsIcon, Save, Trash2, RotateCcw, AlertTriangle, Lock } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { canManageSettings } from '../utils/security';
import { addAuditLog, clearAuditLogs } from '../utils/audit';

export default function Settings({ currentUser, settings, onUpdateSettings, onResetDemoData, onAddToast }) {
  const role = currentUser.role;
  const [draft, setDraft] = useState(settings);
  const canEdit = canManageSettings(role);

  const setField = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const save = () => {
    onUpdateSettings(draft);
    addAuditLog({ user: currentUser.name, role, module: 'Settings', action: 'Settings changed', objectId: '-', sensitive: false, details: 'Settings updated' });
    onAddToast({ type: 'success', title: 'Settings saved', message: 'Configuration updated.' });
  };

  const resetData = () => {
    onResetDemoData();
    onAddToast({ type: 'success', title: 'Demo data reset', message: 'All mock master data restored.' });
  };
  const clearAudit = () => {
    clearAuditLogs();
    onAddToast({ type: 'success', title: 'Audit logs cleared', message: 'Audit seed restored.' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={SettingsIcon}
        title="Settings"
        subtitle="Demo configuration · controls masking policy, approval rules, and audit retention"
        badge={canEdit ? <Badge color="emerald">Admin</Badge> : <Badge color="amber" icon={Lock}>Read-only</Badge>}
      />

      <Card title="Organization & policy">
        <div className="grid sm:grid-cols-2 gap-4">
          <Toggle label="App Mode" value={draft.appMode} onChange={(v) => setField('appMode', v)} options={['mock', 'live']} disabled={!canEdit} />
          <Input label="Organization Name" value={draft.orgName} onChange={(v) => setField('orgName', v)} disabled={!canEdit} />
          <Input label="Restricted User Group" value={draft.restrictedUserGroup} onChange={(v) => setField('restrictedUserGroup', v)} disabled={!canEdit} />
          <NumberInput label="Approval Count Required" value={draft.approvalCountRequired} min={1} max={5} onChange={(v) => setField('approvalCountRequired', v)} disabled={!canEdit} />
          <Input label="Reveal Policy" value={draft.revealPolicy} onChange={(v) => setField('revealPolicy', v)} disabled={!canEdit} />
          <Input label="Token Prefix" value={draft.tokenPrefix} onChange={(v) => setField('tokenPrefix', v)} disabled={!canEdit} />
          <Input label="Dummy Supplier Prefix" value={draft.dummySupplierPrefix} onChange={(v) => setField('dummySupplierPrefix', v)} disabled={!canEdit} />
          <Input label="SAP Environment Label" value={draft.sapEnvLabel} onChange={(v) => setField('sapEnvLabel', v)} disabled={!canEdit} />
          <NumberInput label="Audit Retention (days)" value={draft.auditRetentionDays} min={30} max={4000} onChange={(v) => setField('auditRetentionDays', v)} disabled={!canEdit} />
          <Input label="Default Cost Placeholder Rule" value={draft.defaultCostPlaceholder} onChange={(v) => setField('defaultCostPlaceholder', v)} disabled={!canEdit} />
          <Switch label="Enable Document Watermark" value={draft.enableDocumentWatermark} onChange={(v) => setField('enableDocumentWatermark', v)} disabled={!canEdit} />
          <Switch label="Enable MFA Reminder" value={draft.enableMfaReminder} onChange={(v) => setField('enableMfaReminder', v)} disabled={!canEdit} />
        </div>

        <div className="flex justify-end mt-4">
          <Button icon={Save} onClick={save} disabled={!canEdit}>Save Settings</Button>
        </div>

        {draft.appMode === 'live' && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[12px] text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Live SAP mode requires backend <code>.env.local</code> credentials, Communication Arrangements, released APIs, and security review. Frontend never holds SAP credentials.</span>
          </div>
        )}
      </Card>

      <Card title="Demo data controls" subtitle="Reset local state without touching server config">
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" icon={RotateCcw} onClick={resetData}>Reset Demo Data</Button>
          <Button variant="red" icon={Trash2} onClick={clearAudit}>Clear Audit Logs</Button>
        </div>
      </Card>

      <Card title="Credentials policy">
        <p className="text-[12px] text-slate-300 leading-relaxed">
          Formula Shield never asks for SAP credentials in the UI and never stores them in source code. SAP credentials are read by the backend proxy at startup from <code className="text-amber-300">.env.local</code> environment variables (SAP_BASE_URL, SAP_USERNAME, SAP_PASSWORD, SAP_CLIENT, SAP_AUTH_TYPE). The frontend talks only to the backend proxy and never sees those secrets.
        </p>
      </Card>
    </div>
  );
}

function Input({ label, value, onChange, disabled }) {
  return (
    <div>
      <p className="text-[11px] text-slate-400 mb-1 font-semibold uppercase tracking-wider">{label}</p>
      <input value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[12.5px] text-slate-100 disabled:opacity-60 outline-none focus:border-blue-500/60" />
    </div>
  );
}
function NumberInput(props) { return <Input {...props} onChange={(v) => props.onChange(Number(v))} />; }
function Switch({ label, value, onChange, disabled }) {
  return (
    <label className={`flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <span className="text-[12.5px] text-slate-200">{label}</span>
      <button onClick={() => !disabled && onChange(!value)} className={`relative w-9 h-5 rounded-full transition-colors ${value ? 'bg-emerald-500' : 'bg-slate-700'}`}>
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${value ? 'translate-x-4' : ''}`} />
      </button>
    </label>
  );
}
function Toggle({ label, value, onChange, options, disabled }) {
  return (
    <div>
      <p className="text-[11px] text-slate-400 mb-1 font-semibold uppercase tracking-wider">{label}</p>
      <div className="inline-flex rounded-lg bg-slate-900/60 border border-slate-800 p-0.5">
        {options.map((o) => (
          <button key={o} onClick={() => !disabled && onChange(o)} className={`px-3 py-1 rounded-md text-[12px] font-semibold ${value === o ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>{o.toUpperCase()}</button>
        ))}
      </div>
    </div>
  );
}
