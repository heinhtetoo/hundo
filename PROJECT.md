# PROJECT.md — Hundo

Per-project contract. Read this alongside the global `STACK.md`. Where the two
disagree, **this file wins for this repo** — but every disagreement is recorded in
§3 as a _legacy pattern_ with a migration stance, not as a silent exception.

Agents (PM, Build, Judge) must load this file before planning or reviewing any
Hundo ticket.

> **Status: pilot project.** Hundo is the first repo the agentic pipeline operates
> on. Expect this file to change more often than others in the first ten tickets.

---

For a plain-language tour of the deployment — what runs where, how a request
travels, where the secrets are and what to check when something breaks — see
`docs/ARCHITECTURE.md`.

## 1. What Hundo is

A personal game-backlog tracker. Users search a game catalog (RAWG API), add titles
to a private backlog, and track status / rating / hours / notes per entry. A profile
screen aggregates stats (completion ring, top genres, total hours, top-rated games).

Multi-user, private per user. No social features, no OAuth, no platform sync.
Full product scope, user stories, and rationale live in `Hundo_PRD.md` — that
document remains the source of truth for **what** Hundo does; this file governs
**how** it is built and what agents may do to it.

Blast radius: personal portfolio piece with a public demo. A bad merge is
embarrassing, not an incident. Rollback = redeploy previous image tag.

## 2. Architecture (as-is)

Monorepo, two deployables:

```
client/   React 18 SPA — Vite, Tailwind, TanStack Query, React Router v6,
          React Hook Form + Zod, react-hot-toast
server/   Express API — JSON only, all routes under /api/v1/, raw SQL on
          node-postgres, JWT auth in httpOnly cookies, node-pg-migrate
```

**Integration branch:** `dev`

**Install:** `npm run ci:all`

**Branch model.** `dev` is the **integration branch**: every ticket branch is cut
from it, every PR targets it, and it is what `git worktree add` starts from.
`main` is the repository default and the deploy branch — Vercel and the OCI
Actions workflow both fire on push to it, except that a push changing only
`*.md` / `docs/` does not start the Actions workflow.

`main` advances **only** by fast-forward from `dev`:

```bash
git checkout main && git pull
git merge --ff-only dev && git push origin main
```

Nothing else may land on `main` — no direct commits, no PRs, no hotfixes. A
`--ff-only` failure means that rule was broken; fix the cause, do not force it.

Two consequences agents and the orchestrator must know:

- `gh pr create` defaults to the repository default branch. Always pass
  `--base dev`.
- GitHub auto-closes a linked issue only when the PR merges into the **default**
  branch. PRs merge into `dev`, so **the orchestrator closes the issue by hand**
  after merge.

- **Frontend** deploys to Vercel from `main`. Vercel rewrites proxy `/api/*` to the
  backend so cookies stay same-origin (this is what keeps Safari ITP off your back —
  do not "simplify" it away).
- **Backend** deploys as a Docker container to the OCI 3-core box, exposed via
  Tailscale Funnel (`/hundo/` → `http://127.0.0.1:3000`). `BASE_PATH=/hundo/api`
  makes Express strip the tunnel prefix. The container publishes on
  `127.0.0.1:3000` only — the box is shared with five other stacks.
  **Visitor address for the auth rate limit.** Vercel's `/api` route in
  `client/vercel.json` sets an `x-origin-secret` header from `ORIGIN_SECRET`.
  Express trusts exactly one proxy hop (`trust proxy` = `1`), so `req.ip` is
  the `X-Forwarded-For` value Tailscale Funnel writes, which a caller cannot
  forge. The auth limiter keys on Vercel's `x-real-ip` only when
  `x-origin-secret` matches `ORIGIN_SECRET` (constant-time) and `x-real-ip` is
  a valid IP address. Otherwise, including when `ORIGIN_SECRET` is unset or
  empty, it keys on `req.ip`. `ORIGIN_SECRET` lives in Vercel project settings
  and in `/etc/hundo/.env`. The one-hop trust and the `x-origin-secret` /
  `x-real-ip` header names are tied to Vercel and Tailscale Funnel and are
  fixed in application code (`server/src/app.js`,
  `server/src/middleware/authRateLimiter.js`): any host move must revisit
  them, because with no proxy in front a client could set `X-Forwarded-For`
  and pick its own `req.ip`.
