import { useState } from 'react';
import { FileText, Download, Printer, FileJson } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { canGenerateRealPoDocument, canGenerateRecipeApproval, canGenerateAuditReport, canGenerateCostReconciliation, canSeeDummyOnly } from '../utils/security';
import { addAuditLog } from '../utils/audit';
import { formatDate, formatCurrency } from '../utils/formatters';
import { getAuditLogs } from '../utils/audit';

const TEMPLATES = [
  { id: 'po',  label: 'Real PO to supplier',          desc: 'Encrypted legal PO PDF with real ingredient + real supplier + real price', restrictedTo: 'R&D / Finance / Admin' },
  { id: 'rec', label: 'Recipe approval sheet',         desc: 'R&D + QA + Finance sign-off page (no real cost for R&D/QA)',               restrictedTo: 'R&D / QA / Admin' },
  { id: 'tok', label: 'Token registry export',         desc: 'JSON dump of token mappings — restricted to authorized roles',              restrictedTo: 'R&D / QA / Finance / Admin' },
  { id: 'rec2',label: 'Cost reconciliation report',    desc: 'Real cost vs placeholder vs SAP standard',                                   restrictedTo: 'Finance / Admin' },
  { id: 'mo',  label: 'Month-end sign-off report',     desc: 'Variance summary + signed approvals — confidential',                         restrictedTo: 'Finance / Admin' },
  { id: 'aud', label: 'Audit access report',           desc: 'Sensitive-action access trail',                                              restrictedTo: 'Auditor / Admin' },
];

