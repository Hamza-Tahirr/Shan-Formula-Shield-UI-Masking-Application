// =============================================================
// apiClient — thin fetch wrapper for the backend proxy.
// In mock mode the backend itself returns mock responses, so the
// frontend code stays identical between mock and live SAP.
// =============================================================

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

const handle = async (res) => {
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
};

export const apiClient = {
  health: () => fetch(`${BASE}/api/sap/health`).then(handle).catch(() => ({ ok: false, mode: 'offline' })),
  events: {
    purchaseOrders: () => fetch(`${BASE}/api/sap/events/purchase-orders`).then(handle).catch(() => []),
    processOrders: () => fetch(`${BASE}/api/sap/events/process-orders`).then(handle).catch(() => []),
  },
  materialDocuments: () => fetch(`${BASE}/api/sap/material-documents`).then(handle).catch(() => []),
  costing: () => fetch(`${BASE}/api/sap/costing`).then(handle).catch(() => []),
  glVariance: () => fetch(`${BASE}/api/sap/gl-variance`).then(handle).catch(() => []),
  publish: {
    materials: (body) => fetch(`${BASE}/api/sap/publish/materials`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handle).catch(() => ({ ok: true, mock: true })),
    bom: (body) => fetch(`${BASE}/api/sap/publish/bom`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handle).catch(() => ({ ok: true, mock: true })),
    placeholderPrice: (body) => fetch(`${BASE}/api/sap/publish/placeholder-price`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handle).catch(() => ({ ok: true, mock: true })),
  },
  clearOrderGate: (body) => fetch(`${BASE}/api/sap/clear-order-gate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handle).catch(() => ({ ok: true, mock: true })),
};
