import { loadFromStorage, saveToStorage } from './storage';
import { AUDIT_LOGS_SEED } from '../data/mockData';

const AUDIT_KEY = 'formulashield_audit_logs';

const fmt = (d) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export const getAuditLogs = () => loadFromStorage(AUDIT_KEY, AUDIT_LOGS_SEED);

export const addAuditLog = (entry) => {
  const logs = getAuditLogs();
  const id = `A-${String(logs.length + 1).padStart(3, '0')}-${Math.floor(Math.random() * 999)}`;
  const newEntry = {
    id,
    ts: fmt(new Date()),
    ip: `10.4.${Math.floor(Math.random() * 9) + 1}.${Math.floor(Math.random() * 200) + 10}`,
    result: 'Success',
    sensitive: false,
    ...entry,
  };
  const updated = [newEntry, ...logs].slice(0, 500);
  saveToStorage(AUDIT_KEY, updated);
  return newEntry;
};

export const clearAuditLogs = () => saveToStorage(AUDIT_KEY, AUDIT_LOGS_SEED);

export const exportAuditLogsCSV = (logs) => {
  const headers = ['ID', 'Timestamp', 'User', 'Role', 'Module', 'Action', 'Object', 'Sensitive', 'Result', 'IP', 'Details'];
  const rows = logs.map((l) => [l.id, l.ts, l.user, l.role, l.module, l.action, l.objectId, l.sensitive ? 'Yes' : 'No', l.result, l.ip, l.details]);
  const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  download(csv, 'text/csv', `formula-shield-audit-${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportAuditLogsJSON = (logs) => {
  download(JSON.stringify(logs, null, 2), 'application/json', `formula-shield-audit-${new Date().toISOString().split('T')[0]}.json`);
};

const download = (content, mime, name) => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
};
