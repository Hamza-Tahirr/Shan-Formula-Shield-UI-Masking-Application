import { Layers, ArrowRight, ShieldCheck, Database } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import SensitivityChip from '../common/SensitivityChip';
import DataTable from '../common/DataTable';
import { canViewRealQuantity, canViewRealIngredient, canViewRealSupplier, canSeeDummyOnly } from '../../utils/security';

export default function BomCreationStep({ recipe, material, role }) {
  const showName = canViewRealIngredient(role);
  const showQty = canViewRealQuantity(role);
  const showSupplier = canViewRealSupplier(role);
  const dummyOnly = canSeeDummyOnly(role);

  const realRows = recipe.ingredients.map((ing, idx) => ({
    pos: String((idx + 1) * 10).padStart(4, '0'),
    real: showName ? ing.name : 'Protected Component',
    realQty: showQty ? `${ing.qty} ${ing.uom}` : 'Hidden by policy',
    supplier: showSupplier ? ing.supplier : 'Hidden',
    sensitivity: ing.sensitivity,
    dummy: ing.dummyMaterial,
  }));

  const sapRows = recipe.ingredients.map((ing, idx) => ({
    pos: String((idx + 1) * 10).padStart(4, '0'),
    component: ing.dummyMaterial,
    description: `Restricted Component ${String(idx + 1).padStart(3, '0')}`,
    sapQty: '1',
    sapUom: 'EA',
    itemCategory: 'L',
    backflush: 'X',
  }));

  return (
    <Card title="Step 2 — Create BOM" subtitle="Real components stay in portal; SAP receives sanitized BOM with dummy components and fake (1 EA) quantities" icon={Layers}>
      <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-3 items-start">
        {/* Portal real BOM */}
        <div className="rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-500/5 p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-300" />
              <p className="text-[12.5px] font-bold text-blue-200">Portal — Real BOM</p>
            </div>
            <Badge color="blue">Real qty + supplier</Badge>
          </div>
          <DataTable
            dense
            columns={[
              { key: 'pos', header: 'Pos', width: 56 },
              { key: 'real', header: 'Component', render: (r) => <span className={r.real === 'Protected Component' ? 'text-amber-300 italic' : 'text-white font-medium'}>{r.real}</span> },
              { key: 'realQty', header: 'Real Qty', render: (r) => <span className={r.realQty === 'Hidden by policy' ? 'text-amber-300 italic' : 'text-emerald-200'}>{r.realQty}</span> },
              { key: 'supplier', header: 'Supplier', render: (r) => <span className={r.supplier === 'Hidden' ? 'text-amber-300 italic' : 'text-slate-200'}>{r.supplier}</span> },
              { key: 'sensitivity', header: 'Sens.', render: (r) => <SensitivityChip level={r.sensitivity} /> },
            ]}
            rows={realRows}
          />
        </div>

        <div className="hidden lg:flex flex-col items-center justify-center pt-12 gap-1">
          <ArrowRight className="w-5 h-5 text-amber-400" />
          <span className="text-[9px] uppercase tracking-wider text-amber-300 font-bold">Factorize</span>
        </div>

        {/* SAP dummy BOM */}
        <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-300" />
              <p className="text-[12.5px] font-bold text-emerald-200">SAP — Dummy BOM</p>
            </div>
            <Badge color="emerald">All 1 EA · Generic codes</Badge>
          </div>
          <div className="px-2.5 py-1.5 rounded bg-slate-950/40 border border-emerald-500/15 mb-2 text-[10.5px] font-mono">
            <span className="text-slate-400">Header: </span>
            <code className="text-emerald-300">{material.dummySapMaterial}</code>
            <span className="text-slate-500"> · Plant {material.plant} · Usage 1 · Base 1000 KG</span>
          </div>
          <DataTable
            dense
            columns={[
              { key: 'pos', header: 'Pos', width: 56 },
              { key: 'component', header: 'Component', render: (r) => <code className="text-[11px] text-emerald-300">{r.component}</code> },
              { key: 'description', header: 'Description', render: (r) => <span className="text-slate-200">{r.description}</span> },
              { key: 'sapQty', header: 'Qty', width: 50, render: (r) => <span className="text-white font-mono font-bold">{r.sapQty}</span> },
              { key: 'sapUom', header: 'UoM', width: 50, render: (r) => <Badge color="emerald">{r.sapUom}</Badge> },
              { key: 'itemCategory', header: 'Cat', width: 50 },
            ]}
            rows={sapRows}
          />
          {dummyOnly && (
            <p className="mt-2.5 text-[10.5px] text-emerald-300/80">
              SAP Operations View: only dummy components and unit quantities are exposed.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
