import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, GitBranch, Package, ListTree, Route, KeyRound, Sigma,
  ShoppingCart, ClipboardCheck, Factory, ShieldCheck, Copy,
  Calculator, Scale, FileSpreadsheet, Table2, Activity,
  ScrollText, Settings as SettingsIcon, ShieldHalf,
} from 'lucide-react';

const GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/model-a-flow', label: 'Model A Flow', icon: GitBranch },
    ],
  },
  {
    label: 'Master Data',
    items: [
      { to: '/material-master', label: 'Material Master', icon: Package },
      { to: '/bom-formula', label: 'BOM / Formula', icon: ListTree },
      { to: '/master-recipe', label: 'Master Recipe / Routing', icon: Route },
      { to: '/factorization', label: 'Quantity Factorization', icon: Sigma },
      { to: '/token-registry', label: 'Token Mapping Registry', icon: KeyRound },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/procurement', label: 'Procurement Control', icon: ShoppingCart },
      { to: '/grn-quality', label: 'GRN & Quality', icon: ClipboardCheck },
      { to: '/production-orders', label: 'Production Orders', icon: Factory },
      { to: '/release-gate', label: 'Restricted Order Gate', icon: ShieldCheck },
      { to: '/production-mirror', label: 'Production Mirror', icon: Copy },
    ],
  },
  {
    label: 'Finance & Closing',
    items: [
      { to: '/cost-estimate', label: 'Cost Estimate Cycle', icon: Calculator },
      { to: '/reconciliation', label: 'Month-End Reconciliation', icon: Scale },
    ],
  },
  {
    label: 'Integration',
    items: [
      { to: '/sap-preview', label: 'SAP Coded Preview', icon: Table2 },
      { to: '/export-center', label: 'Excel Export Center', icon: FileSpreadsheet },
      { to: '/field-mapping', label: 'Field Mapping', icon: GitBranch },
      { to: '/integration-monitor', label: 'Integration Monitor', icon: Activity },
    ],
  },
  {
    label: 'Governance',
    items: [
      { to: '/audit-logs', label: 'Audit Logs', icon: ScrollText },
      { to: '/settings', label: 'Settings', icon: SettingsIcon },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="dark-scroll flex w-60 shrink-0 flex-col overflow-y-auto border-r border-shell-line bg-shell">
      <div className="flex items-center gap-2.5 border-b border-shell-line px-4 py-3.5">
        <div className="flex h-8 w-8 items-center justify-center rounded bg-sapblue">
          <ShieldHalf size={17} className="text-white" />
        </div>
        <div className="leading-tight">
          <div className="text-[13px] font-semibold text-white">Formula Shield ERP</div>
          <div className="text-[10px] text-slate-400">SAP-Safe Control Tower</div>
        </div>
      </div>
      <nav className="flex-1 px-2 py-3">
        {GROUPS.map((group) => (
          <div key={group.label} className="mb-3">
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              {group.label}
            </div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `mb-0.5 flex items-center gap-2.5 rounded px-2 py-[7px] text-[12.5px] transition-colors ${
                    isActive
                      ? 'border-l-2 border-sapblue bg-shell-hover font-semibold text-white'
                      : 'border-l-2 border-transparent text-slate-300 hover:bg-shell-hover hover:text-white'
                  }`
                }
              >
                <item.icon size={15} className="shrink-0 opacity-80" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-shell-line px-4 py-3 text-[10px] leading-4 text-slate-500">
        Portal Creates · SAP Executes
        <br />Real recipe stays protected.
      </div>
    </aside>
  );
}
