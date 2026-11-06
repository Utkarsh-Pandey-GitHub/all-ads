# Live connections

Open Connections in the shared Android/Web client. Choose a provider. The form shows required credentials, permissions, official auth docs, and the exact API paths used. No advertiser tokens have been supplied or tested against live accounts yet. All connector tests use fixtures.

## Credentials

- Google: customer ID without hyphens; optional manager/MCC ID; developer token where required; an OAuth access token OR refresh token with OAuth client ID and secret. Scope: https://www.googleapis.com/auth/adwords. Refresh-token mode exchanges credentials on the backend with oauth2.googleapis.com/token before account operations.
- Meta: ad account ID; user or system-user token with ads_read/ads_management as needed, with the ad account assigned to the system user. Enter a supported Graph version; the application deliberately does not assume an unverified default. Page/Instagram identity and creative permissions are separate and are not implemented.
- LinkedIn: ad account ID; approved Advertising API member OAuth token with r_ads/rw_ads/r_ads_reporting as needed; eligible account role. Enter a supported YYYYMM API version (202610 is the initial documented value). Campaign creation accepts an existing campaign group, validated account currency, locale, geolocation targeting, bid, and schedule.
- ChatGPT Ads: advertiser account ID and dedicated Advertiser API key from Ads Manager Settings. It must match the account returned by /v1/ad_account. This is separate from an OpenAI model or OpenRouter key.

Google/Meta/LinkedIn browser OAuth consent onboarding is pending. Tokens must already have been issued through approved provider workflows. Refresh-token support is implemented for Google, Microsoft, Amazon, Reddit, Pinterest, Snapchat, and Spotify. Taboola and Apple support client-credential token exchange. Other expired tokens require reconnect. No service-account impersonation or automatic third-party token revocation is implemented.

## Security and operations

Set CREDENTIAL_ENCRYPTION_KEY to 32 random bytes encoded as 64 hex characters. A local development key was generated in the ignored backend .env. Back it up securely: losing it prevents credential recovery. Credentials are AES-256-GCM encrypted with the organization ID as authenticated context. Neither connection listing nor workspace APIs return the ciphertext or token. Browser form values are held temporarily and cleared on success/provider switch; no token is persisted in client storage. Use HTTPS for deployed API and client.

POST /api/v1/live-connections verifies account access before saving credentials. GET lists redacted metadata. DELETE /:id removes credentials and locally stored performance; revoke the token through provider settings if needed. POST /:id/sync reads campaigns; POST /:id/report accepts since/until for at most 32 inclusive dates. Source rows are retained with the latest report, and normalized rows are idempotently replaced within the account/date range. Reports fail visibly on unknown response shapes.

POST /:id/operations accepts action=create|update|archive, confirmed=true, an idempotency UUID, and provider-specific input. Create makes paused campaign containers, or an unpublished campaign draft for Spotify. It does not upload creatives, create ads, configure all targeting, or publish a deliverable advertising hierarchy. Google uses an existing account budget; Meta declares objective/special-ad categories; ChatGPT declares a lifetime micros limit. LinkedIn creates a paused sponsored-update campaign in an existing owned campaign group. Update supports rename/pause/resume only; budget editing is not yet implemented. Archive removes Google campaigns, deletes LinkedIn campaigns, and archives Meta/ChatGPT campaigns, subject to provider restrictions.

The user reviews the exact action before submission. Account membership of remote campaign IDs is checked before mutation. The operation is persisted before contacting a provider. Completed retries with the same UUID return the saved result. Pending/uncertain identical operations are blocked and require native-dashboard reconciliation; mutations are never automatically retried. Run a single API process until distributed locking and normalized operation storage are implemented.

## Reporting

Use Demo / Live reporting to select the source in Overview, Analytics, or WBR. Demo and provider rows never mix. Overview/Analytics remain platform-specific. WBR supports overall and platform views. Monetary aggregation is blocked across currencies. Account timezone and provider definitions remain attached; reporting dates are provider-local dates grouped into a rolling calendar window, not cross-timezone event reconciliation.

Missing leads/revenue/conversions remain null and render N/A; conversions are not relabeled leads. Google cost micros become account currency units. Meta lead action is used only when explicitly returned. LinkedIn oneClickLeads are lead forms; externalWebsiteConversions is separate. ChatGPT currently imports delivery/spend/clicks only. Overall ratios are calculated from additive totals, and unavailable denominators propagate null.

## Verification

Automated tests cover credential encryption and tenant binding, token redaction, cross-tenant access rejection, campaign account ownership, approval enforcement, idempotency, endpoint payloads, Google refresh, pagination host checks, and metric normalization. Live account acceptance, version availability, rate quotas, provider policies, and full authenticated Android workflows still require authorized account testing. The Android debug APK has been built, installed, and launched on a physical Android 16 phone; see ../android-development.md.


## Expanded adapter registry

The current shared registry (`packages/types/src/integration-specs.ts`) includes Google, Meta, LinkedIn, ChatGPT, Taboola, X, Microsoft, TikTok, Amazon, Reddit, Snapchat, Pinterest, Apple, Spotify, and Outbrain. It is the authoritative source for connector form fields, API versions, official documentation links, endpoint paths, and product limitations. Amazon currently covers Sponsored Products; Spotify creation saves an unpublished draft. Quora and Perplexity remain partner/import entries without a verified public campaign contract. Gemini AI Search inventory is represented through Google rather than an independent API connection; Claude has no verified advertising integration. All advertiser adapters remain fixture-tested until actual authorized credentials are supplied.