- **Postgres** runs in a container on the same box on the named Docker volume
  `hundo_postgres_data` under `/var/lib/docker/volumes/` — **not** block storage.
  The app connects as `hundo_app`, which owns the `hundo` database but is **not**
  a superuser; `postgres` is retained for admin only and must never appear in the
  app's `DATABASE_URL`.
- **Production config** lives in `/etc/hundo/` on the host, root-owned:
  `docker-compose.prod.yml`, `.env` at `0600`, and `init-db.sh`. The repo's
  `deploy/` directory is the single source for those files plus
  `/usr/local/bin/deploy-hundo`, installed by `scripts/setup-deploy-host.sh`.
  Applied **by hand, never by CI** — the compose file controls volume mounts,
  so a pipeline able to rewrite it could mount the host filesystem.
- **CI/CD**: GitHub Actions on push to `main` (not a push that changes only
  `*.md` / `docs/`) — Vitest suite, then deploy. A PR into `dev` runs the
  tests but never deploys. Deploy runs over
  **OpenSSH on port 7422** (tailnet-only) as the CI-only `hundo-deploy` account.
  Port 22 on the tailnet is Tailscale SSH, which authenticates by tailnet
  identity and ignores `OCI_SSH_KEY`, so it cannot serve a tagged CI runner.
  `authorized_keys` pins a forced command, so sshd runs
  `/usr/local/bin/deploy-hundo` as root and discards whatever the action sends.
  Images are tagged `:latest` and `:<sha>`. Vercel deploys via its own GitHub
  integration.
- Migrations run from the Docker entrypoint on container start.

Design system: dark only, the **Lamplight** palette (warm charcoal, five greys and
one yellow accent, set as `--*` variables in `client/src/index.css` and named in
`client/tailwind.config.js`). Young Serif for titles of 20 px and up, Figtree for
everything else, both served from `client/public/fonts/`. The accent is only for the
logo's stop, main buttons and the current selection. A status is always a colour
**and** a shape (`StatusMark`). Primitives live in `client/src/components/ui/`
(`Button`, `Icon`, `Logo`, `StatusMark`, `GameCover`, `Modal`, `Message`, `Note`,
`NotLoaded`, `CompletionRing`, `RatingBar`, `PileRing`, `RingPage`). Layout shells via
nested routes: `PublicLayout`, `AppLayout`, and `AnyLayout` for addresses that don't
exist. New UI composes these primitives — agents do not introduce new one-off colour
values or a second styling approach.

## 3. Deviations from `STACK.md` (legacy patterns)

Hundo predates the stack contract. These deviations are **accepted and documented**,
not bugs. Agents must conform to the _existing_ pattern in this repo unless a ticket
explicitly scopes a migration.

