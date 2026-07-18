import { motion } from 'framer-motion';
import {
  LayoutDashboard, FlaskConical, Database, ShieldCheck, EyeOff, TrendingUp,
  FileBarChart2, ScrollText, Activity, ListChecks, BookOpen, ArrowRight, Sparkles,
  Workflow, Layers, KeyRound, Calculator,
} from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import StatCard from '../components/common/StatCard';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Timeline from '../components/common/Timeline';
import CategoryCard from '../components/common/CategoryCard';
import BenefitChip from '../components/common/BenefitChip';
import TrustBadge from '../components/common/TrustBadge';
import ThreeLaneArchitecture from '../components/process/ThreeLaneArchitecture';
import CostVarianceChart from '../components/charts/CostVarianceChart';
import RecipeStatusChart from '../components/charts/RecipeStatusChart';
import AccessLogChart from '../components/charts/AccessLogChart';
import ProcurementStatusChart from '../components/charts/ProcurementStatusChart';
import {
  KPI_DEFAULT, RECIPES, PROCUREMENT_DOCS, RECENT_ACTIVITY, MODEL_A_KPI,
  PRODUCT_CATEGORIES, FMCG_BENEFITS, TRUST_BADGES,
} from '../data/mockData';
import { getAuditLogs } from '../utils/audit';

const DEMO_FLOW = [
  'Open Executive Dashboard',
  'Show concept: Portal has real data, SAP has dummy data',
  'Switch role to R&D Authorized User',
  'Open Secure Recipe Master',
  'Open Masala Mix A and show real ingredients',
  'Submit recipe for review',
  'Switch to QA Authorized User and approve',
  'Switch to Finance Authorized User and approve costing',
  'Freeze recipe version',
  'Open Token Registry and generate dummy SAP tokens',
  'Open Publish to SAP and publish dummy material/BOM/recipe mock',
  'Switch to SAP Operations User and show only dummy data',
  'Open Procurement Control',
  'Simulate SAP PO release event',
  'Resolve dummy PO to real supplier PO in portal',
  'Open Restricted Order Gate',
  'Approve SAP process order release',
  'Open Production Mirror',
  'Mirror dummy SAP consumption into real portal ledger',
  'Open Cost Estimate Cycle',
  'Recalculate real cost and publish placeholder price',
  'Open Month-End Reconciliation',
  'Compare SAP variance vs portal expected variance',
  'Open Audit Logs',
  'Show every sensitive action logged',
];

