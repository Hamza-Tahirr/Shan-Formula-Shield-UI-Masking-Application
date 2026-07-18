import {
  LayoutDashboard, FlaskConical, KeyRound, UploadCloud, ShoppingCart,
  ShieldCheck, Factory, Calculator, FileBarChart2, FileText, ScrollText,
  Plug, Settings as SettingsIcon, Workflow, Truck, FileSpreadsheet,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard',       label: 'Executive Dashboard',      icon: LayoutDashboard, section: 'Overview' },
  { id: 'model-a-flow',    label: 'Model A · 3-Lane Flow',    icon: Workflow,        section: 'Overview' },
  { id: 'recipe-master',   label: 'Portal Master Data',       icon: FlaskConical,    section: 'Portal' },
  { id: 'token-registry',  label: 'Token Mapping Registry',   icon: KeyRound,        section: 'Portal' },
  { id: 'supplier-mapping',label: 'Dummy Supplier Mapping',   icon: Truck,           section: 'Portal' },
  { id: 'publish',         label: 'SAP Coded Preview',        icon: UploadCloud,     section: 'API / Export Layer' },
  { id: 'export-center',   label: 'Excel Export Center',      icon: FileSpreadsheet, section: 'API / Export Layer' },
  { id: 'procurement',     label: 'Purchase Cycle',           icon: ShoppingCart,    section: 'SAP Operations' },
  { id: 'grn-quality',     label: 'GRN + Quality Flow',       icon: Truck,           section: 'SAP Operations' },
  { id: 'order-gate',      label: 'Process Order Gate',       icon: ShieldCheck,     section: 'SAP Operations' },
  { id: 'production',      label: 'Production Mirror',        icon: Factory,         section: 'SAP Operations' },
  { id: 'cost-cycle',      label: 'Cost Estimate Cycle',      icon: Calculator,      section: 'Finance' },
  { id: 'reconciliation',  label: 'Month-End Reconciliation', icon: FileBarChart2,   section: 'Finance' },
  { id: 'documents',       label: 'Document Generator',       icon: FileText,        section: 'Finance' },
  { id: 'audit',           label: 'Audit Logs',               icon: ScrollText,      section: 'Governance' },
  { id: 'integration',     label: 'Integration Monitor',      icon: Plug,            section: 'Governance' },
  { id: 'settings',        label: 'Settings',                 icon: SettingsIcon,    section: 'Governance' },
];

export default function Sidebar({ currentPage, onNavigate, badges = {} }) {
  return (
    <aside
      className="fixed left-0 top-11 bottom-0 w-60 z-20 flex flex-col"
      style={{ background: '#ffffff', borderRight: '1px solid var(--sap-border)' }}
    >
      <nav className="flex-1 overflow-y-auto py-1">
        {(() => {
          let lastSection = null;
          return NAV_ITEMS.map(({ id, label, icon: Icon, section }) => {
            const active = currentPage === id;
            const badge = badges[id];
            const showHeader = section && section !== lastSection;
            lastSection = section;
            return (
              <div key={id}>
                {showHeader && (
                  <p
                    className="px-3 pt-2.5 pb-1 text-[10px] uppercase tracking-[0.06em] font-semibold m-0"
                    style={{ color: 'var(--sap-text-muted)' }}
                  >
                    {section}
                  </p>
                )}
                <button
                  onClick={() => onNavigate(id)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-[12.5px] leading-tight transition-colors"
                  style={{
                    background: active ? 'var(--sap-info-bg)' : 'transparent',
                    borderLeft: active ? '3px solid var(--sap-shell-accent)' : '3px solid transparent',
                    paddingLeft: active ? '9px' : '12px',
                    color: active ? 'var(--sap-shell-accent)' : 'var(--sap-text)',
                    fontWeight: active ? 600 : 400,
                  }}
                  onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'var(--sap-bg-soft)'; }}
                  onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                >
                  <Icon
                    className="w-4 h-4 shrink-0"
                    strokeWidth={1.8}
                    style={{ color: active ? 'var(--sap-shell-accent)' : 'var(--sap-text-muted)' }}
                  />
                  <span className="flex-1 truncate">{label}</span>
                  {badge ? (
                    <span
                      className="px-1.5 text-[10px] font-bold leading-[16px] shrink-0"
                      style={{ background: '#bb0000', color: '#fff' }}
                    >
                      {badge}
                    </span>
                  ) : null}
                </button>
              </div>
            );
          });
        })()}
      </nav>
      <div
        className="px-3 py-2 flex items-center justify-between"
        style={{ borderTop: '1px solid var(--sap-border)', background: 'var(--sap-bg-soft)' }}
      >
        <div>
          <p className="text-[9.5px] uppercase tracking-wider font-semibold m-0" style={{ color: 'var(--sap-text-muted)' }}>Environment</p>
          <p className="text-[11.5px] font-semibold m-0" style={{ color: 'var(--sap-text-strong)' }}>S4HC-Q · Mock</p>
        </div>
        <span className="sap-os sap-os-success">Healthy</span>
      </div>
    </aside>
  );
}
