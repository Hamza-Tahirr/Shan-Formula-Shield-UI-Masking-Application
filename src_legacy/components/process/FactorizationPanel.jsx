import { useMemo, useState } from 'react';
import { Calculator, Lock, Unlock, KeyRound, AlertCircle, Eye, EyeOff, Sparkles } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import DataTable from '../common/DataTable';
import { canViewFactorizationMapping, canSeeDummyOnly, canAssignFactorization } from '../../utils/security';
import {
  FACTOR_TYPES, FACTOR_TYPE_OPTIONS, buildFactorizationMap, calculateSapFakeQuantity,
} from '../../utils/factorizationEngine';

export default function FactorizationPanel({ recipe, role, mappings, onMappingsChange, onAddToast, locked, onLockToggle }) {
  const canSee = canViewFactorizationMapping(role);
  const canEdit = canAssignFactorization(role) && !locked;
  const dummyOnly = canSeeDummyOnly(role);
  const [globalType, setGlobalType] = useState(FACTOR_TYPES.FIXED_ONE_EA);

  const computed = useMemo(() => mappings || buildFactorizationMap(recipe, globalType), [mappings, recipe, globalType]);

  const applyGlobalFactor = (type) => {
    if (!canEdit) return onAddToast?.({ type: 'warning', title: 'Locked / Not authorized', message: 'Cannot modify factorization mapping in this state.' });
    setGlobalType(type);
    onMappingsChange?.(buildFactorizationMap(recipe, type));
    onAddToast?.({ type: 'success', title: 'Factorization applied', message: `${FACTOR_TYPE_OPTIONS.find((o) => o.code === type)?.label} applied to ${recipe.ingredients.length} components.` });
  };

  const updateRow = (idx, key, value) => {
    if (!canEdit) return;
    const next = computed.map((m, i) => {
      if (i !== idx) return m;
      const updated = { ...m, [key]: value };
      if (key === 'factorType' || key === 'factorValue') {
        updated.sapFakeQty = calculateSapFakeQuantity(updated.realQty, updated.factorType, updated.factorValue);
        updated.mappingText = `${updated.sapFakeQty} ${updated.sapFakeUom} = ${updated.realQty} ${updated.realUom} real`;
      }
      return updated;
    });
    onMappingsChange?.(next);
  };

  return (
    <Card
      title="Step 4 — Quantity Factorization"
      subtitle="Real quantity → SAP fake quantity transformation. Mapping is portal-only — SAP never sees the conversion ratio."
      icon={Calculator}
      actions={
        <div className="flex items-center gap-2">
          <Badge color={locked ? 'amber' : 'emerald'} icon={locked ? Lock : Unlock}>{locked ? 'Mapping locked' : 'Mapping open'}</Badge>
          <Button variant={locked ? 'amber' : 'ghost'} size="sm" icon={locked ? Unlock : Lock} onClick={onLockToggle} disabled={!canAssignFactorization(role)}>
            {locked ? 'Unlock' : 'Lock'}
          </Button>
        </div>
      }
    >
      {/* Global factor mode picker */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
        {FACTOR_TYPE_OPTIONS.map((opt) => {
          const active = globalType === opt.code;
          return (
            <button
              key={opt.code}
              onClick={() => applyGlobalFactor(opt.code)}
              disabled={!canEdit}
              className={`text-left px-3 py-2 rounded-lg border transition-all ${
                active ? 'bg-blue-600/20 border-blue-500/50 text-blue-100' : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800/50'
              } ${!canEdit ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <p className="text-[12px] font-semibold text-white">{opt.label}</p>
                <Sparkles className={`w-3.5 h-3.5 ${active ? 'text-blue-300' : 'text-slate-500'}`} />
              </div>
              <p className="text-[10.5px] text-slate-400 leading-snug">{opt.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Formula preview banner */}
      <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-[11.5px] text-emerald-200 flex items-center gap-2">
        <KeyRound className="w-3.5 h-3.5" />
        <span><strong>Active mapping:</strong> {FACTOR_TYPE_OPTIONS.find((o) => o.code === globalType)?.label} · all SAP quantities will be exposed as fake EA units. Portal stores the reverse-resolve table.</span>
      </div>

      {dummyOnly && (
        <div className="px-3 py-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[12px] text-amber-200 flex items-start gap-2">
          <EyeOff className="w-4 h-4 mt-0.5 shrink-0" />
          <span>Factorization mapping is restricted from SAP Operations View. You only see the final SAP fake quantities (all 1 EA), never the conversion ratio.</span>
        </div>
      )}

      {!dummyOnly && (
        <DataTable
          dense
          columns={canSee ? [
            { key: 'realComponent', header: 'Real Component', render: (r) => <span className="text-white font-medium">{r.realComponent}</span> },
            { key: 'realQty', header: 'Real Qty', render: (r) => <span className="text-emerald-200">{r.realQty} {r.realUom}</span> },
            { key: 'factorType', header: 'Factor Type', render: (r, idx) => (
                <select value={r.factorType} disabled={!canEdit} onChange={(e) => updateRow(computed.indexOf(r), 'factorType', e.target.value)} className="px-2 py-0.5 rounded text-[11px] bg-slate-900/60 border border-slate-800 text-slate-200 disabled:opacity-60">
                  {FACTOR_TYPE_OPTIONS.map((o) => <option key={o.code} value={o.code}>{o.label.split(' ')[0]}</option>)}
                </select>
              ) },
            { key: 'factorValue', header: 'Factor Val', render: (r) => (
                <input type="number" value={r.factorValue} disabled={!canEdit || r.factorType === FACTOR_TYPES.FIXED_ONE_EA} onChange={(e) => updateRow(computed.indexOf(r), 'factorValue', Number(e.target.value))} className="w-16 px-2 py-0.5 rounded text-[11px] bg-slate-900/60 border border-slate-800 text-slate-200 disabled:opacity-60" />
              ) },
            { key: 'sapFakeQty', header: 'SAP Fake Qty', render: (r) => <span className="text-amber-300 font-mono">{r.sapFakeQty}</span> },
            { key: 'sapFakeUom', header: 'UoM', render: (r) => <Badge color="emerald">{r.sapFakeUom}</Badge> },
            { key: 'dummyComponent', header: 'Dummy Code', render: (r) => <code className="text-[11px] text-emerald-300">{r.dummyComponent}</code> },
            { key: 'mappingText', header: 'Mapping (PORTAL ONLY)', render: (r) => <span className="text-[10.5px] text-blue-300 font-mono">{r.mappingText}</span> },
          ] : [
            { key: 'dummyComponent', header: 'Dummy Code', render: (r) => <code className="text-[11px] text-emerald-300">{r.dummyComponent}</code> },
            { key: 'sapFakeQty', header: 'SAP Fake Qty', render: (r) => <span className="text-amber-300 font-mono">{r.sapFakeQty}</span> },
            { key: 'sapFakeUom', header: 'UoM', render: (r) => <Badge color="emerald">{r.sapFakeUom}</Badge> },
            { key: 'mappingText', header: 'Mapping', render: () => <span className="text-amber-300 italic">Restricted</span> },
          ]}
          rows={computed}
        />
      )}

      {canSee && !dummyOnly && (
        <div className="mt-3 px-3 py-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-[11px] text-blue-200 flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>The <strong>Mapping</strong> column is the only artifact that can reverse-resolve dummy SAP quantities back to real ingredient identity. It stays portal-side and is excluded from any SAP-side export.</span>
        </div>
      )}
    </Card>
  );
}
