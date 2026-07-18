import { ListChecks, ArrowRight, ShieldCheck, Database } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import SensitivityChip from '../common/SensitivityChip';
import DataTable from '../common/DataTable';
import { canViewSOP } from '../../utils/security';

const GENERIC_SAP = [
  'Validate coded material at staging',
  'Execute generic blending operation',
  'Execute controlled mixing operation',
  'Record process confirmation',
  'Perform QA sampling checkpoint',
  'Release batch for packing',
];

export default function RoutingCreationStep({ recipe, material, role }) {
  const showSop = canViewSOP(role);

  const realRows = recipe.operations.map((op) => ({
    op:          op.op,
    realStep:    showSop ? op.step : 'Hidden — restricted to R&D / QA',
    workCenter:  op.sapMaster?.workCenter || 'WC-MIX-01',
    time:        op.time,
    temp:        op.temp,
    speed:       op.speed,
    sop:         showSop ? op.sop : '••••',
    sensitivity: op.sensitivity,
  }));

  const sapRows = recipe.operations.map((op, idx) => ({
    op:          op.op,
    workCenter:  op.sapMaster?.workCenter || 'WC-MIX-01',
    controlKey:  op.sapMaster?.controlKey || 'PI01',
    generic:     GENERIC_SAP[idx % GENERIC_SAP.length],
    setup:       op.sapMaster?.setupTimeMin || 2,
    machine:     op.sapMaster?.machineTimeMin || 10,
    labor:       op.sapMaster?.laborTimeMin || 3,
  }));

  return (
    <Card title="Step 3 — Create Routing / Master Recipe" subtitle="Real SOPs in portal; SAP receives generic operation text only" icon={ListChecks}>
      <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-3 items-start">
        {/* Portal real routing */}
        <div className="rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-500/5 p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-300" />
              <p className="text-[12.5px] font-bold text-blue-200">Portal — Real Routing & SOPs</p>
            </div>
            <Badge color="blue">Real SOP visible</Badge>
          </div>
          <DataTable
            dense
            columns={[
              { key: 'op',         header: 'Op',  width: 56 },
              { key: 'realStep',   header: 'Real Operation', render: (r) => <span className={r.realStep.startsWith('Hidden') ? 'text-amber-300 italic' : 'text-white'}>{r.realStep}</span> },
              { key: 'workCenter', header: 'Work Ctr', render: (r) => <code className="text-[11px] text-emerald-300">{r.workCenter}</code> },
              { key: 'time',       header: 'Time' },
              { key: 'temp',       header: 'Temp' },
              { key: 'speed',      header: 'Speed' },
              { key: 'sop',        header: 'SOP', render: (r) => <code className="text-[11px] text-slate-300">{r.sop}</code> },
              { key: 'sensitivity',header: 'Sens.', render: (r) => <SensitivityChip level={r.sensitivity} /> },
            ]}
            rows={realRows}
          />
        </div>

        <div className="hidden lg:flex flex-col items-center justify-center pt-16">
          <ArrowRight className="w-5 h-5 text-amber-400" />
        </div>

        {/* SAP generic routing */}
        <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-300" />
              <p className="text-[12.5px] font-bold text-emerald-200">SAP — Generic Master Recipe</p>
            </div>
            <Badge color="emerald">Generic text · PI01</Badge>
          </div>
          <div className="px-2.5 py-1.5 rounded bg-slate-950/40 border border-emerald-500/15 mb-2 text-[10.5px] font-mono">
            <span className="text-slate-400">Recipe: </span>
            <code className="text-emerald-300">RG_{recipe.code.replace('FG-', '').replace(/-/g, '_')}/01</code>
            <span className="text-slate-500"> · Type 2 · Status 4 (Released) · Base 1000 KG</span>
          </div>
          <DataTable
            dense
            columns={[
              { key: 'op',         header: 'Op',  width: 56 },
              { key: 'workCenter', header: 'Work Ctr', render: (r) => <code className="text-[11px] text-emerald-300">{r.workCenter}</code> },
              { key: 'controlKey', header: 'Ctrl', render: (r) => <Badge color="purple">{r.controlKey}</Badge> },
              { key: 'generic',    header: 'Operation', render: (r) => <span className="text-slate-200">{r.generic}</span> },
              { key: 'setup',      header: 'Setup (m)', width: 80 },
              { key: 'machine',    header: 'Mach. (m)', width: 90 },
              { key: 'labor',      header: 'Labor (m)', width: 80 },
            ]}
            rows={sapRows}
          />
          <p className="mt-2.5 text-[10.5px] text-emerald-300/80">SAP user sees only generic blending text — no real ingredient, temperature, or SOP reference.</p>
        </div>
      </div>
    </Card>
  );
}
