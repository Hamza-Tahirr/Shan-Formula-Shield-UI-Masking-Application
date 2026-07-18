import PptxGenJS from 'pptxgenjs';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';
pptx.title = 'Formula Shield - Executive Overview';

// ── Brand colors ─────────────────────────────────────────────
const C = {
  bg:        '020617',  // slate-950
  card:      '0f172a',  // slate-900
  border:    '1e293b',  // slate-800
  blue:      '3b82f6',
  blueDark:  '1e40af',
  blueLight: '93c5fd',
  emerald:   '10b981',
  red:       'ef4444',
  yellow:    'eab308',
  purple:    'a855f7',
  white:     'ffffff',
  slate300:  'cbd5e1',
  slate400:  '94a3b8',
  slate500:  '64748b',
};

// ── Helpers ───────────────────────────────────────────────────
const slide = () => {
  const s = pptx.addSlide();
  s.background = { color: C.bg };
  return s;
};

const heading = (s, text, y = 0.35, size = 28, color = C.white) => {
  s.addText(text, { x: 0.5, y, w: 12.3, h: 0.55, fontSize: size, bold: true, color, fontFace: 'Segoe UI' });
};

const sub = (s, text, y, size = 13, color = C.slate400) => {
  s.addText(text, { x: 0.5, y, w: 12.3, h: 0.35, fontSize: size, color, fontFace: 'Segoe UI' });
};

const card = (s, x, y, w, h, fillColor = C.card) => {
  s.addShape(pptx.ShapeType.roundRect, { x, y, w, h, fill: { color: fillColor }, line: { color: C.border, width: 1 }, rectRadius: 0.08 });
};

const badge = (s, text, x, y, bgColor, textColor = C.white) => {
  s.addShape(pptx.ShapeType.roundRect, { x, y, w: 1.6, h: 0.28, fill: { color: bgColor }, line: { color: bgColor, width: 0 }, rectRadius: 0.14 });
  s.addText(text, { x, y: y + 0.02, w: 1.6, h: 0.24, fontSize: 9, bold: true, color: textColor, align: 'center', fontFace: 'Segoe UI' });
};

const divider = (s, y) => {
  s.addShape(pptx.ShapeType.line, { x: 0.5, y, w: 12.3, h: 0, line: { color: C.border, width: 1 } });
};

// ════════════════════════════════════════════════════════════
// SLIDE 1 — TITLE
// ════════════════════════════════════════════════════════════
{
  const s = slide();

  // left gradient bar
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: C.blue } });

  // Shield icon area
  s.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 1.5, w: 1.1, h: 1.1, fill: { color: '1e3a5f' }, line: { color: C.blue, width: 2 }, rectRadius: 0.15 });
  s.addText('🔒', { x: 0.55, y: 1.62, w: 1.1, h: 0.9, fontSize: 32, align: 'center' });

  s.addText('Formula Shield', { x: 0.5, y: 2.8, w: 8, h: 0.9, fontSize: 52, bold: true, color: C.white, fontFace: 'Segoe UI' });
  s.addText('Confidential Recipe Protection & Controlled Production Platform', { x: 0.5, y: 3.72, w: 9, h: 0.5, fontSize: 17, color: C.blueLight, fontFace: 'Segoe UI' });

  divider(s, 4.4);

  s.addText('Enterprise-grade formula protection with role-based access, approval workflows, and complete audit trails', {
    x: 0.5, y: 4.55, w: 9, h: 0.5, fontSize: 13, color: C.slate400, fontFace: 'Segoe UI',
  });

  // right side stats
  const stats = [
    { label: '24', sub: 'Total Recipes', color: C.blue },
    { label: '17', sub: 'Protected Formulas', color: C.purple },
    { label: '100%', sub: 'Audit Coverage', color: C.emerald },
  ];
  stats.forEach((st, i) => {
    const x = 10.2;
    const y = 1.5 + i * 1.7;
    card(s, x, y, 2.8, 1.4);
    s.addText(st.label, { x, y: y + 0.15, w: 2.8, h: 0.65, fontSize: 36, bold: true, color: st.color, align: 'center', fontFace: 'Segoe UI' });
    s.addText(st.sub, { x, y: y + 0.8, w: 2.8, h: 0.3, fontSize: 10, color: C.slate400, align: 'center', fontFace: 'Segoe UI' });
  });

  s.addText('CONFIDENTIAL · EXECUTIVE OVERVIEW · 2026', { x: 0.5, y: 6.9, w: 12.3, h: 0.3, fontSize: 9, color: C.slate500, align: 'center', fontFace: 'Segoe UI' });
}

