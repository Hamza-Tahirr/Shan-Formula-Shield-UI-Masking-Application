import { useMemo, useState } from 'react';
import { KeyRound, Lock, Unlock, RefreshCw, Download, Sparkles, Shield } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import StatusPill from '../components/common/StatusPill';
import Button from '../components/common/Button';
import DataTable from '../components/common/DataTable';
import SensitivityChip from '../components/common/SensitivityChip';
import Modal from '../components/common/Modal';
import Timeline from '../components/common/Timeline';
import { sanitizeTokenForRole } from '../utils/masking';
import { canViewTokenRealMapping, canSeeDummyOnly, isAuditor } from '../utils/security';
import { addAuditLog } from '../utils/audit';
import { rotateToken } from '../utils/tokenEngine';

export default function TokenRegistry({ currentUser, tokens, onUpdateTokens, onAddToast }) {
  const role = currentUser.role;
  const [selected, setSelected] = useState(null);
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const visible = useMemo(() => tokens.map((t) => sanitizeTokenForRole(t, role)), [tokens, role]);

  const lockAll = () => {
    onUpdateTokens(tokens.map((t) => ({ ...t, lockStatus: 'Locked' })));
    log({ module: 'Token Registry', action: 'Tokens locked', objectId: 'all', sensitive: true, details: `${tokens.length} tokens locked` });
    onAddToast({ type: 'success', title: 'Mapping locked', message: 'All token mappings are now locked.' });
  };

  const unlock = () => {
    if (role !== 'Admin') return onAddToast({ type: 'warning', title: 'Admin only', message: 'Unlocking mappings requires Admin approval.' });
    onUpdateTokens(tokens.map((t) => ({ ...t, lockStatus: 'Open' })));
    log({ module: 'Token Registry', action: 'Tokens unlocked', objectId: 'all', sensitive: true, details: 'Admin override - tokens unlocked' });
    onAddToast({ type: 'info', title: 'Mappings unlocked', message: 'Admin override applied.' });
  };

  const rotate = (token) => {
    const updated = tokens.map((t) => (t.tokenId === token.tokenId ? rotateToken(t) : t));
    onUpdateTokens(updated);
    log({ module: 'Token Registry', action: 'Token rotated', objectId: token.tokenId, sensitive: true, details: `Token ${token.tokenId} rotated` });
    onAddToast({ type: 'success', title: 'Token rotated', message: token.tokenId });
  };

  const exportRestricted = () => {
    if (!canViewTokenRealMapping(role)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Export of mapping requires authorized role.' });
    const blob = new Blob([JSON.stringify(tokens, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'token-registry-restricted.json'; a.click();
    URL.revokeObjectURL(url);
    log({ module: 'Token Registry', action: 'Mapping exported', objectId: 'all', sensitive: true, details: 'Restricted mapping export' });
    onAddToast({ type: 'success', title: 'Export complete', message: 'Restricted mapping export downloaded.' });
  };

  const columns = [
    { key: 'tokenId', header: 'Token ID', render: (r) => <code className="text-[11px] text-amber-300 font-mono">{r.tokenId}</code> },
    { key: 'realIngredient', header: canSeeDummyOnly(role) ? 'Real (hidden)' : isAuditor(role) ? 'Real (audit)' : 'Real Ingredient', render: (r) => <span className={!canViewTokenRealMapping(role) ? 'text-amber-300 italic' : 'text-white font-medium'}>{r.realIngredient}</span> },
    { key: 'dummyMaterial', header: 'Dummy Material', render: (r) => <code className="text-[11px] text-blue-300">{r.dummyMaterial}</code> },
    { key: 'dummyDescription', header: 'Dummy Description', render: (r) => <span className="text-slate-300">{r.dummyDescription}</span> },
    { key: 'realSupplier', header: 'Real Supplier', render: (r) => <span className={!canViewTokenRealMapping(role) ? 'text-amber-300 italic' : 'text-slate-200'}>{r.realSupplier}</span> },
    { key: 'dummySupplier', header: 'Dummy Supplier', render: (r) => <code className="text-[11px] text-blue-300">{r.dummySupplier}</code> },
    { key: 'realQty', header: 'Real Qty', render: (r) => <span className={!canViewTokenRealMapping(role) ? 'text-amber-300 italic' : ''}>{r.realQty}</span> },
    { key: 'dummyQty', header: 'SAP Qty' },
    { key: 'sensitivity', header: 'Sensitivity', render: (r) => <SensitivityChip level={r.sensitivity} /> },
    { key: 'lockStatus', header: 'Lock', render: (r) => <Badge color={r.lockStatus === 'Locked' ? 'amber' : 'emerald'} icon={r.lockStatus === 'Locked' ? Lock : Unlock}>{r.lockStatus}</Badge> },
    { key: 'version', header: 'Version', render: (r) => <StatusPill status={r.version} /> },
    { key: 'actions', header: '', render: (r) => (
      <div className="flex items-center gap-1.5">
        <button onClick={() => setSelected(r)} className="text-[11px] text-blue-300 hover:text-blue-200 font-semibold">History</button>
        <button onClick={() => rotate(r)} className="text-[11px] text-amber-300 hover:text-amber-200 font-semibold">Rotate</button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        icon={KeyRound}
        title="Token Registry"
        subtitle="The heart of Formula Shield — every dummy SAP material maps back to a real ingredient under strict access control"
        badge={<Badge color={canViewTokenRealMapping(role) ? 'emerald' : 'amber'} icon={Shield}>{canViewTokenRealMapping(role) ? 'Mapping unmasked' : 'Mapping masked'}</Badge>}
        actions={
          <div className="flex gap-2">
            <Button icon={Sparkles} variant="emerald" onClick={() => onAddToast({ type: 'info', title: 'Use Publish to SAP', message: 'Tokens are generated when you publish a recipe.' })}>Generate Tokens</Button>
            <Button icon={Lock} variant="amber" onClick={lockAll}>Lock Mapping</Button>
            <Button icon={Unlock} variant="ghost" onClick={unlock}>Unlock</Button>
            <Button icon={Download} variant="ghost" onClick={exportRestricted}>Export</Button>
          </div>
        }
      />

      <Card title={`${visible.length} tokens`} subtitle="Real ↔ dummy mapping; export restricted to authorized roles">
        <DataTable columns={columns} rows={visible} dense />
      </Card>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Audit timeline · ${selected.tokenId}` : ''}>
        {selected && (
          <Timeline items={[
            { ts: selected.createdAt, title: 'Token created', sub: `by ${selected.createdBy}` },
            { ts: selected.createdAt, title: 'Token published to SAP', sub: `Recipe ${selected.recipeCode} ${selected.version}` },
            { ts: selected.createdAt, title: 'Lock status: ' + selected.lockStatus, sub: 'Recorded in audit log' },
            { ts: '2026-05-09 09:40', title: 'Token viewed', sub: 'Waqas Zubair (Admin)' },
            { ts: '2026-05-09 09:42', title: 'Token viewed', sub: 'Fatima Noor (R&D)' },
          ]} />
        )}
      </Modal>
    </div>
  );
}
