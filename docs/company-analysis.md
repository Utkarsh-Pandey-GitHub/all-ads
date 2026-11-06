# Company and app analysis

The Business tab starts a REST analysis job from any public HTTPS company/product URL, a supported uploaded app package, or both. Company name and description are optional. The description provides additional owner context; it does not replace inspection.

1. Inspect up to six public HTML pages, structured metadata, product/pricing/about links and up to three same-origin JavaScript assets. HTTPS fetches pin a validated public DNS address, revalidate redirects, and cap time/bytes. Local/private destinations (including mapped IPv4 and private NAT64 destinations) are rejected.
2. Start an isolated, version-pinned REA 6.8.0 MCP process for the submitted target. JavaScript/ASAR uses `analyze_javascript_application`; APK/IPA/ZIP uses `open_binary` and `inspect_artifact`. APK deep code inspection additionally uses `inspect_android_package` when Java/JADX is configured. Programs are not launched. Downloaded script identities retain their original URLs and SHA-256 digests. REA summaries, complete exported Evidence bundles and explicit partial-coverage limitations are stored per job.
3. Run three source-cited OpenRouter web searches: company/market; current industry trends/news; advertising/measurement. These use the configured Luna model and the documented `web` plugin with the Exa engine. No separate search key is needed. Search annotations are retained; an uncited search stops the job instead of inventing current facts.
4. Ask Jev exactly 100 independent typed-choice questions in ten batches. The versioned question bank covers ten marketing categories and cites the primary sources that informed the frameworks. Each question includes `insufficient_evidence`. Company facts and current research—not generic framework references—ground its answer. Persist choices, confidence, probabilities and request/model IDs after every batch.
5. Luna writes a validated company/marketing report from the collected evidence and all 100 answers. It labels hypotheses, limitations and unknowns, explains the offer and buying journey, and proposes measurable experiments. Accepting the report creates an **unapproved** business profile. The existing profile/strategy approval workflow remains in place. Strategies created from these profiles receive the research and 100 answers too.

## API

All endpoints require the workspace bearer session. No third-party tokens are returned.

| Method/path under `/api/v1/analysis` | Purpose |
|---|---|
| `POST /artifacts` | `{name,base64}` app upload, max 12 MB: JS/MJS, ASAR, APK, IPA, ZIP |
| `POST /jobs` | `{url?,artifactId?,name?,description?}`; URL or artifact required |
| `GET /jobs` | Job history, active/interrupted state |
| `GET /jobs/:id` | Progress, evidence, research, 100-answer ledger, report |
| `POST /jobs/:id/resume` | Continue after failure/interruption; reuse checkpoints |
| `POST /jobs/:id/accept` | Idempotently create draft business profile |
| `GET /questions` | Versioned question bank and framework source references |

`OPENROUTER_API_KEY` is required. Defaults are `typesafe/jev-1.14` for decisions and `openai/gpt-6-luna-pro` for research/writing; existing model environment overrides still apply. REA is a backend dependency; end users do not install a coding-agent plugin. It inherits only selected runtime/provider environment variables, not advertising or AI secrets.

## Coverage and operation

A URL cannot reveal private screens, server source, all runtime behavior or arbitrary app internals. A page exposing no eligible scripts is explicitly marked as having no REA code inspection; its HTML is still analyzed. App-store links inspect the public listing, not the installed binary. Upload an app package to inspect the artifact itself. APK/IPA archive inventory alone does not establish feature behavior; missing native/JADX providers and incomplete inspection stay visible. No account login, purchase, form submission, app execution or ad spend is performed by this job.

Jobs, uploads and REA files live under `DATA_DIR/analysis/{org}/{job}` with owner-only files. The worker is currently a single Node process with at most two active jobs and one per workspace. Restarts retain checkpoints; the UI offers resume for interrupted jobs. This is not yet a distributed BullMQ worker. Limit: 50 jobs and 10 uploaded packages per workspace. Research and Jev calls use OpenRouter credits; actual duration varies with page count, REA/provider availability and model latency. Failed batches are not reported as completed answers.

Primary API references: [REA](https://github.com/morluto/rea), [OpenRouter web search](https://openrouter.ai/docs/guides/features/plugins/web-search), [OpenRouter Jev Decisions](https://openrouter.ai/blog/tutorials/how-to-use-jev/). Research-framework links are available in `apps/api/src/analysis/questions.ts` and the question API.

Final-report writing sends the actual Zod validation schema as OpenRouter `json_schema` with strict mode, including short-label limits (`industry`: 300 characters, experiment `channel`: 100). One bounded correction attempt handles invalid JSON/schema output or output truncation. Authentication and network failures are not automatically retried. The final writer receives all 100 question decisions but excludes duplicated graph transport data and probability tables already retained in the ledger. Long report calls allow up to 180 seconds; errors while reading a timed-out response are distinguished from malformed JSON. Failed reports preserve safe model/request/field diagnostics and all completed checkpoints.
