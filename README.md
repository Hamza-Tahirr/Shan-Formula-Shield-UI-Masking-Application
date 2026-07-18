# Formula Shield ERP

**Secure Recipe, Tokenized Master Data & SAP-Safe Operations Control Tower**

A sellable mini-ERP product demo for FMCG, food manufacturing, chemical, pharma and other
recipe/formula-based industries. Built in an SAP Fiori-inspired enterprise style.

> **Model A: Portal Creates, SAP Executes.**
> The portal authors real, confidential master data (materials, formulas, recipes, suppliers,
> costs, SOPs). SAP runs standard operations on dummy/tokenized records only. The
> real-to-dummy mapping never leaves Formula Shield.

## Current Phase

SAP is **not connected**. The demo runs in mock mode with localStorage persistence and
leakage-validated **Excel handoff exports**. Future SAP S/4HANA Public Cloud connectivity is
positioned as an adapter layer using released SAP APIs, Communication Arrangements,
SAP Business Events, SAP Integration Suite, custom CDS/RAP APIs, and a backend proxy —
no direct table/transaction-level access is used or claimed.

## Run

```bash
npm install
npm run dev          # http://127.0.0.1:5173
npm run dev:full     # frontend + local backend
npm run build        # production build to dist/
```

The development server, preview server and backend bind to `127.0.0.1` by default, so they
are not exposed to the LAN or public internet. Only override the bind host and allowed CORS
origins for an approved, access-controlled deployment.

## Demo Walkthrough

1. **Role switcher (top bar)** — switch between R&D, QA, Finance, SAP Operations, Auditor and
   Admin. Sanitization is applied to the *data* before rendering, not with CSS masking:
   SAP Operations never receives real ingredient names, quantities, suppliers, costs or the
   factorization mapping.
2. **Material Master** — create a material; the token engine auto-mints the SAP-coded twin
   (e.g. `Secret Spice Blend X7` → `RM-Z0003 / REF_X7G9_003`).
3. **BOM / Formula Builder** — real components and quantities side by side with the coded
   values; submit → QA approve → lock mapping.
4. **Quantity Factorization** — Fixed 1 EA / Ratio / Batch Normalized / Manual Override;
   e.g. `32.5 KG` real → `1 EA` in SAP, mapping stored portal-side only.
5. **Procurement / GRN & Quality / Production Orders** — full PR → PO → GRN → Inspection →
   Invoice and Planned Order → Process Order → Confirmation + GI → FG Receipt → TECO cycles,
   each with portal (real) vs SAP (coded) views.
6. **Restricted Order Gate** — three-way approval (R&D, QA, Finance) plus a live leakage
   validation before any order can be marked *Approved for Release*.
7. **Excel Export Center** — the **SAP Safe Dummy Export** (7 coded sheets, hard-blocked if
   leakage validation finds any real value — try the "simulate unsafe payload" toggle) and the
   **Restricted Mapping Export** (watermarked, role-gated, audit-logged).
8. **Audit Logs** (as Auditor/Admin) — every sensitive access, approval, token operation,
   export and denial.

Demo data can be reset under **Settings → Demo Data**.

## Tech

- React 19 + Vite, Tailwind CSS v4, react-router (hash routing), lucide-react icons
- `xlsx` for client-side Excel workbook generation
- localStorage persistence (versioned seed in `src/data/mockData.js`)
- Central security module: `src/utils/security.js` (role checks + data sanitizers),
  `masking.js`, `tokenEngine.js`, `factorizationEngine.js`, `leakageValidator.js`,
  `exportEngine.js`, `audit.js`

### Planned backend (Phase 2)

Python FastAPI + PostgreSQL, AES-256-GCM field encryption, server-side sessions
(HttpOnly/Secure/SameSite cookies), Redis background workers, server-side audit of every
sensitive access, and SAP connectivity through a backend proxy adapter only.

---

*The previous iteration of this prototype is preserved unmodified in `src_legacy/`.*