export default function ExecutiveDashboard({ onNavigate, onShowDemoGuide }) {
  const logs = getAuditLogs();
  return (
    <div className="space-y-3">
      <PageHeader
        icon={LayoutDashboard}
        title="Executive Dashboard"
        subtitle="Confidential recipe protection platform · SAP S/4HANA Cloud · Mock environment"
        breadcrumb={[{ label: 'Home' }, { label: 'Executive Dashboard' }]}
        kpis={[
          { label: 'Recipes', value: KPI_DEFAULT.realRecipesProtected, tone: 'success' },
          { label: 'Dummy SAP',  value: KPI_DEFAULT.dummyMaterialsPublished, tone: 'info' },
          { label: 'Pending',    value: KPI_DEFAULT.restrictedOrdersPending, tone: 'warning' },
          { label: 'Leakage',    value: 0, tone: 'success' },
        ]}
        actions={
          <button
            onClick={onShowDemoGuide}
            className="inline-flex items-center gap-1.5 h-7 px-3 text-[12.5px] font-semibold transition-colors"
            style={{ background: '#0a6ed1', color: '#fff', border: '1px solid #0a6ed1' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#085caf')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#0a6ed1')}
          >
            <BookOpen className="w-3.5 h-3.5" /> Demo Guide
          </button>
        }
      />

      {/* Value-prop strip + trust pillars */}
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-3">
        <div className="sap-card p-3.5">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: 'var(--sap-info-bg)', color: 'var(--sap-info)', border: '1px solid var(--sap-info-border)' }}>Formula Shield</span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: 'var(--sap-bg-soft)', color: 'var(--sap-text-strong)', border: '1px solid var(--sap-border)' }}>FMCG · S/4HANA Cloud</span>
          </div>
          <h2 className="text-[17px] font-semibold leading-tight tracking-tight m-0" style={{ color: 'var(--sap-text-strong)' }}>
            Real recipe in the portal. Coded operations in SAP.
          </h2>
          <p className="text-[12.5px] mt-1 max-w-2xl leading-snug m-0" style={{ color: 'var(--sap-text-muted)' }}>
            Protect real recipes, factorize quantities, and run SAP with controlled dummy master data — built for premium food &amp; spice manufacturers.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {FMCG_BENEFITS.map((b) => (
              <BenefitChip key={b.label} icon={b.icon}>{b.label}</BenefitChip>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          {TRUST_BADGES.map((t) => (
            <TrustBadge key={t.title} icon={t.icon} title={t.title} desc={t.desc} />
          ))}
        </div>
      </div>

      {/* 3-LANE ARCHITECTURE — Portal / API Export / SAP */}
      <Card
        title="Model A Architecture — 3-Lane Cockpit"
        subtitle="Portal authors real master data · API/Export Layer factorizes + validates · SAP runs on coded data"
        icon={Workflow}
        actions={<button onClick={() => onNavigate('model-a-flow')} className="text-[11.5px] font-semibold inline-flex items-center gap-1" style={{ color: '#0a6ed1' }}>Open flow <ArrowRight className="w-3 h-3" /></button>}
      >
        <ThreeLaneArchitecture compact />
      </Card>

      {/* PRODUCT CATEGORY CARDS — protected recipe families */}
      <Card
        title="Protected Recipe Families"
        subtitle="Product categories under Formula Shield protection · dummy SAP publish status per family"
        icon={Layers}
        actions={<button onClick={() => onNavigate('recipe-master')} className="text-[11.5px] font-semibold inline-flex items-center gap-1" style={{ color: '#0a6ed1' }}>Browse vault <ArrowRight className="w-3 h-3" /></button>}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {PRODUCT_CATEGORIES.map((c) => (
            <CategoryCard key={c.id} category={c} onClick={() => onNavigate('recipe-master')} />
          ))}
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Real Recipes Protected" value={KPI_DEFAULT.realRecipesProtected} sub="Across 4 product lines" icon={FlaskConical} tone="emerald" trend={6} delay={0.02} />
        <StatCard label="Dummy SAP Materials" value={KPI_DEFAULT.dummyMaterialsPublished} sub="Published & locked" icon={Database} tone="blue" trend={4} delay={0.04} />
        <StatCard label="Restricted Orders Pending" value={KPI_DEFAULT.restrictedOrdersPending} sub="Need triple sign-off" icon={ShieldCheck} tone="amber" delay={0.06} />
        <StatCard label="Real Suppliers Hidden" value={KPI_DEFAULT.realSuppliersHidden} sub="From SAP operations view" icon={EyeOff} tone="purple" delay={0.08} />
        <StatCard label="Cost Variance Items" value={KPI_DEFAULT.costVarianceItems} sub="Under review" icon={TrendingUp} tone="amber" delay={0.1} />
        <StatCard label="Month-End Status" value={KPI_DEFAULT.monthEndStatus} icon={FileBarChart2} tone="blue" delay={0.12} />
        <StatCard label="Audit Events Today" value={KPI_DEFAULT.auditEventsToday} sub="9 sensitive accesses" icon={ScrollText} tone="purple" delay={0.14} />
        <StatCard label="SAP Sync Status" value={KPI_DEFAULT.sapSyncStatus} sub="All channels operational" icon={Activity} tone="emerald" delay={0.16} />
      </div>

      {/* Model A Flow KPI band */}
      <Card
        title="Model A Flow — Portal Creates, SAP Executes"
        subtitle="End-to-end master data authoring in portal · sanitized dummy payload to SAP"
        icon={Workflow}
        actions={<button onClick={() => onNavigate('model-a-flow')} className="text-[11.5px] font-semibold inline-flex items-center gap-1" style={{ color: '#0a6ed1', background: 'transparent', border: 0 }}>Open flow <ArrowRight className="w-3 h-3" /></button>}
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Portal Materials Created" value={MODEL_A_KPI.portalMaterialsCreated} icon={FlaskConical} tone="blue" delay={0.02} />
          <StatCard label="BOMs Created in Portal" value={MODEL_A_KPI.bomsCreatedInPortal} icon={Layers} tone="emerald" delay={0.04} />
          <StatCard label="Routings / Master Recipes" value={MODEL_A_KPI.routingsCreatedInPortal} icon={ListChecks} tone="purple" delay={0.06} />
          <StatCard label="Dummy SAP Materials Published" value={MODEL_A_KPI.dummySapMaterialsPublished} icon={Database} tone="blue" delay={0.08} />
          <StatCard label="Factorized BOM Components" value={MODEL_A_KPI.factorizedBomComponents} icon={Calculator} tone="amber" delay={0.1} />
          <StatCard label="Active Token Mappings" value={MODEL_A_KPI.activeTokenMappings} icon={KeyRound} tone="purple" delay={0.12} />
          <StatCard label="Approval Pending" value={MODEL_A_KPI.approvalPending} icon={ShieldCheck} tone="amber" delay={0.14} />
          <StatCard label="SAP Leakage Risk" value={MODEL_A_KPI.sapLeakageRisk} sub="Continuous scan" icon={ShieldCheck} tone="emerald" delay={0.16} />
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-3">
        <Card title="Real cost trend (5 mo)" subtitle="Source: portal invoice ledger" className="lg:col-span-2">
          <CostVarianceChart />
        </Card>
        <Card title="Recipe Status Distribution" subtitle="6 active recipes">
          <RecipeStatusChart recipes={RECIPES} />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        <Card title="Sensitive data access by role" subtitle="Last 17 audit events">
          <AccessLogChart logs={logs} />
        </Card>
        <Card title="Procurement document status" subtitle="Portal-side state of dummy POs">
          <ProcurementStatusChart docs={PROCUREMENT_DOCS} />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        <Card title="Recent activity" subtitle="What's happening across portal & SAP">
          <Timeline items={RECENT_ACTIVITY.map((a) => ({ ts: a.ts, title: a.text, sub: a.user }))} />
        </Card>
        <Card title="Boss Demo Flow" subtitle="25-step walkthrough" icon={ListChecks} actions={<button onClick={onShowDemoGuide} className="text-[11px] font-semibold inline-flex items-center gap-1" style={{ color: '#0a6ed1', background: 'transparent', border: 0 }}>Open <ArrowRight className="w-3 h-3" /></button>}>
          <ol className="space-y-1 max-h-72 overflow-y-auto pr-1">
            {DEMO_FLOW.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-[12px]" style={{ color: 'var(--sap-text)' }}>
                <span
                  className="w-5 h-5 text-[10px] font-bold flex items-center justify-center shrink-0"
                  style={{ background: 'var(--sap-info-bg)', color: 'var(--sap-info)', border: '1px solid var(--sap-info-border)' }}
                >{i + 1}</span>
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <QuickLink label="Open Recipe Master" onClick={() => onNavigate('recipe-master')} />
        <QuickLink label="GRN + Quality Flow" onClick={() => onNavigate('grn-quality')} />
        <QuickLink label="Excel Export Center" onClick={() => onNavigate('export-center')} />
        <QuickLink label="Audit & Access Logs" onClick={() => onNavigate('audit')} />
      </div>
    </div>
  );
}

function QuickLink({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-left px-3 py-2.5 sap-tile transition-all"
    >
      <p className="text-[13px] font-semibold m-0" style={{ color: 'var(--sap-text-strong)' }}>{label}</p>
      <p className="text-[11px] mt-0.5 flex items-center gap-1 m-0" style={{ color: '#0a6ed1' }}>Go to module <ArrowRight className="w-3 h-3" /></p>
    </button>
  );
}