| #   | `STACK.md` law                       | Hundo today                                                                                                                                           | Stance                                                                                                      |
| --- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1   | TypeScript strict everywhere         | **Plain JavaScript**                                                                                                                                  | Migrate — server first (see §8 backlog)                                                                     |
| 2   | Next.js App Router monolith          | Vite SPA + separate Express API                                                                                                                       | **Keep.** No rewrite. Legacy-but-fine                                                                       |
| 3   | Drizzle ORM                          | Raw SQL via node-postgres                                                                                                                             | Keep for now; candidate migration after TS lands                                                            |
| 4   | DB-backed sessions                   | JWT access+refresh in httpOnly cookies, `password_changed_at` revocation, single-flight refresh wrapper                                               | **Keep.** Do not extend the JWT machinery; any new auth surface argues for sessions at the plan gate        |
| 5   | pnpm                                 | **npm** (three separate `package-lock.json` files; `--prefix` scripts, not real workspaces)                                                           | Migrate early — cheap, unlocks phantom-dep protection, collapses three lockfiles into one                   |
| 6   | Component tests exist                | Vitest + RTL in `client`, since #8                                                                                                                    | **Done** — harness landed in ticket #8 (Vitest + RTL, `client` test script)                                 |
| 7   | Playwright smoke pack                | None (ad-hoc runs only)                                                                                                                               | Add after the component harness                                                                             |
| 8   | Neon for Vercel-hosted apps          | Self-hosted Postgres on the box                                                                                                                       | **Keep.** Hundo's _app_ is box-hosted; the pairing law is satisfied                                         |
| 9   | Named exports, no default exports    | **Server: named** (`module.exports = { … }`). **Client: default exports, 33 files.** No barrel files anywhere                                         | Enforce on **changed files only**; no repo-wide sweep. Client conversion rides along with the TS migration  |
| 10  | ESM                                  | **Server is CommonJS**                                                                                                                                | Convert as part of the server TS migration, not before — one ticket, one disruption                         |
| 11  | Shared ESLint + Prettier config      | **Neither tool is installed.** No `.eslintrc*`, no `eslint.config.*`, no `.prettierrc`. `code-style.md` states the 300-line rule; nothing enforces it | Migrate — see §8. Until then **no mechanical gate exists in this repo** and the Judge carries the full load |
| 12  | Node pinned via `engines` + `.nvmrc` | Pinned only by `server/Dockerfile` (`node:20-alpine`); client build inherits whatever Vercel picks                                                    | Migrate — one-line fix, bundle into the pnpm ticket                                                         |
| 13  | function components + hooks only, no class components | one class component, `client/src/components/ErrorBoundary.jsx`, because React 18 has no hook form of an error boundary               | **Keep** — error boundaries only; every other component stays a function component; revisit if React gains a hook form or a ticket adopts a library for it |

Everything in `STACK.md` **not** listed above applies to Hundo in full — including
the entire anti-preferences list, the suppression-comment ban, the
agents-never-touch-prod-credentials rule, and the deviation procedure itself.

## 4. Commands

Verified against the repo 2026-08-14. Not npm workspaces — the root delegates with
`--prefix`, and each package has its own lockfile.

**Which install to use.** `ci:all` runs `npm ci`, which never writes a
lockfile, so it is the only safe choice anywhere the tree must stay clean —
fresh clones, `git worktree` checkouts, CI, and any agent whose diff is
reviewed. `install:all` runs `npm install`, which may rewrite a lockfile, and
is for deliberately changing dependencies. Reaching for `install:all` in a
fresh worktree is what produced hundo#26.

```bash
# install everything
npm run ci:all                # fresh checkout / CI — leaves the tree clean
npm run install:all           # only when changing dependencies; may rewrite
                              # a lockfile

# local development
npm run dev                   # concurrently: server (node --watch) + client (vite)
npm run dev:server
npm run dev:client

# tests — Vitest + Supertest against a real test database (server),
# Vitest + RTL against jsdom (client)
npm test                      # root → server suite, then client suite
npm --prefix server run test              # vitest run
npm --prefix server run test:watch
npm --prefix server run test -- <path>    # single file
npm --prefix server run test:coverage     # vitest run --coverage (v8, no thresholds)
npm --prefix client run test              # vitest run
npm --prefix client run test:watch
npm --prefix client run test:coverage     # vitest run --coverage (v8, no thresholds)

# migrations — for the dev and prod databases only.
# The test database migrates itself; see the test-database notes below.
# TRAP: the node-pg-migrate v8 CLI loads server/.env itself, and that file
# points DATABASE_URL at the dev database `hundo`. A bare migrate:up therefore
# migrates `hundo`, not whatever you had in mind. Prefix the variable to win —
# dotenv never overrides one already set in the environment.
npm --prefix server run migrate:up
npm --prefix server run migrate:down
npm --prefix server run migrate:create -- <name>

# build
npm --prefix client run build
```

