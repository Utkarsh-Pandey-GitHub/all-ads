# REA setup plan awaiting approval

Preview command (completed, read-only):

```sh
npx --yes rea-agents@latest setup --client codex --dry-run --json
```

Resolved package: rea-agents 6.8.0. Result: planned; appliedActions is empty.

1. Update /Users/home/.codex/config.toml with a local REA MCP registration running npx -y rea-agents@6.8.0 mcp. Preserve unrelated settings. Setup proposes /Users/home/.codex/config.toml.rea.backup as the backup destination.
2. Install the matching workflow skill and references under /Users/home/.agents/skills/reverse-engineer-anything.

This is a user-level Codex registration, available across Codex projects. No other coding clients or native analysis engines are selected. No additional provider environment variables are proposed.

After explicit approval, run the reviewed setup with --client codex and --yes, verify the scoped registration and installed skill using REA doctor, and test MCP initialization/tool discovery. A Codex restart/reconnect may be required for tool visibility in this chat. Registration checks alone do not establish a live connection.

Then use REA's documented website-analysis workflow on https://www.mintlify.com/, save design/animation findings, apply verified observations to the existing Expo app, and run type checks, the Web build, and visual verification.

Official setup reference: https://github.com/morluto/rea/blob/main/docs/installation.md

Approved and applied. Verification passed: Codex registration, skill identity, MCP initialize, tools/list (229 tools), and binary_session. Design analysis completed through REA CLI; see docs/design/mintlify-rea-findings.md.