// ════════════════════════════════════════════════════════════
// SLIDE 2 — THE PROBLEM
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'The Problem We Solve', 0.35, 26);
  sub(s, 'Food, pharma & chemical companies lose competitive advantage when formula secrets leak during production', 0.85, 12);
  divider(s, 1.25);

  const problems = [
    { icon: '👁️', title: 'Operators See Too Much', desc: 'Production staff can view critical secret ingredients, ratios, and supplier details they don\'t need — creating IP leakage risk.' },
    { icon: '📋', title: 'No Approval Trail', desc: 'When sensitive data is accessed, there is no structured approval process or timestamped record of who saw what and why.' },
    { icon: '🔗', title: 'Disconnected from ERP', desc: 'Formula data and SAP/ERP production orders are managed in silos — no controlled, role-aware integration layer exists.' },
    { icon: '⚠️', title: 'No Risk Intelligence', desc: 'Formula changes, substitutions, and batch scaling happen without automated allergen, compliance, or IP similarity checks.' },
  ];

  problems.forEach((p, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 6.5;
    const y = 1.5 + row * 2.5;
    card(s, x, y, 6.1, 2.2);
    s.addText(p.icon, { x: x + 0.2, y: y + 0.2, w: 0.7, h: 0.7, fontSize: 28, align: 'center' });
    s.addText(p.title, { x: x + 1.0, y: y + 0.2, w: 4.9, h: 0.4, fontSize: 14, bold: true, color: C.red, fontFace: 'Segoe UI' });
    s.addText(p.desc, { x: x + 0.2, y: y + 0.75, w: 5.7, h: 1.2, fontSize: 11, color: C.slate300, fontFace: 'Segoe UI', wrap: true });
  });

  s.addText('These gaps expose proprietary formulas, create compliance risk, and undermine years of R&D investment.', {
    x: 0.5, y: 6.8, w: 12.3, h: 0.35, fontSize: 11, color: C.yellow, align: 'center', bold: true, fontFace: 'Segoe UI',
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 3 — THE SOLUTION
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'Formula Shield — The Solution', 0.35, 26);
  sub(s, 'One platform that protects, controls, and audits every interaction with your proprietary formulas', 0.85, 12);
  divider(s, 1.25);

  const pillars = [
    { icon: '🔐', title: 'Role-Based\nData Masking', desc: 'Secret ingredients auto-alias to "Ingredient B/C" for operators. Quantities masked. Only R&D & Admin see full data.', color: C.blue },
    { icon: '✅', title: 'Reveal\nApproval Workflow', desc: 'Operators request reveal → QA Manager approves/rejects → Limited time-bound reveal → Fully logged.', color: C.emerald },
    { icon: '📜', title: 'Complete\nAudit Trail', desc: 'Every view, request, approval, step completion, and rule change is timestamped and exportable for compliance.', color: C.purple },
    { icon: '🏭', title: 'SAP/ERP\nIntegration', desc: 'Material Master, BOM, Production Orders, and Batch Management sync — with masking enforced at the API layer.', color: C.yellow },
    { icon: '🤖', title: 'AI Risk\nChecker', desc: 'Automated allergen, IP similarity, cost, quality, and compliance risk analysis before formula changes go to production.', color: C.red },
    { icon: '⚙️', title: 'Rules\nEngine', desc: 'Admin-managed masking rules define exactly which fields, which roles, and which conditions trigger data protection.', color: C.slate300 },
  ];

  pillars.forEach((p, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.5 + col * 4.3;
    const y = 1.5 + row * 2.5;
    card(s, x, y, 3.9, 2.2);
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.2, y: y + 0.2, w: 0.6, h: 0.6, fill: { color: '1e293b' }, line: { color: p.color, width: 1 }, rectRadius: 0.08 });
    s.addText(p.icon, { x: x + 0.2, y: y + 0.2, w: 0.6, h: 0.6, fontSize: 20, align: 'center' });
    s.addText(p.title, { x: x + 0.9, y: y + 0.22, w: 2.8, h: 0.55, fontSize: 12, bold: true, color: p.color, fontFace: 'Segoe UI' });
    s.addText(p.desc, { x: x + 0.2, y: y + 0.9, w: 3.5, h: 1.15, fontSize: 10, color: C.slate300, fontFace: 'Segoe UI', wrap: true });
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 4 — ROLE-BASED MASKING
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'Role-Based Data Masking in Action', 0.35, 26);
  sub(s, 'Same formula — completely different view depending on who is logged in', 0.85, 12);
  divider(s, 1.25);

  // Table header
  const cols = ['Ingredient', 'R&D Manager', 'Production Operator', 'QA Manager', 'Auditor'];
  const colX = [0.5, 3.2, 5.8, 8.4, 10.8];
  const colW = [2.6, 2.5, 2.5, 2.3, 2.3];

  // Header row
  s.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.4, w: 12.3, h: 0.42, fill: { color: '1e3a5f' }, line: { color: C.blue, width: 0 } });
  cols.forEach((c, i) => {
    s.addText(c, { x: colX[i], y: 1.45, w: colW[i], h: 0.32, fontSize: 10, bold: true, color: C.blueLight, fontFace: 'Segoe UI', align: i === 0 ? 'left' : 'center' });
  });

  const rows = [
    { ing: 'Red Chili Powder', rnd: '120 KG ✓', op: '120 KG ✓', qa: '120 KG ✓', aud: '120 KG ✓', secret: false },
    { ing: 'Coriander Powder', rnd: '80 KG ✓', op: '80 KG ✓', qa: '80 KG ✓', aud: '80 KG ✓', secret: false },
    { ing: 'Secret Spice Blend X7', rnd: '32.5 KG ✓', op: 'Ingredient B / ••••••', qa: 'Ingredient B / ••••', aud: 'Protected Component', secret: true },
    { ing: 'Stabilizer Q4', rnd: '4.2 KG ✓', op: 'Ingredient C / ••••••', qa: '4.2 KG (partial)', aud: 'Protected Component', secret: true },
    { ing: 'Salt', rnd: '18 KG ✓', op: '18 KG ✓', qa: '18 KG ✓', aud: '18 KG ✓', secret: false },
    { ing: 'Anti-caking Agent ACA-3', rnd: '2 KG ✓', op: 'Restricted / ••••••', qa: 'Restricted Additive', aud: 'Protected Component', secret: true },
  ];

  rows.forEach((r, i) => {
    const y = 1.85 + i * 0.72;
    const fill = i % 2 === 0 ? '0f172a' : '111827';
    s.addShape(pptx.ShapeType.rect, { x: 0.5, y, w: 12.3, h: 0.68, fill: { color: fill }, line: { color: C.border, width: 0 } });

    const vals = [r.ing, r.rnd, r.op, r.qa, r.aud];
    vals.forEach((v, ci) => {
      const isMasked = ci > 0 && r.secret && ci !== 1;
      const isSecret = ci === 0 && r.secret;
      s.addText(v, {
        x: colX[ci], y: y + 0.08, w: colW[ci], h: 0.52,
        fontSize: 9.5,
        color: ci === 0 ? (r.secret ? C.yellow : C.slate300) : isMasked ? C.slate500 : C.emerald,
        bold: ci === 0 && r.secret,
        fontFace: 'Segoe UI',
        align: ci === 0 ? 'left' : 'center',
        italic: isMasked,
      });
    });
  });

  // Legend
  s.addText('● Green = Full access  ● Yellow = Protected ingredient  ● Grey/Italic = Masked by policy', {
    x: 0.5, y: 6.75, w: 12.3, h: 0.35, fontSize: 9, color: C.slate500, align: 'center', fontFace: 'Segoe UI',
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 5 — REVEAL WORKFLOW
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'Controlled Reveal Workflow', 0.35, 26);
  sub(s, 'When an operator needs access to protected data — a structured, audited approval process kicks in', 0.85, 12);
  divider(s, 1.25);

  const steps = [
    { n: '1', icon: '👤', role: 'Production Operator', action: 'Requests Reveal', detail: 'Selects masked field → chooses reason\n(e.g. "Production deviation") → submits', color: C.yellow },
    { n: '2', icon: '📨', role: 'System', action: 'Routes to Approver', detail: 'Request logged to audit trail\nQA Manager notified immediately', color: C.blue },
    { n: '3', icon: '✅', role: 'QA Manager', action: 'Reviews & Decides', detail: 'Reviews context → Approves\n(limited) or Rejects with notes', color: C.emerald },
    { n: '4', icon: '⏱️', role: 'System', action: 'Time-Bound Reveal', detail: 'If approved: field revealed for\n15 minutes only, then re-masked', color: C.purple },
    { n: '5', icon: '📜', role: 'Audit Trail', action: 'Full Record', detail: 'Every step timestamped:\nwho, what, why, decision, result', color: C.slate300 },
  ];

  steps.forEach((st, i) => {
    const x = 0.5 + i * 2.6;
    const y = 1.5;
    card(s, x, y, 2.3, 4.2);
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.65, y: y + 0.25, w: 1, h: 1, fill: { color: '1e293b' }, line: { color: st.color, width: 2 }, rectRadius: 0.5 });
    s.addText(st.icon, { x: x + 0.65, y: y + 0.32, w: 1, h: 0.85, fontSize: 26, align: 'center' });
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.82, y: y + 1.3, w: 0.65, h: 0.65, fill: { color: st.color }, line: { color: st.color, width: 0 }, rectRadius: 0.33 });
    s.addText(st.n, { x: x + 0.82, y: y + 1.35, w: 0.65, h: 0.55, fontSize: 18, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
    s.addText(st.role, { x: x + 0.1, y: y + 2.1, w: 2.1, h: 0.35, fontSize: 9, bold: true, color: st.color, align: 'center', fontFace: 'Segoe UI' });
    s.addText(st.action, { x: x + 0.1, y: y + 2.45, w: 2.1, h: 0.35, fontSize: 11, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
    s.addText(st.detail, { x: x + 0.1, y: y + 2.85, w: 2.1, h: 1.2, fontSize: 9, color: C.slate400, align: 'center', fontFace: 'Segoe UI', wrap: true });

    if (i < steps.length - 1) {
      s.addShape(pptx.ShapeType.line, { x: x + 2.3, y: y + 2.0, w: 0.3, h: 0, line: { color: C.border, width: 2 } });
      s.addText('→', { x: x + 2.3, y: y + 1.85, w: 0.3, h: 0.3, fontSize: 14, color: C.blue, align: 'center' });
    }
  });

  s.addText('Result: Zero uncontrolled access to secret formulas. Every reveal is justified, approved, time-limited, and permanently logged.', {
    x: 0.5, y: 5.9, w: 12.3, h: 0.5, fontSize: 11, color: C.blueLight, align: 'center', bold: true, fontFace: 'Segoe UI',
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 6 — SCREENS OVERVIEW
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'Platform Screens — 10 Modules', 0.35, 26);
  sub(s, 'Every screen is fully functional in the live demo', 0.85, 12);
  divider(s, 1.25);

  const screens = [
    { num: '01', name: 'Dashboard', desc: 'KPI cards, charts, recent activity feed, live status', color: C.blue },
    { num: '02', name: 'Recipe Vault', desc: 'Searchable cards with sensitivity badges, version, status', color: C.blue },
    { num: '03', name: 'Recipe Detail', desc: 'Masked ingredient table, batch scaler, compare-roles view', color: C.blue },
    { num: '04', name: 'Production Execution', desc: 'Step-by-step flow, progress bar, deviation reporting', color: C.emerald },
    { num: '05', name: 'Masking Rules Engine', desc: 'Rules table with live toggles, create new policy rules', color: C.emerald },
    { num: '06', name: 'Reveal Requests', desc: 'Approve/reject workflow with decision notes and expiry', color: C.yellow },
    { num: '07', name: 'Audit Trail', desc: 'Filterable logs, CSV/JSON export, full action history', color: C.yellow },
    { num: '08', name: 'SAP/ERP Integration', desc: 'Connection cards, data flow diagram, mock sync', color: C.purple },
    { num: '09', name: 'AI Risk Checker', desc: 'Allergen, IP similarity, cost, quality & compliance analysis', color: C.purple },
    { num: '10', name: 'Settings', desc: 'Org config, masking policy, reveal expiry, demo reset', color: C.slate300 },
  ];

  screens.forEach((sc, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 6.5;
    const y = 1.45 + row * 1.08;
    card(s, x, y, 6.1, 0.98);
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.15, y: y + 0.22, w: 0.55, h: 0.55, fill: { color: sc.color + '33' }, line: { color: sc.color, width: 1 }, rectRadius: 0.08 });
    s.addText(sc.num, { x: x + 0.15, y: y + 0.26, w: 0.55, h: 0.45, fontSize: 11, bold: true, color: sc.color, align: 'center', fontFace: 'Segoe UI' });
    s.addText(sc.name, { x: x + 0.85, y: y + 0.1, w: 5.1, h: 0.35, fontSize: 12, bold: true, color: C.white, fontFace: 'Segoe UI' });
    s.addText(sc.desc, { x: x + 0.85, y: y + 0.48, w: 5.1, h: 0.35, fontSize: 10, color: C.slate400, fontFace: 'Segoe UI' });
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 7 — SAP INTEGRATION
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'SAP/ERP Integration Architecture', 0.35, 26);
  sub(s, 'Formula Shield sits as a controlled layer between SAP and the production floor', 0.85, 12);
  divider(s, 1.25);

  // Flow nodes
  const nodes = [
    { label: 'SAP S/4HANA\nMaterial Master', sub: '340 materials', color: C.blue, x: 0.4 },
    { label: 'Formula Shield\nRecipe Vault', sub: '24 formulas', color: C.purple, x: 3.2 },
    { label: 'Role-Masked\nProduction View', sub: 'Operators see safe data', color: C.emerald, x: 6.0 },
    { label: 'Audit Trail &\nCompliance Log', sub: '100% coverage', color: C.yellow, x: 8.8 },
    { label: 'SAP Batch\nConfirmation', sub: 'Validated output', color: C.blue, x: 11.0 },
  ];

  nodes.forEach((n, i) => {
    const bx = n.x;
    const by = 1.8;
    card(s, bx, by, 2.4, 1.4, '0f172a');
    s.addShape(pptx.ShapeType.roundRect, { x: bx, by, w: 2.4, h: 1.4, fill: { color: '0f172a' }, line: { color: n.color, width: 2 }, rectRadius: 0.1 });
    s.addText(n.label, { x: bx + 0.1, y: by + 0.15, w: 2.2, h: 0.7, fontSize: 11, bold: true, color: n.color, align: 'center', fontFace: 'Segoe UI' });
    s.addText(n.sub, { x: bx + 0.1, y: by + 0.85, w: 2.2, h: 0.35, fontSize: 9, color: C.slate400, align: 'center', fontFace: 'Segoe UI' });

    if (i < nodes.length - 1) {
      s.addText('→', { x: n.x + 2.4, y: by + 0.5, w: 0.8, h: 0.4, fontSize: 18, color: C.slate500, align: 'center' });
    }
  });

  // Integration modules
  const modules = [
    { name: 'SAP MM — Material Master', status: 'Connected', records: '340 materials synced', color: C.emerald },
    { name: 'SAP PP — Production Orders', status: 'Connected', records: '8 active orders monitored', color: C.emerald },
    { name: 'SAP QM — Quality Management', status: 'Warning', records: '3 pending QA checkpoints', color: C.yellow },
    { name: 'SAP WM — Batch Management', status: 'Connected', records: '42 batches tracked', color: C.emerald },
  ];

  modules.forEach((m, i) => {
    const row = Math.floor(i / 2);
    const col = i % 2;
    const x = 0.5 + col * 6.5;
    const y = 3.7 + row * 1.1;
    card(s, x, y, 6.1, 0.9);
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.2, y: y + 0.28, w: 0.65, h: 0.35, fill: { color: m.color }, line: { color: m.color, width: 1 }, rectRadius: 0.08 });
    s.addText(m.status, { x: x + 0.2, y: y + 0.3, w: 0.65, h: 0.3, fontSize: 8, bold: true, color: m.color, align: 'center', fontFace: 'Segoe UI' });
    s.addText(m.name, { x: x + 1.0, y: y + 0.1, w: 4.9, h: 0.35, fontSize: 11, bold: true, color: C.white, fontFace: 'Segoe UI' });
    s.addText(m.records, { x: x + 1.0, y: y + 0.5, w: 4.9, h: 0.3, fontSize: 10, color: C.slate400, fontFace: 'Segoe UI' });
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 8 — AI RISK CHECKER
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'AI Risk Checker — Before Any Formula Change', 0.35, 26);
  sub(s, 'Automated multi-dimensional risk analysis prevents costly mistakes before they reach production', 0.85, 12);
  divider(s, 1.25);

  // Score card
  card(s, 0.5, 1.45, 3.5, 4.8);
  s.addText('Risk Score', { x: 0.5, y: 1.6, w: 3.5, h: 0.4, fontSize: 12, bold: true, color: C.slate400, align: 'center', fontFace: 'Segoe UI' });
  s.addText('84', { x: 0.5, y: 2.1, w: 3.5, h: 1.4, fontSize: 80, bold: true, color: C.red, align: 'center', fontFace: 'Segoe UI' });
  s.addText('/ 100', { x: 0.5, y: 3.4, w: 3.5, h: 0.4, fontSize: 14, color: C.slate400, align: 'center', fontFace: 'Segoe UI' });
  badge(s, 'HIGH RISK', 1.2, 3.95, C.red);
  s.addText('⚠️ CRITICAL: Do not proceed to production. Mandatory review by R&D Manager, QA Manager, and Legal before any further action.', {
    x: 0.65, y: 4.4, w: 3.2, h: 1.5, fontSize: 9.5, color: C.red, fontFace: 'Segoe UI', wrap: true, align: 'center',
  });

  // Risk dimensions
  const risks = [
    { dim: 'Formula Similarity', level: 'High', detail: 'Matches 67% of protected competitor formula — IP review mandatory', color: C.red },
    { dim: 'Allergen Risk', level: 'High', detail: 'Soy lecithin cross-contamination risk detected in shared equipment line', color: C.red },
    { dim: 'Cost Impact', level: 'Significant', detail: '+28.5% cost increase — exceeds executive approval threshold', color: C.yellow },
    { dim: 'Quality Deviation', level: 'High', detail: '22% predicted taste profile deviation — R&D reformulation required', color: C.red },
    { dim: 'Compliance Flags', level: 'Critical', detail: 'Multiple FDA/EFSA flags raised — production halt recommended', color: C.red },
  ];

  risks.forEach((r, i) => {
    const y = 1.45 + i * 0.96;
    card(s, 4.3, y, 8.7, 0.86);
    s.addShape(pptx.ShapeType.roundRect, { x: 4.5, y: y + 0.2, w: 1.2, h: 0.45, fill: { color: r.color + '33' }, line: { color: r.color, width: 1 }, rectRadius: 0.08 });
    s.addText(r.level, { x: 4.5, y: y + 0.22, w: 1.2, h: 0.4, fontSize: 9, bold: true, color: r.color, align: 'center', fontFace: 'Segoe UI' });
    s.addText(r.dim, { x: 5.85, y: y + 0.1, w: 7.0, h: 0.35, fontSize: 12, bold: true, color: C.white, fontFace: 'Segoe UI' });
    s.addText(r.detail, { x: 5.85, y: y + 0.48, w: 7.0, h: 0.3, fontSize: 10, color: C.slate400, fontFace: 'Segoe UI' });
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 9 — DEMO FLOW
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'Live Demo — 10-Minute Flow', 0.35, 26);
  sub(s, 'Open http://localhost:5173 · Click "Demo Guide" in the top bar', 0.85, 12);
  divider(s, 1.25);

  const steps = [
    { n: '1', text: 'Open Dashboard — view KPIs, charts, recent activity', phase: 'Explore' },
    { n: '2', text: 'Switch role → Production Operator (Hassan Ali)', phase: 'Role Switch' },
    { n: '3', text: 'Open Recipe Vault → click Masala Mix A', phase: 'Explore' },
    { n: '4', text: 'Show masked ingredients — "Ingredient B", "••••••" quantities', phase: 'Masking' },
    { n: '5', text: 'Click "Request Reveal" → choose reason → submit', phase: 'Workflow' },
    { n: '6', text: 'Switch role → QA Manager (Ayesha Khan)', phase: 'Role Switch' },
    { n: '7', text: 'Open Reveal Requests → Approve Limited Reveal', phase: 'Workflow' },
    { n: '8', text: 'Switch back → Production Operator → see "Revealed" field', phase: 'Masking' },
    { n: '9', text: 'Open Audit Trail → show every action logged with timestamp', phase: 'Audit' },
    { n: '10', text: 'Open SAP Integration → Run Mock Sync → show success', phase: 'SAP' },
    { n: '11', text: 'Open AI Risk Checker → adjust slider → run analysis', phase: 'AI' },
    { n: '12', text: 'Open Masking Rules → toggle a rule → show audit log update', phase: 'Admin' },
  ];

  const phaseColors = {
    'Explore': C.blue, 'Role Switch': C.purple, 'Masking': C.yellow,
    'Workflow': C.emerald, 'Audit': C.slate300, 'SAP': C.blue, 'AI': C.purple, 'Admin': C.red,
  };

  steps.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 6.5;
    const y = 1.42 + row * 0.98;
    card(s, x, y, 6.1, 0.88);
    const phColor = phaseColors[st.phase] || C.blue;
    s.addShape(pptx.ShapeType.roundRect, { x: x + 0.15, y: y + 0.2, w: 0.55, h: 0.5, fill: { color: phColor }, line: { color: phColor, width: 0 }, rectRadius: 0.12 });
    s.addText(st.n, { x: x + 0.15, y: y + 0.22, w: 0.55, h: 0.45, fontSize: 14, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
    s.addText(st.text, { x: x + 0.85, y: y + 0.15, w: 4.9, h: 0.58, fontSize: 10.5, color: C.slate300, fontFace: 'Segoe UI', wrap: true });
    s.addText(st.phase, { x: x + 5.3, y: y + 0.05, w: 0.75, h: 0.3, fontSize: 7.5, bold: true, color: phColor, align: 'right', fontFace: 'Segoe UI' });
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 10 — ROI / VALUE
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  heading(s, 'Business Value & ROI', 0.35, 26);
  sub(s, 'Formula Shield protects what matters most — your competitive advantage', 0.85, 12);
  divider(s, 1.25);

  const values = [
    { icon: '🔐', title: 'IP Protection', metric: '100%', metricSub: 'formula access controlled', desc: 'Secret ingredients never exposed without explicit approval. Operator error and insider threat risk eliminated.', color: C.blue },
    { icon: '📋', title: 'Compliance Ready', metric: 'Zero', metricSub: 'unlogged access events', desc: 'Full audit trail for FDA, EFSA, ISO 22000, GMP, and internal compliance reviews. Export-ready reports.', color: C.emerald },
    { icon: '⚡', title: 'Faster Operations', metric: '80%', metricSub: 'faster reveal decisions', desc: 'Structured workflow replaces ad-hoc phone approvals. Operators get faster legitimate access when needed.', color: C.yellow },
    { icon: '🔗', title: 'ERP Integration', metric: 'SAP', metricSub: 'S/4HANA ready', desc: 'Material Master, BOM, Production Orders, and QM all connected with role-masking enforced at the API layer.', color: C.purple },
  ];

  values.forEach((v, i) => {
    const x = 0.5 + i * 3.25;
    const y = 1.5;
    card(s, x, y, 3.0, 4.7);
    s.addText(v.icon, { x, y: y + 0.3, w: 3.0, h: 0.7, fontSize: 32, align: 'center' });
    s.addText(v.title, { x: x + 0.15, y: y + 1.1, w: 2.7, h: 0.4, fontSize: 13, bold: true, color: v.color, align: 'center', fontFace: 'Segoe UI' });
    s.addText(v.metric, { x: x + 0.15, y: y + 1.55, w: 2.7, h: 0.75, fontSize: 34, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
    s.addText(v.metricSub, { x: x + 0.15, y: y + 2.3, w: 2.7, h: 0.35, fontSize: 10, color: C.slate400, align: 'center', fontFace: 'Segoe UI' });
    s.addShape(pptx.ShapeType.line, { x: x + 0.3, y: y + 2.7, w: 2.4, h: 0, line: { color: C.border, width: 1 } });
    s.addText(v.desc, { x: x + 0.15, y: y + 2.85, w: 2.7, h: 1.65, fontSize: 9.5, color: C.slate400, align: 'center', fontFace: 'Segoe UI', wrap: true });
  });

  s.addText('"Protect formulas. Control visibility. Audit every reveal."', {
    x: 0.5, y: 6.6, w: 12.3, h: 0.5, fontSize: 14, bold: true, italic: true, color: C.blueLight, align: 'center', fontFace: 'Segoe UI',
  });
}

// ════════════════════════════════════════════════════════════
// SLIDE 11 — NEXT STEPS / CLOSING
// ════════════════════════════════════════════════════════════
{
  const s = slide();
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: C.blue } });

  s.addText('🔒', { x: 0.5, y: 0.8, w: 12.3, h: 1.0, fontSize: 42, align: 'center' });
  s.addText('Ready to Deploy Formula Shield?', { x: 0.5, y: 1.85, w: 12.3, h: 0.7, fontSize: 30, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
  s.addText('Your formulas deserve enterprise-grade protection', { x: 0.5, y: 2.55, w: 12.3, h: 0.4, fontSize: 14, color: C.blueLight, align: 'center', fontFace: 'Segoe UI' });

  divider(s, 3.1);

  const nexts = [
    { step: '01', title: 'Live Demo Session', desc: 'Schedule a 30-minute walkthrough of all 10 modules with your team' },
    { step: '02', title: 'Requirements Workshop', desc: 'Map your formula sensitivity tiers, roles, and ERP integration points' },
    { step: '03', title: 'Pilot Deployment', desc: 'Start with 2-3 critical recipes and 3 roles in your test environment' },
    { step: '04', title: 'Full Rollout', desc: 'Scale to full recipe library with SAP integration and compliance reporting' },
  ];

  nexts.forEach((n, i) => {
    const x = 0.5 + i * 3.25;
    const y = 3.3;
    card(s, x, y, 3.0, 2.8);
    s.addText(n.step, { x, y: y + 0.2, w: 3.0, h: 0.5, fontSize: 24, bold: true, color: C.blue, align: 'center', fontFace: 'Segoe UI' });
    s.addShape(pptx.ShapeType.line, { x: x + 0.4, y: y + 0.75, w: 2.2, h: 0, line: { color: C.border, width: 1 } });
    s.addText(n.title, { x: x + 0.15, y: y + 0.9, w: 2.7, h: 0.45, fontSize: 12, bold: true, color: C.white, align: 'center', fontFace: 'Segoe UI' });
    s.addText(n.desc, { x: x + 0.15, y: y + 1.45, w: 2.7, h: 1.2, fontSize: 10, color: C.slate400, align: 'center', fontFace: 'Segoe UI', wrap: true });
  });

  s.addText('Formula Shield · Enterprise Recipe Protection · Confidential', {
    x: 0.5, y: 6.95, w: 12.3, h: 0.3, fontSize: 9, color: C.slate500, align: 'center', fontFace: 'Segoe UI',
  });
}

// ── Save ──────────────────────────────────────────────────────
await pptx.writeFile({ fileName: 'Formula-Shield-Executive-Overview.pptx' });
console.log('✅  Formula-Shield-Executive-Overview.pptx created successfully!');
