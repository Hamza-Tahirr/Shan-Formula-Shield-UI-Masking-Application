import { CheckCircle2, Circle, ShieldAlert, AlertTriangle, Signature, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';

const APPROVERS = [
  { role: 'R&D Authorized User', userHint: 'Fatima Noor' },
  { role: 'QA Authorized User',  userHint: 'Ayesha Khan' },
  { role: 'Finance Authorized User', userHint: 'Bilal Ahmed' },
];

export default function ApprovalChecklist({ checks, approvals = [], onSignAs, validation, currentRole, onAddToast, onRunLeakScan }) {
  const completeApprovals = APPROVERS.every((a) => approvals.find((x) => x.role === a.role));
  const allChecks = Object.values(checks || {}).every(Boolean);

  return (
    <Card title="Step 5 — Validate & Approve" subtitle="Pre-publish checklist + leakage scan + triple sign-off (R&D / QA / Finance)" icon={ShieldCheck}>
      <div className="grid lg:grid-cols-2 gap-3">
        {/* Validation checklist */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-[12.5px] font-bold text-white">Pre-publish validation</p>
            <Badge color={allChecks && validation?.safe ? 'emerald' : 'amber'}>
              {allChecks && validation?.safe ? 'All checks pass' : 'Action required'}
            </Badge>
          </div>
          <ul className="space-y-1.5">
            {[
              ['material',      'Material created (Step 1)'],
              ['bom',           'BOM completed (Step 2)'],
              ['routing',       'Routing / Master Recipe completed (Step 3)'],
              ['factorization', 'Factorization assigned (Step 4)'],
              ['token',         'Token registry generated'],
              ['leakage',       'Leakage scan passed — no real data in SAP payload'],
              ['audit',         'Audit log entries written'],
            ].map(([key, label]) => {
              const ok = checks?.[key];
              return (
                <li key={key} className="flex items-center gap-2 text-[12px]">
                  {ok ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4 text-slate-500" />}
                  <span className={ok ? 'text-slate-100' : 'text-slate-400'}>{label}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 pt-3 border-t border-slate-800">
            {validation?.safe ? (
              <div className="flex items-start gap-2 text-[11.5px] text-emerald-300">
                <ShieldCheck className="w-4 h-4 mt-0.5" />
                <div>
                  <p className="font-semibold">Leakage scan clean</p>
                  <p className="text-emerald-300/70 text-[10.5px]">Payload scanned at {validation?.checkedAt} — no real names, suppliers, qty, or SOP text leaked.</p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-[11.5px] text-red-300">
                <ShieldAlert className="w-4 h-4 mt-0.5" />
                <div>
                  <p className="font-semibold">{validation?.violations?.length || 0} leakage violation(s)</p>
                  <ul className="mt-1 space-y-0.5">
                    {(validation?.violations || []).slice(0, 3).map((v, i) => (
                      <li key={i} className="text-red-300/80 text-[10.5px]">• {v.message}</li>
                    ))}
                  </ul>
                  <Button variant="red" size="sm" onClick={onRunLeakScan} className="mt-2">Re-run leakage scan</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Triple sign-off */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-[12.5px] font-bold text-white">Triple sign-off gate</p>
            <Badge color={completeApprovals ? 'emerald' : 'amber'}>
              {approvals.length}/3 signed
            </Badge>
          </div>
          <div className="space-y-1.5">
            {APPROVERS.map((a) => {
              const approval = approvals.find((x) => x.role === a.role);
              const ok = !!approval;
              const isMyRole = currentRole === a.role;
              return (
                <motion.div
                  key={a.role}
                  layout
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border ${ok ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-800 bg-slate-950/40'}`}
                >
                  {ok ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4 text-slate-500" />}
                  <div className="flex-1">
                    <p className="text-[12px] font-medium text-white">{a.role}</p>
                    {approval ? (
                      <p className="text-[10.5px] text-emerald-300/80">Signed by {approval.user} · {approval.at}</p>
                    ) : (
                      <p className="text-[10.5px] text-slate-500">Pending</p>
                    )}
                  </div>
                  {!ok && isMyRole && (
                    <Button variant="emerald" size="sm" icon={Signature} onClick={() => onSignAs(a.role)}>Sign</Button>
                  )}
                  {ok && <span className="text-[10px] font-bold text-emerald-300">SIGNED</span>}
                </motion.div>
              );
            })}
          </div>
          {!completeApprovals && (
            <div className="mt-3 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/20 text-[11px] text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5" />
              <span>Switch to each approver role (top bar) and click <strong>Sign</strong>. Publish unlocks only after all 3 sign-offs + leakage scan pass.</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
