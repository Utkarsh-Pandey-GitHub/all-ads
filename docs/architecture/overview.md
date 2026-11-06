# Architecture

Expo Router + React Native Web communicate with a separate Node.js/Express REST API. NestJS is not used. Shared domain contracts and weighted analytics live under packages. Mobile uses native cards and touch navigation; desktop uses a sidebar and responsive grids.

The API modules cover auth, business analysis, strategy approvals, demo campaigns, reporting, and WBR. User identity is a signed JWT; each user owns one organization in the first slice. Organization IDs come exclusively from verified claims. Passwords use salted scrypt. Web sessions use sessionStorage; Android uses SecureStore.

Prisma stores User and WorkspaceState documents in PostgreSQL when DATABASE_URL is configured. Otherwise development storage uses organization-specific files with serialized atomic writes. Run one API instance: distributed writes and multi-user memberships are pending. Workspace documents retain profile sources, strategy versions, campaign IDs, reporting provenance, and audit events. Normalized relational entities remain a later migration.

AI analysis is a single validated step using the user-provided description. URLs are unverified references; retrieval is disabled. Without model credentials, outputs are visibly demo templates. AI has no advertising mutation tools and receives no ad credentials.

Reporting uses additive totals before deriving CTR/CPL/ROAS and returns null for unavailable denominators. Demo rows use USD and a labeled demo attribution window. WBR compares the last seven completed UTC dates to the preceding seven. Imports must reject incompatible currencies and preserve source definitions.

Connector capabilities are independent flags. All live actions currently report unavailable. Future adapters must add server-side encrypted credentials, OAuth refresh, quotas, pagination, error mapping, idempotency, approval snapshots, and raw response retention. Redis is available in Compose, but background workers are not implemented.

Phases: shared vertical slice → PostgreSQL verification/normalization → safe source retrieval and research → Google/Meta OAuth and reporting → approved publishing → LinkedIn/OpenAI → exports/leads/Copilot → Android native release and production hardening.