**Test database — read this before writing any test.**

- Connection resolves from **`DATABASE_URL`** in `server/vitest.config.js`, falling
  back to `postgresql://postgres:password@localhost:5432/hundo_test` when unset.
  A test-database guard in `server/src/test/assert-test-database.js` runs at import time
  from `setup.js`, before any truncation hook is registered, and aborts the suite
  unless the resolved **`DATABASE_URL`** names a test database.
  `server/src/test/resolve-database-url.js` owns the environment-or-fallback resolution.
- It is a **local Postgres instance**, _not_ the compose service (compose uses host
  `postgres`, database `hundo` — a different database).
- **The suite prepares its own database.** `globalSetup`
  (`server/src/test/global-setup.js`) runs once per `vitest` invocation, in the
  **main** process, in this order: resolve `DATABASE_URL` → test-database guard →
  create the database if absent → take a Postgres advisory lock
  (`server/src/test/lock-test-database.js`) → `node-pg-migrate` `up` with
  `migrationsTable: 'pgmigrations'`. It never migrates down and never drops
  anything. The guard runs before anything opens a socket, so the harness can
  never create or alter tables in `hundo` (#15).
- **Two runs never share the database at once (#66).** The lock lives on its
  own `pg` `Client` and is held until the run ends; Postgres frees it when the
  connection closes, so a killed run leaves nothing behind. A second run prints
  `Another test run is using this database: waiting for it.` and waits up to 5
  minutes, then fails. `test:watch` holds the lock for as long as it is open,
  so a second run beside an open watcher fails after 5 minutes.
- Consequences worth knowing: the role needs **`CREATEDB`** the first time on a
  host (never again, since the database is not dropped); `globalSetup` runs once
  per invocation, so under `--watch` a migration added mid-session is not picked
  up until the watcher restarts; and a ledger that has drifted from the files on
  disk is fixed by **dropping the test database**, never by editing
  `pgmigrations`.
- `globalSetup` must not import `server/src/db.js` — that module builds a `pg.Pool`
  at import time and nothing in the main process would close it, which hangs
  Vitest on exit. It also cannot use the repo's named-export convention: Vitest
  requires a bare exported function there.
- Two `node-pg-migrate@8` behaviours are load-bearing and were verified rather than
  assumed, so re-check them on any major bump: `runner({ databaseUrl })` closes the
  client it created (a caller-supplied `dbClient` would leak), and the runner already
  ignores dotfiles, so `ignorePattern` must **not** be passed — it replaces that
  default rather than extending it, which would feed `migrations/.gitkeep` back in.
- `NODE_ENV=test` no-ops rate limiting and email sending. RAWG is stubbed with fake
  data — no network calls, no quota burn, no flakiness. The exception is
  `server/test/auth-rate-limit.test.js`, which sets `NODE_ENV` to `production`
  with `vi.stubEnv` to test the limit.
- `setupFiles` truncates `backlog_entries`, `games`, `users`, `auth_tokens`, and
  `game_collections` after each test, and also before the first test of each
  file, so rows left by an interrupted run cannot fail the next one;
  `fileParallelism: false`.
- Never point the suite at a database holding real data.

- Node: pinned only by `server/Dockerfile` (`node:20-alpine`). Assume **Node 20**.

## 5. Conventions

- **Backend**: route handlers stay thin and pass errors to `next(err)`; the single
  centralized error middleware (four-arg, registered last) owns the response shape
  `{ error: { message, code } }`. Agents never handle errors inline in a route.
- **Validation**: Zod schemas on every request body; schemas shared with the client
  where the shape is the same.
- **API surface**: all routes under `/api/v1/`. Static routes are declared _before_
  parameterised ones (`/games/discover` before `/games/:rawgId`) — a real bug class
  in this repo, not a style preference.
- **RAWG**: all RAWG calls originate server-side; the API key never reaches the
  browser. Metadata is cached in the local `games` table on first add;
  curated rows cache in `game_collections` with 24h stale-while-revalidate.
- **Frontend**: server state via TanStack Query only (no client-state library);
  mutations invalidate the relevant query keys and fire a toast; forms via React
  Hook Form + Zod resolvers.
- **File size**: `max-lines: 300` per `STACK.md` (already stated in the repo's own
  `code-style.md`, currently unenforced). Grandfathered files, as of 2026-08-18 —
  a ticket that touches one splits it:
  - `server/test/auth.test.js` — 425
  - `server/src/routes/auth.js` — 325
  - `server/test/games.test.js` — 330
- **Existing agent context files**: the repo already carries `code-style.md` and
  `CLAUDE.local.md`. This `PROJECT.md` is the authority for pipeline work; those
  files must be reconciled with it (fold their content in, or have them defer to
  it) so agents never receive two conflicting sets of instructions.
- **Ownership checks**: every backlog mutation verifies the entry belongs to the
  authenticated user. This is a security invariant — a diff that touches
  `backlog` routes without preserving it is an automatic Judge bounce.
- **Test location**: client tests colocate with the module as
  `*.test.{js,jsx}` (`.jsx` for components, `.js` for plain modules like
  `api.js`); server tests live in `server/test/`. Both count toward the
  300-line cap.

## 6. Testing law (project-scoped)

Backbone is already in place and is the pattern to follow: **Vitest + Supertest
against a real Postgres test database**, no mocking of internal modules, TDD
(red → green → refactor), tests asserting HTTP-observable behaviour — status codes,
response bodies, database side effects — never internal implementation details.
Tests call `request(testServer)` (from `server/src/test/test-server.js`),
never `request(app)`: supertest's per-request `listen(0)` binds every address,
and macOS can then send the request to another program that holds that port on
`127.0.0.1`; `testServer` is one server per file, bound to `127.0.0.1` only.

A test that passes for the wrong reason is worse than no test. Cosmetic and
assertion-free tests are Judge-bounceable.

**Coverage gates (changed-line):**

| Area      | Threshold | Active from                    | Measured by                                                           | Enforced by    |
| --------- | --------- | ------------------------------ | --------------------------------------------------------------------- | -------------- |
| `server/` | **70%**   | ticket #1                      | `npm --prefix server run test:coverage`                               | Judge, by hand |
| `client/` | **50%**   | the ticket _after_ the harness | `npm --prefix client run test:coverage`                               | Judge, by hand |

**Measurement is manual until §8 item 3.** Vitest's thresholds are whole-project,
not changed-line, so the coverage command produces a report and the Judge reads
the changed files out of it. Diff-aware enforcement in CI arrives with the
ESLint/CI ticket. Until then a plan that cannot state its coverage position files
a `Deviations` entry rather than guessing a number.

**The harness ticket is exempt from the client gate.** Its own diff is
configuration plus test files, and test files are excluded — there is almost no
gated production code in it. It _activates_ the gate; it is not measured against
it. No `test:coverage` threshold is configured at that ticket, only the script and
the v8 provider.

Excluded from the gate: generated files, migrations, pure-presentational layout
components.

**Playwright smoke pack** (5–8 specs max, added after the RTL harness). Proposed
critical paths — confirm at the harness ticket's plan gate:

1. Register → verification → login
2. Login → search a game → open detail → add to backlog
3. Backlog: edit an entry's status/rating → persists after reload
4. Backlog: delete with confirmation
5. Profile renders stats for a seeded backlog
6. Unauthenticated visit to a protected route redirects to login

## 7. Security fences

- **`security`-labeled paths** — any diff touching auth routes, the token/refresh
  logic, `auth_tokens`, password hashing, or the ownership checks in backlog routes:
  top-tier model for Plan and Judge, full gates regardless of ticket class, never
  the cheap/mechanical lane.
- **Secrets**: `RAWG_API_KEY`, `RESEND_API_KEY`, `JWT_*` secrets, and the production
  `DATABASE_URL` live in `/etc/hundo/.env` (`root:root 0600`) on the host only,
  not in GitHub Actions secrets. GitHub Actions secrets hold only what `ci.yml`
  uses to deploy: `TS_OAUTH_*` and `OCI_*`. `ORIGIN_SECRET` has its own two
  places, Vercel project settings and `/etc/hundo/.env`; it is not a GitHub
  Actions secret.
  Agents get `.env.example` and local/test services.
  No exceptions, no deviations.
- **`DEMO_MODE`** returns verification tokens in API responses so recruiters can
  self-verify. It is a showcase affordance with a real weakness (a registrant can
  verify an address they don't own). It is **off by default** and deliberately
  **`true` in production** so the hosted showcase is self-serve; no ticket may
  extend its reach beyond the two endpoints it already touches without an explicit
  plan-gate deviation.
- Rate limiting is per-route with independent buckets; `refresh`, `logout`, and
  `/me` are deliberately unlimited. Changing either fact requires a deviation —
  the asymmetry is intentional, not an oversight.

## 8. Migration backlog (system-built, in priority order)

These are tickets the pipeline works through on Hundo, roughly in this order:

0. ~~Test-harness hygiene~~ — done (#4, Stage 1 hand-run). Truncation covers all five tables;
   **`DATABASE_URL`** is env-overridable behind a test-database guard.
1. ~~**Frontend test harness**~~ — done (#8). Vitest + RTL on the existing Vite
   setup, plus a `client` test script. _First orchestrated ticket._ Activates the
   client coverage gate at 50%.
2. **npm → pnpm + Node pin** — collapse three lockfiles into one, add `engines` and
   `.nvmrc` at Node 20. Small, mechanical, unlocks phantom-dependency protection.
3. **ESLint + Prettier from scratch** — not "adopt the shared config" but _create_
   it: Hundo has no lint tooling at all, so this ticket both builds the shared
   package in `styr` and wires Hundo to it (`max-lines: 300`, import restrictions,
   snapshot ban). Until it lands, Hundo has **no mechanical gates** and the Judge is
   the only line of defence — which is a reason to sequence it early.
4. **Server → TypeScript strict** — the big one, and it carries the CJS → ESM
   conversion with it. Excellent agent work: mechanical, verifiable, large diff no
   human wants to hand-write. Do it _after_ the lint and package-manager tickets so
   the gates are already watching.
5. **Client → TypeScript strict** — after the server migration proves the pattern;
   default → named exports rides along.
6. **Playwright smoke pack** — once the client is typed and the harness is mature.
7. _(Optional, later)_ Raw SQL → Drizzle, one module at a time.

Feature and bug tickets interleave freely with these; the migration list is a
standing backlog, not a freeze.

## 9. Verification status

Repo inspected 2026-08-14; all seven original questions resolved and folded into
§3, §4, §5, and §8. Remaining open items, none blocking the first ticket:

- [ ] Reconcile `code-style.md` and `CLAUDE.local.md` with this file (§5) — fold in
      or defer, so agents get one instruction set.
- [x] Confirm how CI provisions Postgres for the Vitest run today — a
      `postgres:16-alpine` service container on the default port.
      `.github/workflows/ci.yml` passes `DATABASE_URL` to the test step explicitly,
      rather than riding on vitest.config.js's fallback (#4). The separate migrate
      step is gone, and the service container no longer pre-creates `hundo_test`, so
      CI exercises the create-and-migrate path on every run (#15).
- [x] Add a `server` `test:coverage` script — the 70% gate has been unmeasurable
      since it was written. Done in hundo#7:
      `npm --prefix server run test:coverage`.
- [x] Decide whether `client` gets its own `vitest.config` or shares the root
      one when the RTL harness lands (harness ticket's plan gate) — decided:
      `client/vitest.config.js`, its own config. There is no root Vitest config
      to share (#8).