export default function DocumentGenerator({ currentUser, recipes, procurementDocs, tokens, costCycle, reconciliationPeriods, onAddToast }) {
  const role = currentUser.role;
  const [open, setOpen] = useState(null);
  const log = (entry) => addAuditLog({ user: currentUser.name, role, ...entry });

  const allow = (id) => {
    if (id === 'po')   return canGenerateRealPoDocument(role);
    if (id === 'rec')  return canGenerateRecipeApproval(role);
    if (id === 'tok')  return ['R&D Authorized User','QA Authorized User','Finance Authorized User','Admin'].includes(role);
    if (id === 'rec2') return canGenerateCostReconciliation(role);
    if (id === 'mo')   return canGenerateCostReconciliation(role);
    if (id === 'aud')  return canGenerateAuditReport(role);
    return false;
  };

  const open_ = (id) => {
    if (!allow(id)) return onAddToast({ type: 'warning', title: 'Not authorized', message: 'Your role cannot generate this document.' });
    if (canSeeDummyOnly(role) && id === 'po') return onAddToast({ type: 'warning', title: 'Blocked', message: 'SAP Operations User cannot generate real supplier PO.' });
    setOpen(id);
    log({ module: 'Document Generator', action: 'Document generated', objectId: id, sensitive: id !== 'tok', details: TEMPLATES.find((t) => t.id === id).label });
  };

  const downloadJson = () => {
    const map = { po: procurementDocs, rec: recipes, tok: tokens, rec2: costCycle, mo: reconciliationPeriods, aud: getAuditLogs() };
    const payload = map[open] || [];
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `formula-shield-${open}-${new Date().toISOString().split('T')[0]}.json`; a.click();
    URL.revokeObjectURL(url);
    onAddToast({ type: 'success', title: 'Exported', message: 'Document JSON downloaded.' });
  };

  const printDoc = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={FileText}
        title="Document Generator"
        subtitle="Templates for real supplier POs, recipe approvals, cost reconciliations, audit exports — masked per role"
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TEMPLATES.map((t) => {
          const ok = allow(t.id);
          return (
            <Card key={t.id} title={t.label} subtitle={t.desc} actions={<Badge color={ok ? 'emerald' : 'red'}>{ok ? 'Allowed' : 'Blocked'}</Badge>}>
              <p className="text-[11px] text-slate-400 mb-3"><strong>Restricted to:</strong> {t.restrictedTo}</p>
              <div className="flex flex-wrap gap-1.5">
                <Button variant="primary" icon={FileText} onClick={() => open_(t.id)} disabled={!ok}>Preview</Button>
                <Button variant="ghost" icon={FileJson} onClick={() => open_(t.id)} disabled={!ok}>JSON</Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={!!open} onClose={() => setOpen(null)} title={TEMPLATES.find((t) => t.id === open)?.label || ''} maxWidth="max-w-3xl" footer={
        <>
          <Button variant="ghost" icon={Printer} onClick={printDoc}>Print / PDF</Button>
          <Button variant="primary" icon={Download} onClick={downloadJson}>Download JSON</Button>
        </>
      }>
        <DocumentPreview type={open} role={role} recipes={recipes} procurementDocs={procurementDocs} tokens={tokens} costCycle={costCycle} reconciliationPeriods={reconciliationPeriods} />
      </Modal>
    </div>
  );
}

function DocumentPreview({ type, role, recipes, procurementDocs, tokens, costCycle, reconciliationPeriods }) {
  if (type === 'po') {
    const po = procurementDocs[0];
    return (
      <div className="rounded-xl bg-white text-slate-800 p-6 font-serif text-[12.5px] leading-snug shadow-2xl print:shadow-none">
        <div className="flex items-start justify-between border-b border-slate-300 pb-3">
          <div>
            <p className="text-[18px] font-bold">REAL PURCHASE ORDER</p>
            <p className="text-[11px] text-slate-500">Generated by Formula Shield · Restricted</p>
          </div>
          <p className="text-[11px] font-mono">{po.id} · {formatDate(po.date)}</p>
        </div>
        <p className="mt-3"><strong>Supplier:</strong> {po.realSupplier}</p>
        <p><strong>Item:</strong> {po.realIngredient}</p>
        <p><strong>Quantity:</strong> {po.realQty}</p>
        <p><strong>Price:</strong> {formatCurrency(po.realPrice)}</p>
        <p className="mt-4 text-[10px] text-slate-400">SAP reference (dummy): {po.sapPo} · {po.dummyMaterial} · {po.dummySupplier}</p>
      </div>
    );
  }
  if (type === 'rec') {
    const r = recipes[0];
    return (
      <div className="rounded-xl bg-white text-slate-800 p-6 font-serif text-[12.5px] leading-snug shadow-2xl print:shadow-none">
        <p className="text-[18px] font-bold">RECIPE APPROVAL SHEET</p>
        <p className="text-[11px] text-slate-500">Confidential · TMC Industries</p>
        <p className="mt-3"><strong>Recipe:</strong> {r.name} ({r.code}) {r.version}</p>
        <p><strong>Category:</strong> {r.category} · <strong>Sensitivity:</strong> {r.sensitivity}</p>
        <p className="mt-3"><strong>R&D:</strong> {r.createdBy} (signed)</p>
        <p><strong>QA:</strong> {r.approvedBy || 'Pending'}</p>
        <p><strong>Finance:</strong> Bilal Ahmed (signed)</p>
        <p className="mt-4">This approval covers the confidential recipe and its dummy SAP representation. Real ingredient details are stored only in Formula Shield.</p>
      </div>
    );
  }
  if (type === 'tok') {
    return (
      <pre className="text-[11.5px] text-slate-200 font-mono bg-slate-950/60 rounded-lg p-3 border border-slate-800 max-h-[60vh] overflow-y-auto">{JSON.stringify(tokens.slice(0, 8), null, 2)}</pre>
    );
  }
  if (type === 'rec2' || type === 'mo') {
    return (
      <div className="rounded-xl bg-white text-slate-800 p-6 font-serif text-[12.5px] leading-snug shadow-2xl print:shadow-none">
        <p className="text-[18px] font-bold">{type === 'rec2' ? 'COST RECONCILIATION REPORT' : 'MONTH-END SIGN-OFF REPORT'}</p>
        <p className="text-[11px] text-slate-500">Confidential · Finance</p>
        <table className="w-full mt-3 text-[12px]">
          <thead><tr className="border-b border-slate-300"><th className="text-left py-1">Product</th><th>Placeholder</th><th>Real</th><th>Diff</th></tr></thead>
          <tbody>
            {(type === 'rec2' ? costCycle : reconciliationPeriods.filter((p) => p.period === '2026-04')).map((r, i) => (
              <tr key={i} className="border-b border-slate-200">
                <td className="py-1">{r.product}</td>
                <td className="text-center">{formatCurrency(r.placeholderCost)}</td>
                <td className="text-center">{formatCurrency(r.realCost)}</td>
                <td className="text-center">{type === 'rec2' ? formatCurrency(r.diff) : formatCurrency(r.diff)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (type === 'aud') {
    const rows = getAuditLogs().slice(0, 12);
    return (
      <div className="rounded-xl bg-white text-slate-800 p-6 font-serif text-[12.5px] leading-snug shadow-2xl print:shadow-none">
        <p className="text-[18px] font-bold">AUDIT ACCESS REPORT</p>
        <p className="text-[11px] text-slate-500">{rows.length} most recent sensitive accesses</p>
        <table className="w-full mt-3 text-[11.5px]">
          <thead><tr className="border-b border-slate-300"><th className="text-left py-1">When</th><th className="text-left">Who</th><th className="text-left">Action</th><th className="text-left">Object</th></tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id} className="border-b border-slate-200">
                <td className="py-1 font-mono">{l.ts}</td>
                <td>{l.user}</td>
                <td>{l.action}</td>
                <td className="font-mono">{l.objectId}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[10px] text-slate-500">Real ingredient names masked per role: {role}</p>
      </div>
    );
  }
  return null;
}
