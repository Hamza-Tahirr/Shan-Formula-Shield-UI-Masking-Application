import { useMemo, useState } from 'react';
import { FileSpreadsheet, ShieldCheck, ShieldAlert, Download, Lock, FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import DataTable from '../components/common/DataTable.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import Button from '../components/common/Button.jsx';
import Modal from '../components/common/Modal.jsx';
import { canExportSapSafe, canExportRestrictedMapping } from '../utils/security.js';
import { buildSapSafePayload, downloadSapSafeWorkbook, downloadRestrictedWorkbook } from '../utils/exportEngine.js';
import { buildSensitiveTerms, validatePayload } from '../utils/leakageValidator.js';
import { AUDIT_ACTIONS } from '../utils/audit.js';

const SAFE_SHEETS = ['Material_Master_Coded', 'BOM_Coded', 'Master_Recipe_Generic', 'Supplier_Dummy', 'Purchase_Cycle', 'Production_Flow', 'SAP_Payload_Summary'];
const RESTRICTED_SHEETS = ['Real_To_Dummy_Mapping', 'Quantity_Factorization', 'Real_Supplier_Mapping', 'Approval_Log', 'Audit_Log'];

export default function ExcelExportCenter() {
  const { state, update, role, addAudit, currentUser, showToast } = useApp();
  const [simulateLeak, setSimulateLeak] = useState(false);
  const [leakResult, setLeakResult] = useState(null);
  const [confirmRestricted, setConfirmRestricted] = useState(false);

  const safeOk = canExportSapSafe(role);
  const restrictedOk = canExportRestrictedMapping(role);

  const exportHistory = useMemo(() => state.auditLogs
    .filter((l) => ['SAP Safe Excel exported', 'Restricted mapping exported', 'Leakage validation failed'].includes(l.action))
    .slice(0, 12), [state.auditLogs]);

  const pushIntegrationEvent = (object, status, message) => {
    update('integrationEvents', (prev) => [{
      id: `IE-${Date.now()}`, timestamp: new Date().toISOString(), direction: 'Outbound',
      adapter: 'Excel Handoff', object, status, message,
    }, ...prev]);
  };

  const runSapSafeExport = () => {
    const payload = buildSapSafePayload(state);
    if (simulateLeak) {
      // Demo switch: deliberately contaminate a copy of the payload so the
      // validator's blocking behavior can be shown to stakeholders.
      payload.BOM_Coded = [
        ...payload.BOM_Coded,
        { 'BOM Number': 'BOM-DEMO-LEAK', 'Header Material': 'FG-SEC-0001', 'Component': 'Secret Spice Blend X7', 'Quantity': 32.5, 'UoM': 'KG', 'Item Cat.': 'L' },
      ];
    }
    const verdict = validatePayload(payload, buildSensitiveTerms(state));
    if (!verdict.ok) {
      setLeakResult(verdict);
      addAudit({
        action: AUDIT_ACTIONS.LEAKAGE_FAILED, module: 'Excel Export Center', result: 'Failed',
        objectId: `EXPORT-${new Date().toISOString().slice(0, 10)}`,
        details: `${verdict.violations.length} leakage finding(s) — export blocked, no file generated.`,
      });
      pushIntegrationEvent('SAP Safe Export — BLOCKED', 'Error', `Leakage validation failed with ${verdict.violations.length} finding(s).`);
      return;
    }
    addAudit({
      action: AUDIT_ACTIONS.LEAKAGE_PASSED, module: 'Excel Export Center',
      objectId: `EXPORT-${new Date().toISOString().slice(0, 10)}`,
      details: `${verdict.scanned} payload fields scanned against ${buildSensitiveTerms(state).length} sensitive terms — 0 findings.`,
    });
    downloadSapSafeWorkbook(payload);
    addAudit({
      action: AUDIT_ACTIONS.EXCEL_EXPORTED, module: 'Excel Export Center',
      objectId: `EXPORT-${new Date().toISOString().slice(0, 10)}`,
      details: `SAP-safe workbook generated (${SAFE_SHEETS.length} sheets, coded data only).`,
    });
    pushIntegrationEvent('SAP Safe Export — Full Payload', 'Success', 'Workbook generated · leakage validation passed (0 findings).');
    showToast('Leakage validation passed — SAP Safe workbook downloaded.');
  };

  const runRestrictedExport = () => {
    downloadRestrictedWorkbook(state, currentUser);
    addAudit({
      action: AUDIT_ACTIONS.RESTRICTED_EXPORT, module: 'Excel Export Center', sensitive: true,
      objectId: `RESTRICTED-${new Date().toISOString().slice(0, 10)}`,
      details: `Watermarked restricted mapping workbook exported by ${currentUser.name} (${currentUser.roleLabel}).`,
    });
    setConfirmRestricted(false);
    showToast('Restricted mapping export downloaded — watermarked and audit-logged.', 'warning');
  };

  return (
    <div>
      <PageHeader
        title="Excel Export Center"
        subtitle="Two strictly separated exports: the SAP Safe Dummy Export that travels toward SAP, and the Restricted Mapping Export that never leaves the circle of authorized roles."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* SAP Safe export */}
        <div className="flex flex-col overflow-hidden rounded-md border border-line bg-card shadow-sm">
          <div className="flex items-center gap-2 border-b border-line bg-sapblue px-4 py-3">
            <FileSpreadsheet size={16} className="text-white" />
            <div>
              <h3 className="text-[13px] font-semibold text-white">SAP Safe Dummy Export</h3>
              <p className="text-[10.5px] text-blue-100">Coded/tokenized data only · leakage-validated before download</p>
            </div>
          </div>
          <div className="flex-1 p-4">
            <div className="flex flex-wrap gap-1.5">
              {SAFE_SHEETS.map((s) => (
                <span key={s} className="rounded border border-info-line bg-info-bg px-2 py-0.5 font-mono text-[10.5px] text-sapblue-dark">{s}</span>
              ))}
            </div>
            <ul className="mt-3 space-y-1 text-[11.5px] text-mut">
              <li>• Dummy SAP materials, coded BOM components, factorized quantities</li>
              <li>• Dummy suppliers, generic operation text, placeholder costs</li>
              <li>• Purchase cycle and production flow in coded form</li>
              <li className="font-medium text-err">• Never contains real names, quantities, suppliers, SOPs, costs or mappings</li>
            </ul>
            <label className="mt-4 flex items-center gap-2 rounded border border-warn-line bg-warn-bg px-3 py-2 text-[11.5px] text-amberacc">
              <input type="checkbox" checked={simulateLeak} onChange={(e) => setSimulateLeak(e.target.checked)} className="accent-[#E9730C]" />
              <FlaskConical size={12} />
              Demo: simulate an unsafe payload (injects one real ingredient to show the block)
            </label>
          </div>
          <div className="border-t border-line bg-page px-4 py-3">
            {safeOk ? (
              <Button variant="primary" icon={ShieldCheck} onClick={runSapSafeExport}>Run Leakage Validation & Export</Button>
            ) : (
              <div className="text-[12px] text-mut">Your role cannot generate exports.</div>
            )}
          </div>
        </div>

        {/* Restricted export */}
        <div className={`flex flex-col overflow-hidden rounded-md border shadow-sm ${restrictedOk ? 'border-warn-line bg-card' : 'border-line bg-card'}`}>
          <div className="fs-watermark flex items-center gap-2 border-b border-warn-line bg-shell px-4 py-3">
            <Lock size={16} className="text-amber-300" />
            <div>
              <h3 className="text-[13px] font-semibold text-white">Restricted Mapping Export</h3>
              <p className="text-[10.5px] text-amber-200">CONFIDENTIAL · watermarked · role-restricted · fully audit-logged</p>
            </div>
          </div>
          <div className="flex-1 p-4">
            {restrictedOk ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {RESTRICTED_SHEETS.map((s) => (
                    <span key={s} className="rounded border border-warn-line bg-warn-bg px-2 py-0.5 font-mono text-[10.5px] text-amberacc">{s}</span>
                  ))}
                </div>
                <ul className="mt-3 space-y-1 text-[11.5px] text-mut">
                  <li>• Full real-to-dummy mapping with factor types and values</li>
                  <li>• Real ingredients, real quantities, real supplier mapping</li>
                  <li>• Approval log and complete audit trail</li>
                  <li className="font-medium text-amberacc">• Every sheet carries a confidential watermark with your name and timestamp</li>
                </ul>
              </>
            ) : (
              <div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-2 rounded border border-dashed border-line bg-page p-4 text-center">
                <ShieldAlert size={20} className="text-err" />
                <div className="text-[12.5px] font-semibold text-ink">Access denied for {currentUser.roleLabel}</div>
                <div className="max-w-xs text-[11px] text-mut">
                  The restricted mapping export is available to R&D, QA, Finance and Admin only. This restriction is enforced at the data layer, and the export routine is never invoked for this session.
                </div>
              </div>
            )}
          </div>
          <div className="border-t border-line bg-page px-4 py-3">
            {restrictedOk && (
              <Button variant="warning" icon={Download} onClick={() => setConfirmRestricted(true)}>Export Restricted Mapping…</Button>
            )}
          </div>
        </div>
      </div>

      <h2 className="fs-section-title mb-2 mt-6">Export & Validation History</h2>
      <DataTable
        rows={exportHistory}
        emptyText="No exports generated yet in this session."
        columns={[
          { key: 'timestamp', label: 'Timestamp', render: (r) => new Date(r.timestamp).toLocaleString() },
          { key: 'action', label: 'Action', render: (r) => <span className="font-medium">{r.action}</span> },
          { key: 'user', label: 'User' },
          { key: 'role', label: 'Role' },
          { key: 'objectId', label: 'Object', render: (r) => <span className="font-mono text-[11px]">{r.objectId}</span> },
          { key: 'result', label: 'Result', render: (r) => <StatusChip status={r.result} /> },
          { key: 'details', label: 'Details', render: (r) => <span className="block max-w-md truncate text-mut" title={r.details}>{r.details}</span> },
        ]}
      />

      {/* Leakage failure modal */}
      <Modal
        open={!!leakResult} onClose={() => setLeakResult(null)} tone="danger" wide
        title="Export Blocked — Leakage Validation Failed"
        subtitle="The SAP-safe payload contained confidential values. No file was generated or downloaded."
        footer={<Button variant="negative" onClick={() => setLeakResult(null)}>Acknowledge</Button>}
      >
        <div className="rounded border border-err-line bg-err-bg px-4 py-3 text-[12.5px] font-medium text-err">
          {leakResult?.violations.length} leakage finding(s) across {leakResult?.scanned} scanned payload fields. The export was hard-blocked and the incident recorded in the audit log.
        </div>
        <div className="mt-3 overflow-hidden rounded border border-line">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-line bg-page text-left text-[11px] uppercase tracking-wide text-mut">
                <th className="px-3 py-2">Payload Field</th>
                <th className="px-3 py-2">Detected Value</th>
                <th className="px-3 py-2">Matched Sensitive Term</th>
                <th className="px-3 py-2">Type</th>
              </tr>
            </thead>
            <tbody>
              {leakResult?.violations.map((v, i) => (
                <tr key={i} className="border-b border-line/60">
                  <td className="px-3 py-1.5 font-mono text-[11px] text-mut">{v.field}</td>
                  <td className="px-3 py-1.5 font-medium text-err">{v.value}</td>
                  <td className="px-3 py-1.5">{v.matchedTerm}</td>
                  <td className="px-3 py-1.5 text-mut">{v.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Restricted export confirmation */}
      <Modal
        open={confirmRestricted} onClose={() => setConfirmRestricted(false)} tone="warning"
        title="Confirm Restricted Mapping Export"
        subtitle="This file contains the complete real-to-dummy mapping."
        footer={<>
          <Button onClick={() => setConfirmRestricted(false)}>Cancel</Button>
          <Button variant="warning" icon={Download} onClick={runRestrictedExport}>I Understand — Export</Button>
        </>}
      >
        <ul className="space-y-2 text-[12.5px] text-body">
          <li>• The workbook is watermarked with <span className="font-semibold">{currentUser.name} · {new Date().toLocaleString()}</span>.</li>
          <li>• The export is recorded as a sensitive event in the audit log.</li>
          <li>• Distribution outside authorized roles violates the data handling policy.</li>
        </ul>
      </Modal>
    </div>
  );
}
