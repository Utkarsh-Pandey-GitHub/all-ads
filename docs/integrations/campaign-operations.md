# Campaign CRUD implementation reference

Official docs reviewed November 6, 2026. This is an implementation reference, not a claim of live connector completion. No advertiser credentials are configured; the OpenRouter key only authenticates AI requests.

| Provider | Create | Read | Update | Remove/archive | Reporting |
|---|---|---|---|---|---|
| Google Ads | POST customers/{customer}/campaigns:mutate with create operation | GAQL through googleAds:search or searchStream | mutate update plus updateMask | mutate remove resource name; provider removal semantics | GAQL metrics and segments |
| Meta | POST act_{account}/campaigns | GET act_{account}/campaigns or campaign ID | POST campaign ID with supported fields | Confirm current entity/version deletion or archival rules before implementing | account/campaign insights |
| LinkedIn | POST rest/adAccounts/{account}/adCampaigns | Account-scoped campaign resource/finder | POST resource with patch.$set and X-RestLi-Method: PARTIAL_UPDATE | DELETE account-scoped campaign, subject to lifecycle restrictions | rest/adAnalytics |
| ChatGPT Ads | POST v1/campaigns | GET v1/campaigns or v1/campaigns/{id} | POST v1/campaigns/{id} | POST v1/campaigns/{id}/archive; irreversible | v1/ad_account/insights or campaign insights |

Google: [campaign operations](https://developers.google.com/google-ads/api/docs/campaigns/create-campaigns), [mutate](https://developers.google.com/google-ads/api/rest/common/mutate), [reporting](https://developers.google.com/google-ads/api/docs/reporting/overview). v26 docs verified. Budget resources and campaign type requirements are distinct from the campaign itself; creating a campaign does not create deliverable ads.

Meta: [official collection](https://www.postman.com/meta/facebook-marketing-api/overview), [create request](https://www.postman.com/meta/facebook-marketing-api/request/q8owgyc/creating-campaign-l3). Collection examples can contain old versions; do not copy their Graph version without checking supported releases. Placement eligibility, special-ad categories, page/Instagram identity, ad sets, creatives, and permissions must be validated separately. Destructive behavior is not yet independently verified.

LinkedIn: [campaign management](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/ads/account-structure/create-and-manage-campaigns?view=li-lms-2026-10), [reporting](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/ads-reporting/ads-reporting?view=li-lms-2026-10). Versioned headers, approved product access, account roles, and required campaign targeting/bidding fields remain prerequisites.

ChatGPT: [campaigns](https://developers.openai.com/ads/api-reference/campaigns), [insights](https://developers.openai.com/ads/api-reference/insights). Uses a dedicated Ads API key, separate from OpenRouter. Lifetime budget is in micros. Supported creates can use Idempotency-Key. Updates use POST rather than PATCH. Preserve account timezone, currency, and attribution windows.

Each live mutation must bind user approval to an exact payload and authorized account, record remote IDs, and reconcile uncertain network outcomes before retrying. Jev recommendations cannot authorize operations. WBR may combine compatible metrics across platforms for its overall scorecard; platform scorecards remain separate. Token-based adapters, encrypted credential storage, and Google refresh support are implemented; see live-setup.md for exact limitations. Browser OAuth onboarding and real-account acceptance remain pending.
