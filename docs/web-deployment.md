# Vercel web deployment

Production frontend: https://adops-ai-six.vercel.app

Vercel project: `utkarsh-pandey-githubs-projects/adops-ai`. The root `vercel.json` exports the Expo web client to `apps/client/dist` and provides a single-page application rewrite. `.vercelignore` excludes local credentials, native build products, APKs, and account data.

The production frontend is connected to `https://adops-api-d8r6.onrender.com/api/v1`. Health, CORS, registration, login, workspace loading, and authenticated analysis-question access were verified against the deployed API.

## Hosted API

The Express API runs on the Render Free service `adops-api` in Singapore. A free Render Postgres database stores users, workspaces, uploaded packages, creatives, and analysis checkpoints. REA uses a bounded 128 MB heap and one analysis runs at a time to fit the 512 MB service. Temporary package files are rehydrated for REA when needed.

`EXPO_PUBLIC_API_URL` is set in Vercel production and the EAS preview/production profiles. The URL is public; all service credentials remain private in Render. The free database expires on December 7, 2026 at approximately 2:42 AM IST, and must be upgraded or migrated before then.

## Deploy updates

From the repository root after Vercel login:

```sh
npm test
npm run typecheck
npx vercel deploy --prod
```

The native login timeout fix uses `AbortController` with a managed timer because the device's Hermes runtime does not implement `AbortSignal.timeout`. It is shared with web and needs no native APK rebuild during development.
