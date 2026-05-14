# LLM Gateway Lite

Monorepo for a **Gemini-first AI orchestration** demo: context system, routing, LangGraph pipeline, evaluation, and observability (see roadmap in project docs).

## Layout

- `frontend/` — Next.js (latest) + Tailwind
- `backend/` — NestJS API
- `shared/` — shared TypeScript types

## Quick start (local)

1. Copy `.env.example` to `.env` at the **repo root** (Nest also loads `backend/.env` if you prefer).
2. `docker compose up -d` for Postgres (pgvector) + Redis.
3. `cd backend && npx typeorm-ts-node-commonjs migration:run -d src/database/data-source.ts`
4. `npm install` at the repo root.
5. `npm run build`
6. `npm run start:backend` — health: `GET http://localhost:3000/health`
7. Chat (needs API keys + seeded or created session id):
   - `POST http://localhost:3000/chat` JSON `{ "sessionId": "<uuid>", "message": "Hello" }`
   - `POST http://localhost:3000/chat/stream` same body (SSE: `meta`, `token`, `done`)

Optional seed: `npm run seed -w backend`

## Scripts (root)

- `npm run build` — builds `shared`, `backend`, and `frontend`
- `npm run start:backend` — Nest watch mode
- `npm run dev -w frontend` — Next.js dev server

## Roadmap alignment

Core API: providers, heuristic router, LangGraph agent (`prepare → route → execute → evaluate → recovery`), chat + SSE stream. **Evaluation**: ~20% sampled Gemini judge (coherence + completion) + TS fenced-block syntax; persist to `evaluations` when sampled. Override with `EVAL_FORCE=true`, `EVAL_SAMPLE_RATE=0.2`, or `__eval_force__` / `__eval_low__` in the user message. Next: dashboard (Session 8), deploy polish.
