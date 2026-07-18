import { USERS } from '../../data/mockData';

export default function RoleSwitcher({ currentUser, onChange, compact = false }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${compact ? '' : 'p-2 rounded-lg bg-slate-900/60 border border-slate-800'}`}>
      {USERS.map((u) => {
        const active = u.id === currentUser.id;
        return (
          <button
            key={u.id}
            onClick={() => onChange(u)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              active ? 'bg-blue-600 text-white shadow' : 'bg-slate-800/60 text-slate-300 hover:bg-slate-700/70'
            }`}
            title={u.name}
          >
            {u.role.replace(' Authorized User', '').replace(' User', '')}
          </button>
        );
      })}
    </div>
  );
}
