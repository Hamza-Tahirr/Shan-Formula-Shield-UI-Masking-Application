import { Database, ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import SensitivityChip from '../common/SensitivityChip';
import { canViewRealMaterialName, canSeeDummyOnly } from '../../utils/security';

const Field = ({ label, value, mono, masked }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{label}</p>
    <p className={`text-[12.5px] mt-0.5 ${mono ? 'font-mono' : ''} ${masked ? 'text-amber-300 italic' : 'text-white'}`}>{value}</p>
  </div>
);

export default function MaterialCreationStep({ material, role }) {
  const dummyOnly = canSeeDummyOnly(role);
  const showReal = canViewRealMaterialName(role);
  const realName = showReal ? material.realMaterialName : 'Protected Material';
  const realCode = showReal ? material.realMaterialCode : '••••••••';

  return (
    <Card title="Step 1 — Create Material" subtitle="Real master data captured in portal; SAP auto-receives dummy material via published payload" icon={Database}>
      <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
        {/* Portal real */}
        <div className="rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-500/5 p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-300" />
              <p className="text-[12.5px] font-bold text-blue-200">Portal — Real Material</p>
            </div>
            <Badge color="blue">Real data</Badge>
          </div>
          <div className="grid grid-cols-2 gap-y-2 gap-x-3">
            <Field label="Real FG Code" value={realCode} mono masked={!showReal} />
            <Field label="Real Material Name" value={realName} masked={!showReal} />
            <Field label="Product Category" value={material.productCategory} />
            <Field label="Base UoM" value={material.baseUom} />
            <Field label="Plant" value={material.plant} />
            <Field label="Version" value={material.version} />
            <Field label="Sensitivity" value={<SensitivityChip level={material.sensitivity} />} />
            <Field label="Created By" value={material.createdBy} />
          </div>
        </div>

        <div className="hidden lg:flex flex-col items-center justify-center gap-2">
          <div className="px-2 py-1 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] uppercase tracking-wider text-amber-300 font-bold">Sanitize</div>
          <ArrowRight className="w-5 h-5 text-amber-400" />
          <div className="px-2 py-1 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] uppercase tracking-wider text-amber-300 font-bold">Token</div>
        </div>

        {/* SAP dummy */}
        <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-300" />
              <p className="text-[12.5px] font-bold text-emerald-200">SAP — Dummy Material</p>
            </div>
            <Badge color="emerald">Dummy data</Badge>
          </div>
          <div className="grid grid-cols-2 gap-y-2 gap-x-3">
            <Field label="Dummy SAP Code" value={material.dummySapMaterial} mono />
            <Field label="Dummy Description" value={material.dummySapDescription} />
            <Field label="Material Type" value="FERT" />
            <Field label="Base UoM" value="EA" />
            <Field label="Plant" value={material.plant} />
            <Field label="Status" value={<Badge color="emerald">Active</Badge>} />
            <Field label="Industry Sector" value="M" />
            <Field label="Material Group" value="FOOD-BLEND" />
          </div>
          {dummyOnly && (
            <p className="mt-2.5 text-[10.5px] text-emerald-300/80 flex items-center gap-1.5">
              <Lock className="w-3 h-3" />
              You are viewing as SAP Operations User — real material details are hidden.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
