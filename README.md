# Secret Santa, Sorted

A Secret Santa group and wishlist app built with React 19 and TanStack Start. The default local run uses seeded demo data stored in your browser, so you can explore the app without configuring a backend.

## Requirements

- Node.js 20.19 or newer in the 20.x line, or Node.js 22.12 or newer
- npm

These versions meet the Node.js engine requirement of the installed Vite 8 release.

## Run the demo locally

From the project root:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (normally <http://localhost:5173>). Visit `/login` and choose a demo account. Demo groups, users, and changes are saved in this browser's `localStorage`; use the Reset control on the login page to restore the seed data.

No `.env` file or backend is required for this default demo mode. The app selects its mock data services unless `VITE_DATA_MODE=api` is set.

## Backend and environment configuration

The project still includes the Base44 SDK, Vite plugin, and server middleware for platform integration and auth flows. Those dependencies are not needed to use the seeded demo, but should not be removed: the Base44 plugin also provides the `base44:document` module used by the app.

Running `npm run dev` directly starts Vite and the Cloudflare `workerd` server. Without a Base44 backend URL, the plugin prints a notice that Base44 API proxying is unavailable. That notice is expected in demo mode; it does not prevent the local demo from loading. To run with Base44's local backend, use the Base44 CLI from a linked project:

```bash
base44 login
base44 link
base44 dev
```

The app reads these optional Vite variables:

| Variable | Purpose |
| --- | --- |
| `VITE_BASE44_APP_ID` | Base44 app identifier used by the browser SDK |
| `VITE_BASE44_APP_BASE_URL` | Base URL for the Base44 app/backend proxy |
| `VITE_BASE44_FUNCTIONS_VERSION` | Optional Base44 functions version |
| `VITE_DATA_MODE` | Set to `api` to use the external API services; defaults to `mock` |
| `VITE_API_BASE_URL` | Base URL for the API services when `VITE_DATA_MODE=api` |

For local overrides, put only the variables you need in `.env.local` (already ignored by Git). The `api` data mode expects the app's separate AWS API Gateway/Cognito backend; it is not supplied by this repository. Do not put secrets in `VITE_*` variables, because Vite exposes them to browser code. Use Base44's secrets management for server-side secrets.

## Build, lint, and publish

```bash
npm run lint
npm run build
```

The build produces `dist/client` and `dist/server` for the Cloudflare Worker runtime. Publish with `base44 deploy` or through the Base44 builder when deploying to Base44.

## Troubleshooting

- **Base44 backend notice during `npm run dev`:** expected when running the standalone demo without `VITE_BASE44_APP_BASE_URL`; use `base44 dev` if you need Base44's local backend.
- **Changes or demo data not showing:** the mock data is stored per browser in `localStorage`; use Reset on `/login` to restore the sample data.
- **Missing modules:** run `npm ci` from the project root to install the versions recorded in `package-lock.json`.
