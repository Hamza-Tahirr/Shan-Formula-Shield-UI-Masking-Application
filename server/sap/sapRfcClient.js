// =============================================================
// sapRfcClient — node-rfc wrapper for SAP S/4HANA Private + ECC.
//
// `node-rfc` is an optional dependency and depends on the SAP NW RFC SDK
// being installed as native DLLs on the host machine. If either is
// missing we mark RFC as unavailable and the routes gracefully fall
// back to OData or mock — the backend NEVER crashes from RFC absence.
//
// SECURITY: connection params come exclusively from env vars; SNC
// fields enable encrypted RFC where the corporate landscape supports it.
// =============================================================

let _rfcLib = null;
let _loadError = null;
let _pool = null;

const loadLib = async () => {
  if (_rfcLib || _loadError) return _rfcLib;
  try {
    const mod = await import('node-rfc');
    _rfcLib = mod;
  } catch (e) {
    _loadError = e.message || String(e);
    console.warn('[Formula Shield][RFC] node-rfc unavailable —', _loadError);
  }
  return _rfcLib;
};

const buildConnParams = () => {
  const p = {
    ashost: process.env.SAP_RFC_HOST,
    sysnr:  process.env.SAP_RFC_SYSNR || '00',
    client: process.env.SAP_RFC_CLIENT || process.env.SAP_CLIENT,
    user:   process.env.SAP_RFC_USER || process.env.SAP_USERNAME,
    passwd: process.env.SAP_RFC_PASSWORD || process.env.SAP_PASSWORD,
    lang:   process.env.SAP_RFC_LANG || 'EN',
  };
  if (process.env.SAP_RFC_SNC_MODE === '1') {
    p.snc_mode = '1';
    p.snc_qop = process.env.SAP_RFC_SNC_QOP || '8';
    p.snc_partnername = process.env.SAP_RFC_SNC_PARTNERNAME;
  }
  return p;
};

export const isRfcConfigured = () => Boolean(
  process.env.SAP_RFC_HOST && process.env.SAP_RFC_USER && process.env.SAP_RFC_PASSWORD,
);

export const rfcStatus = async () => {
  const lib = await loadLib();
  return {
    available: Boolean(lib && isRfcConfigured()),
    libLoaded: Boolean(lib),
    configured: isRfcConfigured(),
    loadError: _loadError,
    flavor: process.env.SAP_FLAVOR || 'private',
  };
};

const getPool = async () => {
  const lib = await loadLib();
  if (!lib || !isRfcConfigured()) return null;
  if (_pool) return _pool;
  // node-rfc exposes a Pool class for re-used connections
  _pool = new lib.Pool({ connectionParameters: buildConnParams() });
  return _pool;
};

// Call a BAPI / RFC by name with named params. Returns parsed result.
export const callBapi = async (rfcName, params = {}) => {
  const pool = await getPool();
  if (!pool) {
    const err = new Error('RFC unavailable — node-rfc not loaded or RFC env vars missing');
    err.code = 'RFC_UNAVAILABLE';
    throw err;
  }
  const client = await pool.acquire();
  try {
    const result = await client.call(rfcName, params);
    return result;
  } finally {
    try { await pool.release(client); } catch { /* pool may close on shutdown */ }
  }
};

// Wrap a BAPI write inside SAP transaction commit / rollback.
export const callBapiInTransaction = async (rfcName, params = {}) => {
  const pool = await getPool();
  if (!pool) {
    const err = new Error('RFC unavailable');
    err.code = 'RFC_UNAVAILABLE';
    throw err;
  }
  const client = await pool.acquire();
  try {
    const result = await client.call(rfcName, params);
    const hasError = result?.RETURN?.some?.((r) => r.TYPE === 'E' || r.TYPE === 'A')
                   || result?.RETURN?.TYPE === 'E';
    if (hasError) {
      await client.call('BAPI_TRANSACTION_ROLLBACK', {});
      const msg = (Array.isArray(result.RETURN) ? result.RETURN : [result.RETURN])
        .filter((r) => r && (r.TYPE === 'E' || r.TYPE === 'A'))
        .map((r) => r.MESSAGE).join(' | ');
      throw new Error(`BAPI ${rfcName} failed: ${msg}`);
    }
    await client.call('BAPI_TRANSACTION_COMMIT', { WAIT: 'X' });
    return result;
  } finally {
    try { await pool.release(client); } catch { /* */ }
  }
};

export const closeRfc = async () => {
  if (_pool) {
    try { await _pool.close(); } catch { /* */ }
    _pool = null;
  }
};
