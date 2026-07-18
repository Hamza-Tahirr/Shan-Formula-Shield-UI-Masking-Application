import { useMemo, useState } from 'react';
import { ShieldCheck, Check, X, FlaskConical, ClipboardCheck, Calculator } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ObjectHeader from '../components/common/ObjectHeader.jsx';
import ApprovalChecklist from '../components/process/ApprovalChecklist.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import Button from '../components/common/Button.jsx';
import { canApproveGateLane, canViewRealIngredient } from '../utils/security.js';
import { buildSapSafePayload } from '../utils/exportEngine.js';
import { buildSensitiveTerms, validatePayload } from '../utils/leakageValidator.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

const LANES = [
  { key: 'rnd', label: 'R&D Approval', icon: FlaskConical, desc: 'Recipe version & formula integrity' },
  { key: 'qa', label: 'QA Approval', icon: ClipboardCheck, desc: 'Quality release & process validation' },
  { key: 'finance', label: 'Finance / Costing Approval', icon: Calculator, desc: 'Cost estimate & commercial release' },
];

export default function RestrictedOrderGate() {
  const { state, update, role, addAudit, materialsById, currentUser, showToast } = useApp();
  const pendingFirst = [...state.processOrders].sort((a, b) =>
    (a.gateStatus === 'Approved for Release') - (b.gateStatus === 'Approved for Release'));
  const [selectedId, setSelectedId] = useState(pendingFirst[0]?.id);

  const order = state.processOrders.find((o) => o.id === selectedId) || pendingFirst[0];
  const fg = order ? materialsById[order.fgMaterialId] : null;
  const bom = order ? state.boms.find((b) => b.id === order.bomId) : null;
  const recipe = order ? state.recipes.find((r) => r.id === order.recipeId) : null;
  const costEstimate = order ? state.costEstimates.find((c) => c.materialId === order.fgMaterialId) : null;
  const ingOk = canViewRealIngredient(role);

  const leakage = useMemo(() => {
    const payload = buildSapSafePayload(state);
    return validatePayload(payload, buildSensitiveTerms(state));
  }, [state]);

  if (!order) return null;

  const approved = order.gateStatus === 'Approved for Release';
  const allLanes = LANES.every((l) => order.gate[l.key]?.approved);

  const checklist = [
    { label: 'Recipe version approved', ok: recipe ? recipe.status === 'Approved' : false, detail: recipe ? `${recipe.recipeNumber} · ${recipe.version} · ${recipe.status}` : 'No master recipe linked' },
    { label: 'BOM locked', ok: bom ? bom.status === 'Locked' : false, detail: bom ? `${bom.bomNumber} · ${bom.status}` : 'No BOM linked' },
    { label: 'Factorization locked', ok: bom ? bom.items.every((i) => i.mappingStatus === 'Locked') : false, detail: bom ? `${bom.items.filter((i) => i.mappingStatus === 'Locked').length}/${bom.items.length} component mappings locked` : '—' },
    { label: 'QA release approved', ok: order.gate.qa.approved ? true : null, detail: order.gate.qa.approved ? `By ${order.gate.qa.by}` : 'Awaiting QA lane approval' },
    { label: 'Costing approved', ok: costEstimate ? costEstimate.status === 'Approved' : false, detail: costEstimate ? `${costEstimate.ceNumber} · ${costEstimate.status}` : 'No cost estimate' },
    { label: 'Leakage validation passed', ok: leakage.ok, detail: `${leakage.scanned} payload fields scanned · ${leakage.violations.length} findings` },
    { label: 'SAP safe payload generated', ok: leakage.ok ? true : false, detail: leakage.ok ? 'Coded payload ready for handoff' : 'Blocked until leakage findings are resolved' },
  ];
  const checksPassed = checklist.every((c) => c.ok === true);

  const approveLane = (laneKey) => {
    update('processOrders', (prev) => prev.map((o) => (o.id !== order.id ? o : {
      ...o,
      gate: { ...o.gate, [laneKey]: { approved: true, by: currentUser.name, at: new Date().toISOString() } },
      gateStatus: 'Pending Approvals',
    })));
    addAudit({
      action: AUDIT_ACTIONS.GATE_APPROVED, module: 'Restricted Order Gate', objectId: order.orderNumber,
      details: `${LANES.find((l) => l.key === laneKey).label} granted by ${currentUser.name}.`,
    });
    showToast(`${LANES.find((l) => l.key === laneKey).label} recorded for ${order.orderNumber}.`);
  };

  const markApprovedForRelease = () => {
    update('processOrders', (prev) => prev.map((o) => (o.id !== order.id ? o : {
      ...o, gateStatus: 'Approved for Release', sapStatus: 'Ready for Release', status: 'Released',
    })));
    addAudit({
      action: AUDIT_ACTIONS.GATE_APPROVED, module: 'Restricted Order Gate', objectId: order.orderNumber,
      details: `All checks passed and all three lanes approved — ${order.orderNumber} marked Approved for Release; SAP mock status set to Ready for Release.`,
    });
    showToast(`${order.orderNumber} approved for release — SAP status: Ready for Release.`);
  };

  const rejectGate = () => {
    update('processOrders', (prev) => prev.map((o) => (o.id !== order.id ? o : {
      ...o,
      gate: { rnd: { approved: false, by: null, at: null }, qa: { approved: false, by: null, at: null }, finance: { approved: false, by: null, at: null } },
      gateStatus: 'Rejected', sapStatus: 'Blocked',
    })));
    addAudit({ action: AUDIT_ACTIONS.GATE_REJECTED, module: 'Restricted Order Gate', objectId: order.orderNumber, result: 'Warning', details: `Release gate rejected by ${currentUser.name}; all lane approvals reset.` });
    showToast(`Release gate rejected for ${order.orderNumber}.`, 'warning');
  };

  return (
    <div>
      <PageHeader
        title="Restricted Order Gate"
        subtitle="No process order reaches SAP execution without three-way approval — R&D, QA and Finance — plus a passing leakage validation. The gate is the last line of defense before release."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {pendingFirst.map((o) => (
          <button
            key={o.id} type="button" onClick={() => setSelectedId(o.id)}
            className={`rounded-md border px-3 py-2 text-left transition-colors ${o.id === order.id ? 'border-sapblue bg-info-bg' : 'border-line bg-card hover:border-sapblue/60'}`}
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-[12px] font-semibold text-sapblue">{o.orderNumber}</span>
              <StatusChip status={o.gateStatus} />
            </div>
            <div className="mt-0.5 text-[11px] text-mut">{ingOk ? materialsById[o.fgMaterialId]?.realName : materialsById[o.fgMaterialId]?.sapCode}</div>
          </button>
        ))}
      </div>

      <ObjectHeader
        eyebrow="Release Gate"
        title={`${order.orderNumber} — ${ingOk ? fg?.realName : fg?.sapDescription}`}
        statuses={[order.gateStatus, `SAP: ${order.sapStatus}`]}
        subtitle="All checklist items and all three approval lanes must be green before the order is marked Approved for Release."
        attributes={[
          { label: 'R&D Lane', value: order.gate.rnd.approved ? `✓ ${order.gate.rnd.by}` : 'Open' },
          { label: 'QA Lane', value: order.gate.qa.approved ? `✓ ${order.gate.qa.by}` : 'Open' },
          { label: 'Finance Lane', value: order.gate.finance.approved ? `✓ ${order.gate.finance.by}` : 'Open' },
          { label: 'Checklist', value: `${checklist.filter((c) => c.ok === true).length}/${checklist.length} passed` },
          { label: 'Leakage Findings', value: leakage.violations.length },
          { label: 'SAP Mock Status', value: order.sapStatus },
        ]}
        actions={!approved && order.gateStatus !== 'Rejected' && (
          <Button variant="negative" icon={X} onClick={rejectGate}>Reject Gate</Button>
        )}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <ApprovalChecklist title="Release Checklist" items={checklist} />

        <div className="space-y-3">
          {LANES.map((lane) => {
            const g = order.gate[lane.key];
            const mayApprove = canApproveGateLane(role, lane.key) && !g.approved && !approved && order.gateStatus !== 'Rejected';
            return (
              <div key={lane.key} className={`flex items-center justify-between gap-3 rounded-md border p-4 shadow-sm ${g.approved ? 'border-ok-line bg-ok-bg' : 'border-line bg-card'}`}>
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-full ${g.approved ? 'bg-ok text-white' : 'bg-page text-mut'}`}>
                    <lane.icon size={16} />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-ink">{lane.label}</div>
                    <div className="text-[11px] text-mut">
                      {g.approved ? `Approved by ${g.by} · ${new Date(g.at).toLocaleString()}` : lane.desc}
                    </div>
                  </div>
                </div>
                {g.approved ? (
                  <StatusChip status="Approved" />
                ) : mayApprove ? (
                  <Button variant="positive" icon={Check} onClick={() => approveLane(lane.key)}>Approve</Button>
                ) : (
                  <span className="text-[11px] text-mut">{approved ? '—' : `Requires ${lane.label.split(' ')[0]} role`}</span>
                )}
              </div>
            );
          })}

          <div className={`rounded-md border p-4 shadow-sm ${approved ? 'border-ok-line bg-ok-bg' : 'border-line bg-card'}`}>
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className={approved ? 'text-ok' : 'text-mut'} />
              <div>
                <div className="text-[13px] font-semibold text-ink">
                  {approved ? 'Approved for Release' : allLanes && !checksPassed ? 'Lanes approved — checklist incomplete' : 'Release blocked'}
                </div>
                <div className="text-[11px] text-mut">
                  {approved
                    ? 'SAP mock status set to Ready for Release. Confirmation and goods movements are now permitted.'
                    : allLanes && checksPassed
                      ? 'All checks passed and all lanes approved — the order can now be marked for release.'
                      : 'The order stays blocked in the portal until every lane and every checklist item is green.'}
                </div>
              </div>
              <div className="ml-auto">
                {!approved && allLanes && checksPassed ? (
                  <Button variant="positive" icon={ShieldCheck} onClick={markApprovedForRelease}>Approve for Release</Button>
                ) : (
                  <StatusChip status={approved ? 'Ready for Release' : 'Blocked'} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
