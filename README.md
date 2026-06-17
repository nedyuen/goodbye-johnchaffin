# Farewell, John! — Tribute Site

A React + Tailwind web app where colleagues leave farewell messages, answer fun questions, and share photos for John Chaffin.

## Stack

- Vite + React 18
- Tailwind CSS (navy/white/gold Tottenham-inspired theme)
- Supabase (Postgres + Storage + Edge Function)

---

## 1. Supabase setup

### Create a project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Note the **Project URL** and **anon public key** from **Settings → API**.

### Run the SQL

In **Project → SQL Editor**, paste and run the full contents of `supabase/setup.sql`.

This creates:
- `questions`, `messages`, `photos`, `site_config` tables
- `messages_public_feed` view (private-message-safe)
- RLS policies on all tables and storage
- `increment_reaction` function (security definer)
- Storage bucket `memory-wall-photos`
- 15 seed questions

### Set the deadline

The SQL seeds `collection_deadline` as `2026-07-18`. Update it in the `site_config` table:

```sql
update site_config set value = '2026-07-31' where key = 'collection_deadline';
```

---

## 2. Environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

---

## 3. Deploy the Edge Function

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) must be **running** before you can use the Supabase CLI to serve or deploy Edge Functions.
- [Supabase CLI](https://supabase.com/docs/guides/cli): `npm install -g supabase` or via the OS-specific instructions.

### Set the PIN secret

```bash
supabase secrets set JOHN_PIN=your_chosen_pin --project-ref YOUR_PROJECT_REF
```

Never put the PIN in `.env` or any frontend file — it must only exist as a server-side secret.

### Deploy

```bash
supabase login
supabase functions deploy verify-pin --project-ref YOUR_PROJECT_REF
```

The function file must be at `supabase/functions/verify-pin/index.ts` (already the case). Deploying with any other path will fail with an "entrypoint path does not exist" error.

---

## 4. Run locally

```bash
npm install
npm run dev
```

The site will be available at `http://localhost:5173`.

To test the `/john` PIN view locally, the Edge Function needs to be running locally too:

```bash
supabase start          # starts local Supabase stack (requires Docker)
supabase functions serve verify-pin
```

Then set `VITE_SUPABASE_URL=http://127.0.0.1:54321` in your `.env` while developing locally.

---

## 5. Build for deployment

```bash
npm run build
```

Output goes to `dist/`. Deploy the `dist/` folder to Netlify or Vercel.

- **Netlify**: the `public/_redirects` file is automatically picked up.
- **Vercel**: `vercel.json` at the project root configures the catch-all rewrite.

Both ensure that navigating directly to `/john` or any other client-side route doesn't return a 404.

---

## Replacing the hero placeholder

The hero currently shows "JC" initials in a circular badge. To use John's actual photo:

1. Add a photo (e.g. `john.jpg`) to the `public/` folder.
2. In [src/components/Hero.jsx](src/components/Hero.jsx), replace the `<span>` initials block with:
   ```jsx
   <img src="/john.jpg" alt="John Chaffin" className="w-full h-full object-cover" />
   ```

---

## Privacy model

- **Public messages**: visible to everyone on the wall; name, team, message, and fun-question answer are all shown.
- **Private messages**: the submitter's full content is stored in Postgres but never returned to the public feed. The public wall shows a ghost card: only `"Someone left a private message for John ❤️"` with no content.
- **John's view** (`/john`): the PIN is verified server-side by the `verify-pin` Edge Function, which uses the service-role key to bypass RLS and return all messages including private ones. The PIN never appears in frontend code.
