# OpenRouter AI routing

Server-only configuration in apps/api/.env (ignored by version control, mode 0600 locally). Never expose OPENROUTER_API_KEY through EXPO_PUBLIC variables. Replace the key shared in chat before production.

Business understanding and strategy prose: openai/gpt-6-luna-pro at POST https://openrouter.ai/api/v1/chat/completions. JSON responses are validated with Zod. No automatic model substitution is performed.

Strategy channel selection: typesafe/jev-1.14 at POST https://openrouter.ai/api/alpha/decisions. Uses state plus a named choice question with criteria. Typed responses include choice, confidence, and probabilities. Unknown choices are rejected; confidence under 0.7 produces no channel allocation and asks for further evidence. Jev Router is a separate model routing product and is not used for these decisions.

An AI recommendation is advisory and cannot replace authentication, organization isolation, validation, or explicit human approval. No AI tools can publish ads or change budgets. Metrics remain deterministic and platform-specific. The server uses a 30-second request timeout and sanitizes upstream errors. No silent demo fallback occurs after a configured provider fails.

Official sources: [Jev API example](https://openrouter.ai/blog/insights/what-is-jev/), [Jev model](https://openrouter.ai/typesafe/jev-1.14), [structured outputs](https://openrouter.ai/docs/guides/features/structured-outputs), [model catalog](https://openrouter.ai/api/v1/models). Both Jev Decisions and Luna Pro generation passed small authenticated smoke requests on November 6, 2026. Automated tests use fixtures rather than paid requests.
