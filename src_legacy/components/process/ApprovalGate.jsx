import { CheckCircle2, Circle, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ApprovalGate({ required = [], approvals = [], currentRole, onApprove, disabled }) {
  const approvedRoles = approvals.map((a) => a.role);
  const alreadyApproved = approvedRoles.includes(currentRole);
  const canApprove = required.includes(currentRole) && !alreadyApproved;
  const complete = approvedRoles.length >= required.length;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className={`w-4 h-4 ${complete ? 'text-emerald-400' : 'text-amber-400'}`} />
          <p className="text-[12.5px] font-semibold text-white">Triple Sign-off Gate</p>
        </div>
        <span className={`text-[11px] font-semibold ${complete ? 'text-emerald-300' : 'text-slate-300'}`}>
          {approvedRoles.length}/{required.length} approved
        </span>
      </div>
      <div className="space-y-1.5">
        {required.map((role) => {
          const ok = approvedRoles.includes(role);
          const approval = approvals.find((a) => a.role === role);
          return (
            <motion.div key={role} layout className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-950/40 border border-slate-800/70">
              {ok ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4 text-slate-500" />}
              <div className="flex-1">
                <p className="text-[12px] font-medium text-white">{role}</p>
                {approval && <p className="text-[10.5px] text-slate-400">{approval.user} · {approval.at}</p>}
              </div>
              {ok ? <span className="text-[10px] font-bold text-emerald-300">SIGNED</span> : <span className="text-[10px] text-slate-500">Pending</span>}
            </motion.div>
          );
        })}
      </div>
      {canApprove && (
        <button
          onClick={onApprove}
          disabled={disabled}
          className="mt-3 w-full py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-[12px] font-semibold shadow shadow-emerald-500/20 disabled:opacity-40"
        >
          Sign as {currentRole}
        </button>
      )}
      {!canApprove && !complete && (
        <p className="mt-3 text-[10.5px] text-slate-500 text-center">Switch role to sign as a required approver.</p>
      )}
      {complete && (
        <p className="mt-3 text-[11px] text-emerald-300 text-center font-semibold">All approvals captured — SAP gate cleared.</p>
      )}
    </div>
  );
}
