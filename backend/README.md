# TicketSync Backend

A functional Node.js + Express + MySQL API for TicketSync, built directly on top of
`database/schema.sql`. It's designed to serve **both** existing frontends —
the static HTML site and the React app — without either one having to change
its design.

None of the original frontend files (HTML, CSS, `global.js`, `src/`) were
modified. This is a standalone `backend/` project.

## 1. Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env: at minimum set DB_USER / DB_PASSWORD / JWT_SECRET
```

Create the database and load the schema + demo data:

```bash
npm run db:migrate   # runs database/schema.sql
npm run db:seed      # runs database/seed.sql
```

Start the API:

```bash
npm run dev           # auto-restarts on file changes (Node's --watch)
# or
npm start
```

The API runs at `http://localhost:4000` by default. Health check: `GET /api/health`.

## 2. Demo logins (after `npm run db:seed`)

All seeded users share the password **`Passw0rd!`**

| Email | Role |
|---|---|
| olivia@ticketsync.demo | Student (USER) |
| rahul@ticketsync.demo | Student (USER) |
| aarav@ticketsync.demo | Resolver (STAFF), IT dept |
| priya@ticketsync.demo | Resolver (STAFF), Plumbing dept |
| admin@ticketsync.demo | Admin (ADMIN) |

## 3. Why two auth mechanisms?

Your two frontends were built with different auth models, so the API supports both at once — one API, two ways in:

- **Static site** (`login.html`, `signup.html`) has no Firebase — it needs plain email/password. `POST /api/auth/login` and `POST /api/auth/register-institution` issue our own JWT (signed with `JWT_SECRET`).
- **React app** (`src/`) already calls Firebase directly for signup/login. The API accepts a Firebase ID token instead of our JWT, verifies it server-side with `firebase-admin`, and auto-creates a matching `users` row the first time it sees a given Firebase account.

`middleware/auth.js` tries our own JWT first, then falls back to Firebase — so every protected route works for both without any route ever knowing which frontend called it.

Firebase support is **optional**: if you don't fill in the three `FIREBASE_*` values in `.env`, that fallback is simply skipped and only local JWT auth works (fine if you're only wiring up the static site for now).

## 4. Role naming

The database stores `role` as `Student` / `Resolver` / `Admin` (unchanged from your original schema). Every API response translates this to `USER` / `STAFF` / `ADMIN` — the same constants already defined in `src/utils/roles.js` on the React app — via `src/utils/roleMap.js`. You never need to think about the DB spelling from the frontend.

## 5. Category reconciliation

Your two frontends use different category sets:
- React/demo data: `IT`, `Electrical`, `Hostel`, `Plumbing`, `Other`
- Static site's `raise-complaint.html`: `Hostel`, `Mess`, `Wi-Fi & IT`, `Repair`

Both sets now exist as real rows in the `categories` table (see the `[NEW]` comments in `database/seed.sql`), each with its own SLA rules, so `POST /api/tickets` works no matter which frontend sends the request — just pass `category: "Wi-Fi & IT"` (name) or `categoryId` (uuid). This is a stopgap, not a redesign: at some point you'll likely want to pick **one** canonical category taxonomy — that's a product decision, not something the backend should silently force.

## 6. API reference

All routes are prefixed with `/api`. All routes except `/health`, `/auth/login`, `/auth/admin-login`, `/auth/register-institution`, `/auth/register` require `Authorization: Bearer <token>`.

### Auth
| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/auth/login` | public | static site login.html |
| POST | `/auth/admin-login` | public | static site admin tab; rejects non-admin accounts |
| POST | `/auth/register-institution` | public | static site signup.html ("Create Institution") — creates tenant + Admin |
| POST | `/auth/register` | public | plain user signup (React SignupPage.jsx) |
| GET | `/auth/me` | any | resolves current session -> `{ user }`, used for role-based routing |

### Lookups
| GET | `/departments` | any |
| GET | `/categories` | any |
| GET | `/sla-configs` | any |

### Tickets
| Method | Path | Who |
|---|---|---|
| GET | `/tickets` | any (filtered by role — USER sees own, STAFF sees assigned/dept, ADMIN sees all) |
| GET | `/tickets/:id` | any (with access check) |
| POST | `/tickets` | USER — raise a complaint |
| PATCH | `/tickets/:id/status` | STAFF/ADMIN |
| PATCH | `/tickets/:id/assign` | ADMIN |
| POST | `/tickets/:id/comments` | any with access |
| POST | `/tickets/:id/feedback` | USER (ticket creator, after Resolved/Closed) |
| POST | `/tickets/:id/attachments` | any with access — `multipart/form-data`, field `file` |

Query params on `GET /tickets`: `status`, `priority`, `category`, `departmentId`, `slaStatus`, `search`, `page`, `limit`.

### Notifications
| GET | `/notifications?unread=true` |
| PATCH | `/notifications/:id/read` |
| PATCH | `/notifications/read-all` |

### Users
| GET | `/users/staff?departmentId=` | ADMIN — populates "assign to" dropdowns |

### Admin analytics (all ADMIN-only)
| GET | `/admin/stats` — admin-dashboard.html cards |
| GET | `/admin/sla-analytics` — admin-sla-analytics.html |
| GET | `/admin/dept-performance` — admin-dept-performance.html |
| GET | `/admin/resource-allocation` — admin-resource-allocation.html |

## 7. Wiring it up later (not done yet — deliberately, per your request)

Neither frontend calls this API yet:

- The **static site**'s forms currently have `onsubmit="handleSignIn(event)"` etc. with no such function defined anywhere — the forms don't do anything today. Wiring them means adding those handler functions (in a new `<script>` or `global.js`) that `fetch()` the endpoints above. No HTML/CSS needs to change for this.
- The **React app**'s `AuthContext.jsx` currently hardcodes `role = DEFAULT_ROLE`. Wiring it means calling `GET /api/auth/me` (with the Firebase ID token) after login and using the real `role` it returns instead of the hardcoded default.

Say the word and I can do either (or both) next.

## 8. What's intentionally not implemented

- **Billing** (`plans`, `subscriptions`, `invoices`): tables exist and are seeded, but there's no billing logic anywhere in either frontend beyond marketing copy on signup.html, so no endpoints were built for it. Easy to add if/when you need it.
- **Multi-tenant switching UI**: the schema fully supports multiple tenants, but both frontends currently assume a single institution, so the API defaults new accounts to `DEFAULT_TENANT_ID` unless an institution is created via `/auth/register-institution`.
