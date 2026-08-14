# Anshu Sales & Engineering — CRM (Shree Ganesh Wires)

Offline-first, mobile-first CRM Progressive Web App. All data is stored on-device in
IndexedDB — there is no backend, no login, and nothing is uploaded automatically.

## Run it

Requires Node.js 18+ and internet access (only for the one-time `npm install`).

```bash
npm install
npm run dev
```

Open the printed local URL (e.g. `http://localhost:5173`) in Chrome. On first launch you'll
be asked for your name — after that you land straight on the Dashboard.

## Production build

```bash
npm run build
npm run preview   # serve the production build locally to test
```

The build output goes to `dist/`. Deploy that folder to any static host (Netlify, Vercel,
GitHub Pages, your own server, or even a local file server on your office network) — a CDN
or backend is not required. **PWA install and offline mode both require HTTPS (or
`localhost`)** — plain `http://` on a phone browser will not offer "Add to Home Screen".

## Install on Android

1. Open the deployed HTTPS URL in Chrome on the phone.
2. Chrome menu (⋮) → **Add to Home Screen** (or the automatic install banner).
3. Launch it from the home screen icon — it opens full-screen like a native app.
4. After the first load, the app keeps working with the phone offline.

## Data & backups

- All CRM data (customers, calls, WhatsApp notes, follow-ups, items) lives in the browser's
  IndexedDB, scoped to the site origin. Clearing browser data / site storage will erase it.
- **Settings → Export Backup** downloads a full `CRM_BACKUP_YYYY-MM-DD.json` file.
- **Settings → Import Backup** restores from a JSON backup (merges into existing data).
- **Settings → Export to Excel** produces an `.xlsx` with Customers, Call History, WhatsApp
  History, Items/Orders and Follow-ups sheets, built entirely client-side with SheetJS.
- Back up regularly — there is no cloud copy of your data.

## Project structure

```
src/
  components/   reusable UI (cards, modals, nav, forms)
  pages/        route-level screens (Dashboard, Customers, Follow-ups, Settings, ...)
  context/      AppContext — the single place that reads/writes IndexedDB
  db/           IndexedDB wrapper + backup export/import
  utils/        date formatting, call/WhatsApp link helpers, Excel export
  pwa/          service worker registration
public/
  manifest.webmanifest, sw.js, icons/
```

## Notes for future changes

- Dates are stored internally as `YYYY-MM-DD` and always displayed as `DD/MM/YYYY`.
- Every call, WhatsApp message and note is written to the `activities` IndexedDB store and
  linked to a `customerId`; the customer's `nextFollowUp` / `lastCallDate` fields are kept in
  sync automatically whenever an activity is logged (see `logInteraction` in `AppContext.jsx`).
- Routing uses `HashRouter` (URLs like `#/customers/123`) specifically so the app keeps
  working when opened from the home-screen icon or a static file server with no server-side
  routing support.
