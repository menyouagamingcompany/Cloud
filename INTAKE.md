# Intake record: AI-Worker-Proxy

This repository holds a pinned copy of an OpenAI-compatible proxy for Cloudflare Workers. A client that speaks the OpenAI Chat Completions API (for example a roleplay site with a "custom proxy URL" field) sends requests to the Worker, and the Worker forwards them to Anthropic, Google, OpenAI, any OpenAI-compatible endpoint, or Cloudflare AI, with key rotation and provider failover.

## Origin

- Upstream: https://github.com/zxcloli666/AI-Worker-Proxy
- Commit copied: a7c5b35c43d94ca288de915fd0c329f091bf752b (19 September 2026, 122 commits on main)
- License: MIT, copyright 2025 "AI Worker Proxy" (LICENSE in this repo)
- Copied on 9 December 2026 by cloning the upstream at that commit. Every tracked file was copied except `.commit.sh`, the author's personal commit helper with a hard-coded Mac path. Nothing else was changed.
- The several GitHub repositories named "Janitor" with the same description are older forks of this one (for example necrodudeman/Janitor is a fork of jaidenh2025-maker/Janitor, 64 commits, September 2026). This copy is taken from the original.

## What was read before adoption

Every file under `src/`, plus `wrangler.toml`, `routes.json`, `package.json`, `.dev.vars.example` and `.github/workflows/deploy.yml`, was read in full before this copy was made. Findings:

- One network entry point (`src/index.ts` `fetch`). Outbound calls go only through the official `@anthropic-ai/sdk`, `openai` and `@google/genai` packages, or the Cloudflare AI binding, to whatever base URL the route configures. No other hosts appear anywhere in the source; the only URL in `routes.json` is NVIDIA's example endpoint.
- Provider API keys are read from Worker secrets by name (`ANTHROPIC_KEY_1` and so on) and are never logged. Log lines mention key index and provider only.
- Clients must present `PROXY_AUTH_TOKEN` as a Bearer token or `x-api-key`; the check is constant time, and a missing token rejects everything.
- No telemetry, no analytics, no dynamic code loading, no obfuscation. The `btoa`/`atob` use in `src/providers/google.ts` is JWT encoding for Google credentials.
- The deploy workflow runs on every push to `main`. Its lint job may push an auto-format commit back to the repository, and its deploy job stops with an error until `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` exist as repository secrets. Routes can be supplied through the `ROUTES_CONFIG` repository variable, split across `ROUTES_CONFIG_2` to `_9` if long.
- The pinned `@anthropic-ai/sdk` is 0.32.x. The example model names in `routes.json` are from 2025 and must be replaced with the model you intend to use.

## Not done here

- Not installed, built or deployed from this machine. No `pnpm install` was run.
- Not tested against any provider. "Reviewed source" is the evidence level for everything above.
- No secrets or route configuration were added.

## Checksums of the copied tree

See `INTAKE-MANIFEST.txt` for the SHA-256 of every file as copied.
