# Antigravity Docs

A FumaDocs-based documentation app with AI chat, searchable content, and a clearer editorial design baseline.

## Run

```bash
pnpm install
pnpm dev
```

## Environment

Copy from `.env.example` and create `.env.local`.

```bash
OPENROUTER_API_KEY=your-openrouter-api-key
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet
```

## Key Routes

- `/` for the landing page
- `/docs` for the documentation hub
- `/api/search` for search
- `/api/chat` for AI chat
- `/llms.txt` and `/llms-full.txt` for LLM-readable exports

## Core Files

- `src/lib/source.ts` for docs source loading
- `src/lib/layout.shared.tsx` for shared navigation settings
- `src/app/api/chat/route.ts` for provider-backed AI chat
- `content/docs` for the project source of truth
