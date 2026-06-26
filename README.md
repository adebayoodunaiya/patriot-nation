# The Patriot Nation — The First Virtual Nation

A transparency-first civic platform for Nigeria. Real Supabase backend, 10 live modules, zero authentication gates.

## What's already live
- **Database**: Supabase project `patriot-nation` (`sscyiikoykijyrazypgg`) — schema, RLS policies, and seed data are deployed right now at `https://sscyiikoykijyrazypgg.supabase.co`.
- **Code**: this Next.js 16 app, fully built and type-checked, ready to deploy.

## Go live on Vercel (one command)
You already have Vercel set up locally. From this folder:

```bash
npm install -g vercel   # if you don't have the CLI yet
vercel deploy --prod
```

That's it — `vercel.json` already embeds the public Supabase URL/anon key as build-time env vars, so no extra setup is needed. Vercel will install deps, run `next build`, and give you a public `*.vercel.app` URL (you can attach a custom domain afterwards in the Vercel dashboard).

## Local development
```bash
npm install
npm run dev
```

## Stack
- Next.js 16 (App Router) + TypeScript + Tailwind v4
- Supabase (Postgres + RLS, public read, scoped public write for participatory actions)
- Recharts for data visualisation, Lucide for icons

## Modules
Dashboard · Command Structure · Leadership Pipeline · Community Projects · Membership Ecosystem ·
Patriot Academy · Community Issues · Business Opportunity Network · Achievements & Gamification ·
Patriot Hour Network · Manifesto

## Notes
- No login is required anywhere — by design, matching the "radical transparency" thesis. Public write actions (propose project, join movement, report issue, list business, vote) are rate-limited only by Supabase RLS, not auth.
- The National / State / LGA / Ward scope bar (top of every page) filters every chart, list, and stat live against Supabase.
