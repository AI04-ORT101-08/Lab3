# CLAUDE.md – Team Board

## Summary
Single-board task tracker for small student teams. Entity: `Task` (title, assignee, status, createdAt). Spec: `docs/PRD.md`. No auth in v1.

## Stack
- Frontend: React + Vite + TypeScript (`client/`)
- Backend: Node.js + Express + TypeScript (`server/`)
- DB: Prisma + SQLite (PostgreSQL later)
- Validation: zod
- One repo, npm workspaces (`client`, `server`)

## Commands (run from repo root)
- Install: `npm install`
- DB migrate: `npm run db:migrate` (creates `server/prisma/dev.db`)
- Dev (API :3001 + client :5173): `npm run dev`
- Build: `npm run build`
- Test: `npm test`
- Lint / typecheck: `npm run lint`

## Structure
```
client/src/   main.tsx, App.tsx, api.ts, styles.css
server/src/   index.ts, app.ts, db.ts, validation.ts, routes/tasks.ts, *.test.ts
server/prisma/schema.prisma
docs/PRD.md
```

## Conventions
- TypeScript strict; no `any` in new code.
- All API input validated with zod in `server/src/validation.ts`.
- Errors are JSON: `{ "error": "message" }`; 400 validation, 404 missing.
- API lives under `/api/<entities>`; the client calls it only through `client/src/api.ts`.
- Plain CSS, no UI library.

## Workflow rules
- Plan first: show the plan and file list, wait for approval.
- Never commit to `main`; use a feature branch and a PR.
- Never read or edit `.env`; update `.env.example` instead.
- Do not add dependencies without asking.
- Only implement what is asked. List suggestions separately.
- Update this file when commands or structure change.

## Rules learned (Lab 3)
- One user story per branch and per PR. Branch name: `feat/us-XX-<name>`.
- Use plan mode for anything touching several files; record the plan in `docs/notes/us-XX.md`.
- No `any`: use Express types (`Response`, `Request`). A reviewer already flagged this once.
- API tests live in `server/src/*.test.ts` and use `server/.env.test` (separate SQLite file); never test against the dev DB.
- The Express app is built in `server/src/app.ts` (`createApp`); `index.ts` only starts the server.

