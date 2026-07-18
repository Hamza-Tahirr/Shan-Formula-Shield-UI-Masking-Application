import { useState, useRef, useEffect } from 'react';
import { ChevronDown, BookOpen, Search, Bell, HelpCircle, Settings, Grid3X3 } from 'lucide-react';
import { USERS } from '../../data/mockData';

export default function Topbar({ currentUser, onUserChange, onShowDemoGuide, pendingAlerts = 0, environment = 'S4HC-Q (Mock)' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <header
      className="fixed top-0 left-0 right-0 h-11 z-30 flex items-center px-2"
      style={{ background: 'var(--sap-shell-bg)', color: 'var(--sap-shell-text)' }}
    >
      {/* App finder (SAP shell launchpad icon) */}
      <ShellIconBtn icon={Grid3X3} title="App Finder" />

      {/* Brand block */}
      <div className="flex items-baseline gap-1.5 pl-2 pr-3 ml-1" style={{ borderRight: '1px solid #4a6075' }}>
        <span className="text-[13.5px] font-semibold tracking-tight leading-none">Formula Shield</span>
        <span className="text-[11.5px] leading-none" style={{ color: 'rgba(255,255,255,0.7)' }}>Confidential Recipe Cockpit</span>
      </div>

      {/* Central search */}
      <div className="hidden md:flex items-center gap-1.5 px-2 ml-3 w-[340px] h-7"
           style={{ background: '#4a6075', border: '1px solid #5a7186' }}>
        <Search className="w-3.5 h-3.5 opacity-70 shrink-0" />
        <input
          placeholder="Search apps, recipes, tokens, orders…"
          className="flex-1 bg-transparent text-[12.5px] outline-none min-w-0"
          style={{ color: '#fff', border: 'none', padding: 0, boxShadow: 'none' }}
        />
      </div>

      <div className="flex-1" />

      <span
        className="hidden sm:inline-flex items-center text-[11px] px-2 h-6 mr-1.5 font-semibold leading-none"
        style={{ background: '#4a6075', color: '#fff' }}
      >
        {environment}
      </span>

      <button
        onClick={onShowDemoGuide}
        className="hidden md:inline-flex items-center gap-1.5 px-2.5 h-7 text-[12px] mr-0.5 transition-colors"
        style={{ background: 'transparent', color: 'rgba(255,255,255,0.95)' }}
        onMouseEnter={(e) => (e.currentTarget.style.background = '#4a6075')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        title="Demo guide"
      >
        <BookOpen className="w-3.5 h-3.5" />
        <span>Demo</span>
      </button>

      <ShellIconBtn icon={Bell} badge={pendingAlerts} title="Alerts" />
      <ShellIconBtn icon={HelpCircle} title="Help" />
      <ShellIconBtn icon={Settings} title="Settings" />

      {/* User switcher */}
      <div ref={ref} className="relative ml-0.5">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 pl-1.5 pr-2 h-7 transition-colors"
          style={{ background: open ? '#4a6075' : 'transparent' }}
          onMouseEnter={(e) => { if (!open) e.currentTarget.style.background = '#4a6075'; }}
          onMouseLeave={(e) => { if (!open) e.currentTarget.style.background = 'transparent'; }}
        >
          <div
            className="w-6 h-6 flex items-center justify-center text-[10.5px] font-bold shrink-0"
            style={{ background: '#0a6ed1', color: '#fff', borderRadius: '50%' }}
          >
            {currentUser.initials}
          </div>
          <div className="text-left leading-tight min-w-0 hidden lg:block">
            <p className="text-[11.5px] font-semibold truncate leading-tight m-0" style={{ color: '#fff' }}>{currentUser.name}</p>
            <p className="text-[10px] truncate leading-tight m-0" style={{ color: 'rgba(255,255,255,0.7)' }}>{currentUser.role}</p>
          </div>
          <ChevronDown className="w-3 h-3 opacity-80 shrink-0" />
        </button>

        {open && (
          <div
            className="absolute right-0 top-full w-80 z-50 py-1"
            style={{ background: 'var(--sap-card)', border: '1px solid var(--sap-border)', boxShadow: '0 4px 12px rgba(0,0,0,0.14)', color: 'var(--sap-text)', marginTop: '4px' }}
          >
            <p className="text-[10px] uppercase tracking-wider px-3 py-1.5 font-semibold" style={{ color: 'var(--sap-text-muted)', borderBottom: '1px solid var(--sap-divider)' }}>Switch Role</p>
            <div className="max-h-80 overflow-y-auto">
              {USERS.map((u) => {
                const active = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => { onUserChange(u); setOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left transition-colors"
                    style={{ background: active ? 'var(--sap-info-bg)' : 'transparent', borderLeft: active ? '3px solid var(--sap-info)' : '3px solid transparent' }}
                    onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'var(--sap-bg-soft)'; }}
                    onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <div
                      className="w-7 h-7 flex items-center justify-center text-[11px] font-bold"
                      style={{ background: active ? '#0a6ed1' : '#5a7186', color: '#fff', borderRadius: '50%' }}
                    >
                      {u.initials}
                    </div>
                    <div className="flex-1 leading-tight">
                      <p className="text-[12.5px] font-medium m-0" style={{ color: 'var(--sap-text-strong)' }}>{u.name}</p>
                      <p className="text-[10.5px] m-0" style={{ color: 'var(--sap-text-muted)' }}>{u.role}</p>
                    </div>
                    {active && <span className="text-[10px] font-semibold" style={{ color: 'var(--sap-success)' }}>Active</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function ShellIconBtn({ icon: Icon, badge, title }) {
  return (
    <button
      className="relative inline-flex items-center justify-center w-7 h-7 transition-colors"
      style={{ background: 'transparent', color: 'rgba(255,255,255,0.95)' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#4a6075')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      title={title}
    >
      <Icon className="w-4 h-4" />
      {badge > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 text-[9px] font-bold flex items-center justify-center"
          style={{ background: '#bb0000', color: '#fff', borderRadius: '50%' }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
