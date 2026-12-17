# Jobboard
Personal job discovery and tracking. Next.js, Supabase, Vercel. **Not yet installed, built or tested.**

## Deploy
1. Supabase: create a project and run `supabase/migrations/0001_init.sql` in the SQL editor.
2. Authentication: add your user (email and password, auto-confirmed), then disable new sign-ups.
3. Push this folder to a GitHub repository.
4. Vercel: import it and set the four variables in `.env.example` (`CRON_SECRET`: 32+ random characters).
5. Deploy, sign in, press Refresh jobs. A daily cron syncs afterwards.
6. Phone: open the site, then use the browser's "Add to Home Screen".

Local: `npm install`, `npm audit`, copy `.env.example` to `.env.local`, `npm run dev`. Checks: `npm run typecheck`, `npm test`, `npm run build`. Commit the generated `package-lock.json`.

## Sources
- Jobicy: credit and link to the listing. https://jobicy.com/jobs-rss-feed
- Remotive: 24-hour delay, credit and link, few requests per day, no resubmitting to other job boards. https://remotive.com/remote-jobs/api

Each is synced at most every 6 hours. Re-read the terms before going live.

## Troubleshooting
- A source shows `error`: see `provider_sync_logs.error_message`.
- Sign-in fails: check the Supabase URL, anon key and that the user is confirmed.

## Not built yet
Dashboard and charts, notifications, drag and drop, timeline view, hide job, filter presets, salary and other advanced filters, Remote OK and Adzuna, offline page, PNG icons, light/dark toggle, integration and end-to-end tests, Tailwind/shadcn.
