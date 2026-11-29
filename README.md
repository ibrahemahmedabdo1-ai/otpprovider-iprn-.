# otpprovider.iprn — core foundation (not yet build-tested)
## Run
1. Create a Neon project, copy `.env.example` to `.env`, fill it.
2. `npm install && npm run db:push && npm run db:seed && npm run dev`
Without RESEND_API_KEY, dev mode prints OTP codes in the terminal.
## Deploy
Push to GitHub, import in Vercel, add DATABASE_URL, AUTH_SECRET, RESEND_API_KEY, MAIL_FROM. Also add SEED_PASSWORD, SEED_EMAIL_DOMAIN, SEED_ADMIN_EMAIL; the vercel-build script creates tables and seeds. Banners: open /admin.
## Done
Schema, OTP auth API, idempotent credit posting, seed, demo landing page (AR/EN), quick access buttons, banner slideshow with /admin control.
## Not done
Auth screens, full RBAC, Client/Support dashboards, rest of Admin dashboard, payouts, tickets/chat, CSV/XLSX ingestion, audit log, DLR/CDR webhooks, full landing sections, per-IP rate limits, migrations, tests.
