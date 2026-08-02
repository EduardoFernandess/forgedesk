# ForgeDesk

Support inbox for triage teams: tickets, comments, role-based access, and priority-driven SLA clocks.

## Stack

- **Next.js 15** (App Router) — UI and Route Handlers in one TypeScript codebase
- **Prisma + PostgreSQL** — typed persistence for users, tickets, and comments
- **jose + bcryptjs** — signed session cookies and password hashes
- **Zod** — request validation at API boundaries
- **Vitest** — unit coverage for SLA helpers
- **Docker Compose** — app + Postgres for local demos

## What was built

- Register / login with HTTP-only JWT cookie sessions
- Roles: `ADMIN`, `AGENT`, `REQUESTER` (requesters only see their own tickets)
- Ticket create/list/detail with status and priority updates for agents
- SLA due timestamps derived from priority; breach flag on list and detail
- Threaded comments on each ticket
- Seed users for local exploration

## Run locally

```bash
cp .env.example .env
# Start Postgres (Compose DB only or your own instance), then:
pnpm install
pnpm db:push
pnpm db:seed
pnpm dev
```

App: http://localhost:3001

Seed accounts (password `password123`):

- `admin@forgedesk.local`
- `agent@forgedesk.local`
- `user@forgedesk.local`

### Docker

```bash
docker compose up --build
```

Maps web to port **3001** and Postgres to host **5433**.

### Tests

```bash
pnpm test
```

## Design notes

SLA hours are computed in application code from priority so product rules stay easy to change without schema churn. Session tokens live in HTTP-only cookies to keep browser clients simple while avoiding localStorage token exposure.
