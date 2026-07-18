import { Database, FileJson, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';

export default function SapDummyPayloadPreview({ payload }) {
  const [showJson, setShowJson] = useState(false);

  if (!payload) return null;

  const { material, bom, routing } = payload;

  return (
    <Card
      title="Step 6 — Dummy SAP Payload Preview"
      subtitle="Exact JSON that would leave the portal toward SAP. No real data inside."
      icon={Database}
      actions={
        <div className="flex items-center gap-2">
          <Badge color="emerald" icon={ShieldCheck}>Sanitized payload</Badge>
          <Button variant="ghost" size="sm" icon={FileJson} onClick={() => setShowJson(true)}>View full JSON</Button>
        </div>
      }
    >
      <div className="grid md:grid-cols-3 gap-3">
        {/* Material */}
        <PayloadBlock title="Dummy Material" tone="blue">
          <PayloadRow k="Material"      v={material.Material} mono />
          <PayloadRow k="Description"   v={material.Description} />
          <PayloadRow k="Material Type" v={material.MaterialType} />
          <PayloadRow k="Base UoM"      v={material.BaseUoM} />
          <PayloadRow k="Plant"         v={material.Plant} />
          <PayloadRow k="Status"        v={material.Status} />
        </PayloadBlock>

        {/* BOM */}
        <PayloadBlock title="Dummy BOM" tone="emerald">
          <PayloadRow k="Header"     v={bom.header.Material} mono />
          <PayloadRow k="Plant"      v={bom.header.Plant} />
          <PayloadRow k="Usage"      v={bom.header.BOMUsage} />
          <PayloadRow k="Base Qty"   v={`${bom.header.BaseQuantity} ${bom.header.BaseUnit}`} />
          <PayloadRow k="Items"      v={`${bom.items.length} components`} />
          <div className="mt-1.5 pt-1.5 border-t border-emerald-500/15">
            <ul className="space-y-0.5">
              {bom.items.slice(0, 6).map((it) => (
                <li key={it.ItemNumber} className="flex items-center justify-between text-[10.5px] font-mono">
                  <code className="text-emerald-300">{it.Component}</code>
                  <span className="text-amber-300">{it.Quantity} {it.Unit}</span>
                </li>
              ))}
            </ul>
          </div>
        </PayloadBlock>

        {/* Routing */}
        <PayloadBlock title="Dummy Routing" tone="purple">
          <PayloadRow k="Material"   v={routing.header.Material} mono />
          <PayloadRow k="Recipe Type"v={routing.header.RecipeType} />
          <PayloadRow k="Status"     v={routing.header.Status} />
          <PayloadRow k="Operations" v={`${routing.operations.length} ops`} />
          <div className="mt-1.5 pt-1.5 border-t border-purple-500/15">
            <ul className="space-y-0.5">
              {routing.operations.slice(0, 6).map((op) => (
                <li key={op.Operation} className="flex items-center gap-1 text-[10.5px]">
                  <code className="text-purple-300 shrink-0">{op.Operation}</code>
                  <span className="text-slate-300 truncate">{op.GenericText}</span>
                </li>
              ))}
            </ul>
          </div>
        </PayloadBlock>
      </div>

      <Modal open={showJson} onClose={() => setShowJson(false)} title="Full SAP Payload (JSON)" maxWidth="max-w-3xl">
        <pre className="text-[11.5px] text-slate-200 font-mono bg-slate-950/60 rounded-lg p-3 border border-slate-800 max-h-[60vh] overflow-y-auto">
{JSON.stringify(payload, null, 2)}
        </pre>
      </Modal>
    </Card>
  );
}

function PayloadBlock({ title, tone = 'blue', children }) {
  const tones = {
    blue:    'border-blue-500/30    bg-gradient-to-br from-blue-500/10    to-blue-500/5',
    emerald: 'border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5',
    purple:  'border-purple-500/30  bg-gradient-to-br from-purple-500/10  to-purple-500/5',
  };
  const titleTones = { blue: 'text-blue-300', emerald: 'text-emerald-300', purple: 'text-purple-300' };
  return (
    <div className={`rounded-xl border ${tones[tone]} p-3`}>
      <p className={`text-[11.5px] font-bold uppercase tracking-wider mb-2 ${titleTones[tone]}`}>{title}</p>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function PayloadRow({ k, v, mono }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className="text-slate-400">{k}</span>
      <span className={`${mono ? 'font-mono' : ''} text-white text-right truncate`}>{v}</span>
    </div>
  );
}
