import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Package, ListTree, Route as RouteIcon, Factory, ShoppingCart,
  ClipboardCheck, Calculator, KeyRound, LayoutGrid, CornerDownLeft,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import StatusChip from '../common/StatusChip.jsx';
import {
  canViewRealIngredient, canViewRealQuantity, canViewTokenRegistry,
} from '../../utils/security.js';

const GROUP_ICONS = {
  Pages: LayoutGrid,
  Materials: Package,
  'Bills of Material': ListTree,
  'Master Recipes': RouteIcon,
  Production: Factory,
  Procurement: ShoppingCart,
  'GRN & Quality': ClipboardCheck,
  Costing: Calculator,
  'Token Mappings': KeyRound,
};

const PAGE_LINKS = [
  { title: 'Dashboard', route: '/dashboard', keywords: 'control tower kpi overview home' },
  { title: 'Model A Flow', route: '/model-a-flow', keywords: 'portal creates sap executes swimlane adapter' },
  { title: 'Material Master', route: '/material-master', keywords: 'materials master data create' },
  { title: 'BOM / Formula', route: '/bom-formula', keywords: 'bill of material formula components builder' },
  { title: 'Master Recipe / Routing', route: '/master-recipe', keywords: 'operations work center sop routing' },
  { title: 'Quantity Factorization', route: '/factorization', keywords: 'factor ratio ea conversion engine' },
  { title: 'Token Mapping Registry', route: '/token-registry', keywords: 'tokens dummy mapping rotate lock' },
  { title: 'Procurement Control', route: '/procurement', keywords: 'mrp purchase requisition order vendor' },
  { title: 'GRN & Quality', route: '/grn-quality', keywords: 'goods receipt inspection lot invoice' },
  { title: 'Production Orders', route: '/production-orders', keywords: 'process order confirmation goods issue teco' },
  { title: 'Restricted Order Gate', route: '/release-gate', keywords: 'approval release gate checklist' },
  { title: 'Production Mirror', route: '/production-mirror', keywords: 'mirror portal sap coded view' },
  { title: 'Cost Estimate Cycle', route: '/cost-estimate', keywords: 'costing price finance estimate' },
  { title: 'Month-End Reconciliation', route: '/reconciliation', keywords: 'period close variance settlement copa' },
  { title: 'SAP Coded Preview', route: '/sap-preview', keywords: 'payload coded dummy preview' },
  { title: 'Excel Export Center', route: '/export-center', keywords: 'export excel xlsx leakage restricted download' },
  { title: 'Field Mapping', route: '/field-mapping', keywords: 'mapping rules reference visibility' },
  { title: 'Integration Monitor', route: '/integration-monitor', keywords: 'adapter events api integration suite' },
  { title: 'Audit Logs', route: '/audit-logs', keywords: 'audit access history sensitive denials' },
  { title: 'Settings', route: '/settings', keywords: 'users roles masking rules token policy reset' },
];

