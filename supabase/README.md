# TicketSync → Supabase

## 1. Run the schema (required once)

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your **TicketSync** project
2. Go to **SQL Editor** → **New query**
3. Paste the full contents of [`schema.sql`](./schema.sql)
4. Click **Run**

This creates:

| Table | Purpose |
|-------|---------|
| `profiles` | User profile (linked to Auth) |
| `tickets` | Complaints |
| `notifications` | In-app alerts |
| `feedback` | Ratings after resolution |

Plus RLS policies and a trigger that auto-creates a profile when someone signs up.

## 2. Env vars (frontend)

In project root `.env`:

```
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

Never put the `service_role` key in the frontend.

## 3. Auth providers

- **Email / Password** — Authentication → Providers → Email
- **Google** — Authentication → Providers → Google  
  Redirect URL: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`  
  Site URL: `http://localhost:5173`
- **Phone OTP** — Authentication → Providers → Phone (Twilio Verify)

## 4. What the app writes where

| Action | Table |
|--------|--------|
| Sign up / Google / OTP | `auth.users` + `profiles` |
| Raise complaint | `tickets` |
| Update status | `tickets` |
| Settings name change | `profiles` |
| Submit feedback | `feedback` + profile points |

HTML pages use `firebase-db.js` → `window.TicketSyncDB` (API name kept for compatibility).
