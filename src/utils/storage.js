// localStorage persistence for the demo. The whole app state lives under a
// single versioned key; first run is seeded from mockData.

const STORAGE_KEY = 'formula_shield_erp_v2';

export function loadState(seed) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.__version === seed.__version) return parsed;
    }
  } catch {
    // corrupted storage — fall through to reseed
  }
  const fresh = structuredClone(seed);
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage full / unavailable — demo keeps running in memory
  }
}

export function resetDemo() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}
