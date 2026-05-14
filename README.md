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
7. Optional seed: `npm run seed -w backend`

## Scripts (root)

- `npm run build` — builds `shared` then `backend`
- `npm run start:backend` — Nest watch mode
- `npm run dev -w frontend` — Next.js dev server

## Roadmap alignment

Sessions 1–2 scaffold and database layer are in place. Next: provider abstraction, router, LangGraph graph, evaluation engine, dashboard UI, deployment polish, and case-study README.
