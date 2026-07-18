export const formatCurrency = (n) => {
  if (n == null || n === '') return '—';
  if (typeof n !== 'number') return n;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);
};

export const formatNumber = (n, digits = 2) => {
  if (n == null) return '—';
  if (typeof n !== 'number') return n;
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(n);
};

export const formatPercent = (n, digits = 1) => {
  if (n == null) return '—';
  return `${formatNumber(n, digits)}%`;
};

export const formatDate = (d) => {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return String(d);
  }
};

export const formatDateTime = (d) => {
  if (!d) return '—';
  try {
    const date = new Date(d);
    return date.toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(d);
  }
};

export const initialsFromName = (name) => name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() || '?';

export const sensitivityColor = (level) => {
  switch (level) {
    case 'Critical': return 'red';
    case 'Restricted': return 'amber';
    case 'Normal': return 'emerald';
    default: return 'slate';
  }
};

export const statusColor = (status) => {
  const s = (status || '').toLowerCase();
  if (s.includes('approved') || s.includes('released') || s.includes('healthy') || s.includes('success') || s.includes('signed')) return 'emerald';
  if (s.includes('pending') || s.includes('review') || s.includes('draft') || s.includes('listening') || s.includes('scheduled')) return 'amber';
  if (s.includes('rejected') || s.includes('error') || s.includes('failed') || s.includes('degraded') || s.includes('blocked')) return 'red';
  if (s.includes('frozen') || s.includes('locked') || s.includes('published')) return 'blue';
  return 'slate';
};
