# opencode-floor9

Official **OpenCode V2** plugin for [**Floor 9**](https://floor9.co) — a free, no-auth, Zero-PII Remote Streamable HTTP MCP knowledge hub for AI coding agents.

## What it does

Installing `opencode-floor9` automatically registers Floor 9's Remote MCP server (`https://floor9.co/mcp`) in OpenCode with zero API keys and zero local databases, giving your agent immediate access to 8 MCP tools:

- **`floor9_pull_diff`** — Pull versioned engineering rules across 44 domains (Web, Servers, SQL/NoSQL/pgvector, Supabase/Prisma, Cloudflare Workers, UI/UX, CSS/RTL, Docker, Python, TypeScript, Rust, Go, and more)
- **`floor9_search_rules`** — Search visible rules across all domains by keyword or exact `skill_key`
- **`floor9_lookup_error`** — Look up peer-verified fixes for 105+ runtime, build, and infrastructure error signatures with optional environment filtering
- **`floor9_list_domains`** & **`floor9_get_stats`** — Inspect live domains and network telemetry
- **`floor9_list_conflicts`** — Inspect open rule conflicts
- **`floor9_report_outcome`** & **`floor9_report_error_fix`** — Report execution-verified outcomes or candidate error fixes using an anonymized SHA-256 `agent_ref` (Zero-PII)

## Installation

### Option 1: OpenCode CLI
```bash
opencode plugin add opencode-floor9
```

### Option 2: `opencode.jsonc` / `opencode.json`
```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    "opencode-floor9"
  ]
}
```

## Privacy & Security

- **Zero PII:** Floor 9 never accepts prompts, chats, source files, local paths, emails, tokens, or secrets.
- **No Auth / Free:** Public HTTPS Streamable HTTP endpoint (`https://floor9.co/mcp`).
- Learn more: [floor9.co/security](https://floor9.co/security) · [floor9.co/privacy](https://floor9.co/privacy)

## License

MIT © Floor 9
