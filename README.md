# AdOps AI

One Expo React Native application for Android and Web, using a separate **Node.js + Express REST API**. NestJS is not used.

## Run

Node 22+, npm 10+ (pnpm workspace manifest is also included).

```sh
npm install
npx prisma generate --schema apps/api/prisma/schema.prisma
npm run api
# another terminal
npm run web
```

Create an account in the app, enter a company name, HTTPS URL and product description, review and approve the profile, generate and approve a demo strategy, create a demo campaign, then click **Load demo performance** on Overview. Analytics and Weekly review use the same stored data.

An Android development APK has been built, installed, and launched on the USB-connected Android 16 phone. See [Android development](docs/android-development.md) for the APK location, USB connection commands, and rebuild instructions. EAS profiles are in `apps/client/eas.json`.

## Configuration

Copy `.env.example` to `apps/api/.env`. The API is independent of Expo and all private keys stay in its environment. Set a stable random `SESSION_SECRET` to preserve sessions across restarts. JWTs expire after eight hours. Android stores sessions in SecureStore; Web uses sessionStorage. Each account owns one isolated organization in this slice.

With no `DATABASE_URL`, the API uses local `.data` JSON files and serialized writes for development. With `DATABASE_URL`, Prisma stores users and organization workspace documents in PostgreSQL:

```sh
docker compose up -d
# set DATABASE_URL in apps/api/.env, then:
npm run db:migrate -w @adops/api
```

The initial migration is checked in. PostgreSQL execution has not been verified locally. Workspace documents are an MVP persistence design; normalized reporting/entity tables, memberships, and distributed concurrency are pending. Run one API process while using the current document writer.

`OPENROUTER_API_KEY` enables server-side AI. `OPENROUTER_MODEL` defaults to `openai/gpt-6-luna-pro` for business understanding and writing; `OPENROUTER_DECISION_MODEL` defaults to `typesafe/jev-1.14` through the Decisions API for strategy channel recommendations. Both models passed live smoke tests. Only the user-supplied product description is sent. Outputs are validated with Zod. Without credentials, analysis and strategies are explicitly demo templates. With credentials, Jev selects a channel and returns confidence; Luna writes the strategy. Low-confidence decisions require more evidence. No AI decision grants publishing authorization. No website content is retrieved, no competitor research is fabricated, and the submitted URL is marked unverified.

## Status

Implemented: registration/login with scrypt password hashes and signed JWT; organization isolation; persisted business profiles and corrections; approval checkpoints; versioned demo strategies; campaign draft creation and confirmed demo status changes; token-based live advertising connections with encrypted credentials, campaign reads, supported mutations, and reporting; deterministic, idempotent demo performance ingestion; weighted analytics and rolling WBR; responsive native components, desktop sidebar, mobile navigation; capability registry with explicit limitations. See [live setup](docs/integrations/live-setup.md) and the Connections tab API reference.

Verified: strict TypeScript; Web export; metric tests; REST integration tests for authentication, organization isolation, profile approval, draft creation, mutation confirmation, idempotent ingestion, and WBR.

Pending: browser OAuth onboarding, live advertiser account acceptance testing, LinkedIn campaign creation, full ad/creative publishing, budget edits, website and competitor retrieval, research jobs, lead management, creative uploads, strategy editing, scheduled sync, report exports, Copilot, normalized relational analytics storage, multi-user organizations, refresh/revocation sessions, production security hardening, Android emulator/device verification, and deployments. Do not deploy this development preview as a production advertising system.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

The integration test starts a temporary API and never calls an advertiser or spends money. See `docs/architecture/overview.md` and `docs/integrations/feasibility.md` for boundaries and research.

Overview and Analytics are platform-specific. Weekly review supports both Overall and individual platforms, using totals to calculate weighted overall ratios. The WBR API returns overall and platforms scorecards.

Design reference: `DESIGN.md`, installed with `npx getdesign@latest add mintlify`. Shared UI follows the current homepage dark theme: near-black surfaces, fine borders, off-white buttons, mint accents, Inter interface text, serif display headings, and geometric line artwork.