export default function GlobalSearch() {
  const { state, role, materialsById } = useApp();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  // Close on outside click.
  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // Role-aware search index. Built from SANITIZED values only — restricted
  // roles cannot discover real names/quantities through search.
  const index = useMemo(() => {
    const ing = canViewRealIngredient(role);
    const qty = canViewRealQuantity(role);
    const entries = [];
    const push = (group, title, subtitle, route, navState, status, extraKeywords = '') => {
      entries.push({
        group, title, subtitle, route, navState, status,
        haystack: `${title} ${subtitle} ${extraKeywords}`.toLowerCase(),
      });
    };
    const matName = (m) => (m ? (ing ? m.realName : m.sapDescription) : '—');
    const matCode = (m) => (m ? (ing ? m.realCode : m.sapCode) : '—');

    PAGE_LINKS.forEach((p) => push('Pages', p.title, 'Open module', p.route, undefined, null, p.keywords));

    state.materials.forEach((m) => push(
      'Materials', matName(m),
      `${matCode(m)} · ${m.sapCode} · ${m.type === 'FG' ? 'Finished Good' : 'Raw Material'} · Plant ${m.plant}`,
      '/material-master', { focusId: m.id }, m.status,
      `${m.sapCode} ${m.sapDescription} ${ing ? `${m.category} ${m.materialGroup}` : ''}`,
    ));

    state.boms.forEach((b) => push(
      'Bills of Material', b.bomNumber,
      `${matName(materialsById[b.fgMaterialId])} · ${b.version} · ${b.items.length} components`,
      '/bom-formula', { focusId: b.id }, b.status, 'bom bill of material formula',
    ));

    state.recipes.forEach((r) => push(
      'Master Recipes', r.recipeNumber,
      `${matName(materialsById[r.fgMaterialId])} · ${r.version} · ${r.operations.length} operations`,
      '/master-recipe', { focusId: r.id }, r.status, 'recipe routing',
    ));

    state.processOrders.forEach((o) => {
      const m = materialsById[o.fgMaterialId];
      push(
        'Production', o.orderNumber,
        `${matName(m)} · ${qty ? `${o.qty} ${o.uom}` : `${o.sapQty} ${o.sapUom}`} · gate: ${o.gateStatus}`,
        '/production-orders', { focusId: o.id }, o.status,
        `${o.plannedOrderNumber} process order planned`,
      );
    });

    state.purchaseRequisitions.forEach((pr) => push(
      'Procurement', pr.prNumber,
      `${matName(materialsById[pr.materialId])} · ${qty ? `${pr.qty} ${pr.uom}` : `${pr.sapQty} ${pr.sapUom}`} · ${pr.date}`,
      '/procurement', undefined, pr.status, 'purchase requisition pr',
    ));
    state.purchaseOrders.forEach((po) => push(
      'Procurement', po.poNumber,
      `${matName(materialsById[po.materialId])} · ${qty ? `${po.qty} ${po.uom}` : `${po.sapQty} ${po.sapUom}`} · ${po.date}`,
      '/procurement', undefined, po.sapStatus, `purchase order po ${po.prNumber}`,
    ));
    state.grns.forEach((g) => push(
      'GRN & Quality', g.grnNumber,
      `${matName(materialsById[g.materialId])} · mat. doc ${g.matDoc} · ${g.date}`,
      '/grn-quality', undefined, g.stockStatus, `goods receipt ${g.poNumber} ${g.inspectionLot}`,
    ));
    state.inspections.forEach((i) => push(
      'GRN & Quality', i.lotNumber,
      `${matName(materialsById[i.materialId])} · ${i.grnNumber}`,
      '/grn-quality', undefined, i.decision || i.result, 'inspection lot usage decision quality',
    ));
    state.invoices.forEach((inv) => push(
      'GRN & Quality', inv.invNumber,
      `${inv.poNumber} · FI ${inv.fiDoc} · ${inv.date}`,
      '/grn-quality', undefined, inv.status, 'supplier invoice payable',
    ));

    state.costEstimates.forEach((c) => push(
      'Costing', c.ceNumber,
      `${matName(materialsById[c.materialId])} · ${c.version} · lot ${c.lotSize} ${c.lotUom}`,
      '/cost-estimate', { focusId: c.id }, c.status, 'cost estimate costing',
    ));

    if (canViewTokenRegistry(role)) {
      state.tokenMappings.forEach((t) => push(
        'Token Mappings', t.dummySapMaterialCode,
        `${ing ? t.realMaterialName : t.dummyComponent} · ${t.factorType} · ${t.mappingStatus}`,
        '/token-registry', { q: t.dummySapMaterialCode }, t.lockStatus,
        `${t.dummyComponent} ${ing ? `${t.realMaterialCode} ${t.realComponent}` : ''} token mapping`,
      ));
    }
    return entries;
  }, [state, role, materialsById]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (query.length < 2) return [];
    const tokens = query.split(/\s+/);
    return index.filter((e) => tokens.every((t) => e.haystack.includes(t))).slice(0, 14);
  }, [q, index]);

  const grouped = useMemo(() => {
    const map = new Map();
    results.forEach((r) => {
      if (!map.has(r.group)) map.set(r.group, []);
      map.get(r.group).push(r);
    });
    return [...map.entries()];
  }, [results]);

  const go = (entry) => {
    nav(entry.route, entry.navState ? { state: entry.navState } : undefined);
    setQ('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur(); }
    if (e.key === 'Enter' && results[0]) go(results[0]);
  };

  const showPanel = open && q.trim().length >= 2;

  return (
    <div ref={boxRef} className="relative w-full min-w-[8rem]">
      <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search materials, orders, documents…"
        className="h-8 w-full rounded border border-shell-line bg-shell px-2 pl-8 text-[12px] text-white outline-none placeholder:text-slate-500 focus:border-sapblue"
      />
      {showPanel && (
        <div className="absolute right-0 top-full z-[70] mt-1.5 max-h-[70vh] w-[min(30rem,calc(100vw-5rem))] overflow-y-auto rounded-md border border-line bg-card shadow-2xl">
          {grouped.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <div className="text-[12.5px] font-medium text-ink">No results for “{q.trim()}”</div>
              <div className="mt-1 text-[11px] text-mut">
                Search runs on data sanitized for your role — restricted values are not discoverable.
              </div>
            </div>
          ) : (
            <>
              {grouped.map(([group, items]) => {
                const Icon = GROUP_ICONS[group] || LayoutGrid;
                return (
                  <div key={group}>
                    <div className="flex items-center gap-1.5 border-b border-line bg-page px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-mut">
                      <Icon size={11} /> {group}
                    </div>
                    {items.map((item, i) => (
                      <button
                        key={`${group}-${i}`}
                        type="button"
                        onClick={() => go(item)}
                        className="flex w-full items-center justify-between gap-3 border-b border-line/60 px-3 py-2 text-left hover:bg-info-bg/70"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[12.5px] font-semibold text-ink">{item.title}</div>
                          <div className="truncate text-[11px] text-mut">{item.subtitle}</div>
                        </div>
                        {item.status && <StatusChip status={item.status} />}
                      </button>
                    ))}
                  </div>
                );
              })}
              <div className="flex items-center gap-1.5 bg-page px-3 py-1.5 text-[10.5px] text-mut">
                <CornerDownLeft size={10} /> Enter opens the first result · Esc closes
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
