# ServeFlow

A cafe management and ordering platform: customers browse a live menu and place
dine-in or takeaway orders, staff work them through a counter queue, and admins
manage the menu, retail catalogue and floor.

Built as a production-shaped application rather than a CRUD demo — the
interesting parts are the authorization model, the order state machine, and
what happens when two requests arrive at once.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Database | PostgreSQL (Neon) via Prisma 7 with the `pg` driver adapter |
| Auth | Auth.js v5 — credentials + Google, JWT sessions, role claims |
| Validation | Zod at every request boundary |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens) |
| Container | Multi-stage Docker build on the Next.js standalone output |
| CI | GitHub Actions — typecheck, lint, build, Docker build |

## Running locally

```bash
npm install
cp .env.example .env      # then fill in DATABASE_URL and AUTH_SECRET
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

`AUTH_SECRET` can be generated with `npx auth secret`.

Seeded accounts — all with password `password123`:

| Email | Role |
|---|---|
| `customer@serveflow.dev` | CUSTOMER |
| `staff@serveflow.dev` | STAFF |
| `admin@serveflow.dev` | ADMIN |

### With Docker

```bash
docker build -t serveflow .
docker run -p 3000:3000 --env-file .env serveflow
```

The image runs as a non-root user and binds `0.0.0.0`. `prisma/` is included so
`prisma migrate deploy` can be run as a release step.

## Architecture

Four layers, each aware only of the one beneath it:

```
Page / Component  →  Route handler  →  Service  →  Prisma  →  PostgreSQL
   (React)            (HTTP only)     (domain)
```

- **Services** (`src/lib/server/services/`) hold the domain rules and import no
  HTTP types. Server Components call them directly — no internal `fetch`.
- **Route handlers** (`src/app/api/`) only parse, authorize and map errors to
  status codes.
- **Client Components** are the only things that `fetch`, and they post to the
  same public API.

Authorization lives in `requireRole()` at the top of each page and route — never
in a layout, since layouts do not re-run on every navigation.

## Decisions worth explaining

**The client never sends money.** Checkout submits item IDs, quantities, option
IDs and notes. Every currency value is recomputed server-side in
`order-service.ts`. A request carrying a forged total has it discarded.

**Order lines are snapshots.** `OrderItem` stores `nameSnapshot` and
`unitPriceCentsSnapshot`, and `menuItemId` is nullable with `onDelete: SetNull`,
so a past order still renders correctly after the item is renamed, repriced or
deleted.

**The state machine is explicit.** `PLACED → CONFIRMED → PREPARING → READY →
COMPLETED`, with cancellation from the open states, encoded as a transition map.
Illegal jumps return **409**. Every change writes an `OrderStatusHistory` row
naming the staff member.

**Unauthorized order lookups return 404, not 403.** A 403 would confirm the ID
exists and turn the endpoint into a way to enumerate orders.

**Idempotent order creation.** `POST /api/orders` accepts an `Idempotency-Key`
header. The pre-check is only a fast path — the real guard is the unique index
on `Order.idempotencyKey`: concurrent submissions race to insert, one wins, and
the losers catch `P2002` and are served the winner's order. Replays return
**200** rather than 201, so a client can tell whether its first attempt landed.

**An order cannot complete unpaid.** Completion requires a settled
`PaymentTransaction`; cancelling closes the outstanding one so a cancelled order
never reads as money owed.

**`Product.effectivePriceCents` is denormalised on purpose.** Sorting by the
price a customer actually pays needs `COALESCE(salePrice, price)`, which Prisma's
`orderBy` cannot express, and sorting in memory would break pagination. The
invariant `effectivePriceCents === salePriceCents ?? priceCents` is maintained in
one function and never accepted from request input.

**No `$transaction` around reads.** Prisma runs nested writes in a transaction
already, so order creation is atomic without one. An explicit `$transaction`
pairing a paginated read with its count was removed after it timed out against
Neon's pooler under concurrent page queries — the consistency it bought was not
worth the failure mode.

## Money

All amounts are integer **cents** end to end, converted only at the display edge
(`src/lib/format.ts`). Tax comes from `TAX_RATE_BPS` in basis points (1300 = 13%);
the order service fails fast if it is unset rather than silently charging none.

## Routes

**Customer** `/` · `/menu` · `/shop` · `/checkout` · `/orders` · `/orders/[id]`
**Staff** `/staff` — live queue with status transitions and cash settlement
**Admin** `/admin/menu` · `/admin/shop` · `/admin/tables`
**Auth** `/login` · `/register`

API under `/api`: `menu`, `products`, `orders`, `tables`, `auth`.

## Not built yet

Stated plainly so nothing here is mistaken for more than it is:

- **JazzCash** — `PaymentProvider.JAZZCASH` is unused; payment is cash only
- **Redis caching and realtime** — the staff queue polls on a visibility-aware
  interval rather than receiving pushes
- **Automated tests** — behaviour has been verified manually and by ad-hoc
  scripts, not by a committed suite
- **Refunds** — `FAILED`, `EXPIRED` and `REFUNDED` payment states are unreachable
- **Email verification / password reset** — `VerificationToken` is unused
- **Admin user management and revenue reporting**

`Session` is unused by design: sessions are JWT, not database-backed.
