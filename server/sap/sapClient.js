// =============================================================
// sapClient — backend-only HTTP client for SAP S/4HANA Public Cloud.
// Reads credentials ONLY from environment variables — never echoes
// them in responses, never exposes them to the frontend.
// =============================================================
import axios from 'axios';

const buildAuth = () => {
  const type = (process.env.SAP_AUTH_TYPE || 'basic').toLowerCase();
  if (type === 'basic' && process.env.SAP_USERNAME && process.env.SAP_PASSWORD) {
    const token = Buffer.from(`${process.env.SAP_USERNAME}:${process.env.SAP_PASSWORD}`).toString('base64');
    return `Basic ${token}`;
  }
  return null;
};

export const isConfigured = () => Boolean(process.env.SAP_BASE_URL && process.env.SAP_USERNAME);

export const sapClient = axios.create({
  baseURL: process.env.SAP_BASE_URL || 'https://placeholder.invalid',
  timeout: 15000,
});

sapClient.interceptors.request.use((cfg) => {
  const auth = buildAuth();
  if (auth) cfg.headers.Authorization = auth;
  if (process.env.SAP_CLIENT) cfg.headers['sap-client'] = process.env.SAP_CLIENT;
  cfg.headers.Accept = 'application/json';
  return cfg;
});
