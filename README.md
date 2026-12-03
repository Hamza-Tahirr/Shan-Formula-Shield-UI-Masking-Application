# Maskify

An interactive recipe-masking and coded SAP workflow prototype, developed as Formula Shield. It explores how a separate portal could hold confidential manufacturing formulas while SAP receives coded operational records. All sample records are fictional.

## Explore the prototype

- Create materials, recipes and BOMs, then compare confidential and coded views.
- Step through procurement, quality, production and reconciliation with sample records.
- Try the export leakage check with a deliberately unsafe demo payload.
- Review simulated approvals and audit events across role views.

## Current status

The frontend runs in **mock mode** with browser `localStorage`. Its role switcher and audit history demonstrate intended behaviour; they are not production security controls. Do not enter real recipes, credentials or customer data.

The backend contains environment-driven OData/RFC adapter code, but a live SAP transaction has **not been verified** for this public prototype. Some adapter routes can fall back to mock responses, so a mock success is not proof of SAP integration. AI leak detection is planned and is not implemented here.

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. The app works without SAP or the backend. To inspect the optional local API, copy `.env.example` to `.env.local` and run `npm run server` in another terminal. The example file contains placeholders only.

```bash
npm run lint
npm run build
```

The development server, preview server and backend bind to `127.0.0.1` by default. Change the bind host and allowed CORS origins only for an approved, access-controlled environment.

## Production work

Before real use, Maskify needs server-side identity and authorisation, encrypted storage, a durable audit trail, a fail-closed SAP connector tested against an approved non-production landscape, and a private AI leak checker validated on synthetic exports. The pilot should record measured task time, mapping corrections, planted leaks found and false alarms.

The previous prototype iteration is retained in `src_legacy/`.
