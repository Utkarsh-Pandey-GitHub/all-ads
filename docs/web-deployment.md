# Vercel web deployment

Production frontend: https://adops-ai-six.vercel.app

Vercel project: `utkarsh-pandey-githubs-projects/adops-ai`. The root `vercel.json` exports the Expo web client to `apps/client/dist` and provides a single-page application rewrite. `.vercelignore` excludes local credentials, native build products, APKs, and account data.

The production landing page was verified in a browser. This deployment currently hosts the frontend only. Online authentication and analysis are unavailable until a public HTTPS Node API is connected. Hosted web requests fail with an explicit configuration message instead of contacting a visitor's localhost. Android USB development still uses the local API.

## Connect the hosted API

Deploy the Express API to a Node host with persistent storage and a worker process. The current analysis workflow writes checkpoints and uploaded app packages to disk, invokes REA, and continues work after HTTP responses. It cannot be deployed unchanged as a stateless Vercel function. Configure server-only credentials, a stable session signing secret, a credential encryption key, and the allowed client origin on the API host. Do not copy these values into frontend environment variables.

Set `EXPO_PUBLIC_API_URL` on the Vercel project to the API base URL ending in `/api/v1`, and rebuild the frontend. This is a public URL, not a token. Include `https://adops-ai-six.vercel.app` in the API's `CLIENT_ORIGINS`.

## Deploy updates

From the repository root after Vercel login:

```sh
npm test
npm run typecheck
npx vercel deploy --prod
```

The native login timeout fix uses `AbortController` with a managed timer because the device's Hermes runtime does not implement `AbortSignal.timeout`. It is shared with web and needs no native APK rebuild during development.
