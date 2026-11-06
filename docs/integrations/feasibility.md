# API feasibility

Reviewed 2026-11-06. Provider capabilities below are distinct from application status: **token-based adapters are implemented; real-account acceptance remains pending**. No credentials were supplied.

| Provider | Auth | Campaign operations | Reporting | Lead access | Approval |
|---|---|---|---|---|---|
| Google | OAuth 2.0; developer token guidance needs revalidation | Resource mutate create/update/remove | GAQL Search/SearchStream | Separate lead-form capabilities; pending | Cloud app, account roles, API access as applicable |
| Meta | OAuth or eligible system-user token | Campaign/ad set/ad/creative operations | Insights | Separate permissions and asset access | Marketing product, scopes, app review as applicable |
| LinkedIn | Member OAuth | Campaign groups/campaigns/creatives | adAnalytics; r_ads_reporting | Separate Lead Sync product | Advertising API tier and account roles |
| ChatGPT Ads | Account-scoped Advertiser bearer key | Campaigns/ad groups/ads; state/archive actions | Insights | Not verified | Eligible Ads Manager account and issued advertiser key |

## Google

[Authentication](https://developers.google.com/google-ads/api/rest/auth), [mutations](https://developers.google.com/google-ads/api/docs/mutating/overview), [reporting](https://developers.google.com/google-ads/api/docs/reporting/overview), [v26 reference](https://developers.google.com/google-ads/api/reference/rpc/v26/overview).

Docs currently expose v26. Official search results had conflicting developer-token guidance: recheck requirements during setup. Hierarchy: customer → budget/campaign → ad group → ad. Campaign types require different payloads and assets. Setup OAuth, obtain authorized account/manager identifiers, then validate read-only GAQL. Quotas depend on access tier and operation; handle resource exhaustion and daily limits. Preserve conversion definitions and micros-to-currency conversion.

## Meta

[Official collection](https://www.postman.com/meta/facebook-marketing-api/overview), [authentication](https://developers.facebook.com/docs/marketing-apis/overview/authentication), [Insights](https://www.postman.com/meta/facebook-marketing-api/request/zo3xvu7/get-campaign-insights-l3).

Graph version not independently pinned in this slice. Pin a supported version during implementation. Setup a Meta app, authorized ad account, ads_read/ads_management as required, and business assets. Campaign → ad set → ad references creative. Facebook/Instagram/eligible Threads are placements, subject to eligibility. Retain action definitions and attribution windows; do not equate all actions to leads. Follow pagination, monitor usage headers, and retry transient failures with backoff.

## LinkedIn

[Overview](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/ads/ads-overview), [campaigns](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/ads/account-structure/create-and-manage-campaigns?view=li-lms-2026-10), [reporting](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/ads-reporting/ads-reporting?view=li-lms-2026-10).

Reviewed 202610 docs; confirm supported version when implementing. Requires version and Rest.li headers, approved Advertising API access, member account role, and rw_ads/r_ads/reporting scopes as needed. Development tier maps accounts to the application. Campaigns are account-scoped. adAnalytics has finder restrictions and no pagination; empty results may reflect no activity or no access. Portal quotas vary; handle 429.

## ChatGPT Ads

[Overview](https://developers.openai.com/ads/api-overview), [authentication](https://developers.openai.com/ads/api-reference/authentication), [campaigns](https://developers.openai.com/ads/api-reference/campaigns), [reporting](https://developers.openai.com/ads/reporting).

Official docs describe api.ads.openai.com/v1. The advertiser key differs from an AI model key. Eligible advertisers issue it in Ads Manager and verify with ad_account. Campaign updates use POST; archive is irreversible. Some create endpoints accept Idempotency-Key. Insights are paginated and use account currency/timezone. Rate ceilings were not verified; handle 429 and confirm account limits. No live functionality is implemented.

Additional research pending: Play Store public listing retrieval, Apple metadata, ad transparency libraries, and SEO APIs. SEO is an organic channel. No scraping or competitor metrics are fabricated.
