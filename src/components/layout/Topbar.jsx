import { Bell, CircleHelp, PlugZap } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { ROLE_LABELS } from '../../utils/security.js';
import GlobalSearch from './GlobalSearch.jsx';

const ROLE_TONES = {
  ADMIN: 'bg-sapblue',
  RND: 'bg-ok',
  QA: 'bg-teal-600',
  FIN: 'bg-indigo-600',
  SAP_OPS: 'bg-slate-500',
  AUDITOR: 'bg-amberacc',
};

export default function Topbar() {
  const { role, setRole, currentUser, showToast } = useApp();

  const onRoleChange = (e) => {
    const next = e.target.value;
    setRole(next);
    showToast(`Session switched to ${ROLE_LABELS[next]} — data re-sanitized for this role.`, 'info');
  };

  const initials = currentUser.name.split(' ').map((w) => w[0]).slice(0, 2).join('');

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-shell-line bg-shell-deep px-3 md:gap-3 md:px-4">
      {/* Context title — only when there is comfortable room */}
      <div className="hidden min-w-0 shrink items-center gap-2 text-[12px] text-slate-300 xl:flex">
        <span className="whitespace-nowrap font-semibold text-white">Control Tower</span>
        <span className="text-slate-500">·</span>
        <span className="truncate">Secure Recipe & Tokenized Operations</span>
      </div>

      {/* Right cluster — flexible, shrinks gracefully instead of clipping */}
      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 md:gap-3">
        {/* Search — flexible width */}
        <div className="hidden min-w-0 max-w-72 flex-1 sm:block">
          <GlobalSearch />
        </div>

        {/* Mock-mode badge — full text only on wide screens */}
        <span
          title="Mock mode — SAP not connected"
          className="inline-flex shrink-0 items-center gap-1.5 rounded border border-amberacc/50 bg-amberacc/10 px-2 py-1 text-[10.5px] font-semibold text-amber-300"
        >
          <PlugZap size={12} />
          <span className="hidden 2xl:inline whitespace-nowrap">MOCK MODE · SAP NOT CONNECTED</span>
          <span className="hidden sm:inline 2xl:hidden">MOCK</span>
        </span>

        {/* Role switcher */}
        <div className="flex min-w-0 shrink items-center gap-1.5">
          <label className="hidden shrink-0 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 lg:block">
            Role
          </label>
          <select
            value={role}
            onChange={onRoleChange}
            title={ROLE_LABELS[role]}
            className="h-8 w-full min-w-[6.5rem] max-w-[11.5rem] rounded border border-shell-line bg-shell px-1.5 text-[12px] font-medium text-white outline-none focus:border-sapblue md:px-2"
          >
            {Object.entries(ROLE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <button type="button" className="hidden shrink-0 rounded p-1.5 text-slate-400 hover:bg-shell-hover hover:text-white md:block" aria-label="Notifications">
          <Bell size={15} />
        </button>
        <button type="button" className="hidden shrink-0 rounded p-1.5 text-slate-400 hover:bg-shell-hover hover:text-white xl:block" aria-label="Help">
          <CircleHelp size={15} />
        </button>

        {/* User */}
        <div className="flex shrink-0 items-center gap-2 border-l border-shell-line pl-2 md:pl-3">
          <div
            title={`${currentUser.name} · ${currentUser.roleLabel}`}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${ROLE_TONES[role]}`}
          >
            {initials}
          </div>
          <div className="hidden min-w-0 leading-tight 2xl:block">
            <div className="truncate text-[12px] font-semibold text-white">{currentUser.name}</div>
            <div className="truncate text-[10px] text-slate-400">{currentUser.roleLabel}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
