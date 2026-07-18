export const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage write failed:', e);
  }
};

export const loadFromStorage = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn('Storage remove failed:', e);
  }
};

export const clearAllStorage = () => {
  const keys = Object.keys(localStorage).filter((k) => k.startsWith('formulashield_'));
  keys.forEach((k) => localStorage.removeItem(k));
};
