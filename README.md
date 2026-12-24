# Tokenfold · LLM Cost Optimizer

Tokenfold helps developers, founders and engineering teams estimate their LLM API spend and compare lower-cost configurations. Enter one or more workloads to see monthly costs, annual savings estimates and task-specific alternatives across six providers.

## Problem

Many engineering teams rely on expensive frontier models for
workloads of varying complexity. As usage grows, opportunities
to reduce costs through model selection, prompt caching, batch
processing, and intelligent routing are often overlooked.

LLM Cost Optimizer aims to make these opportunities measurable
through transparent, deterministic cost calculations and
evidence-backed model recommendations.

## Quick start

Use Node.js 22.24.0 and npm. The manual calculator and tests work without credentials.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Select **Try an example**, then **Calculate savings**. This sample should show $1,725.00 in current monthly spend with the December 23 rate snapshot. Change the routing share or commitment to see the estimate move.

Run `npm run check` for lint, type checks, unit tests and a production build. Run `npm start` after building to try the production server. [Test instructions](TESTS.md) also describe the separate PostgreSQL check in CI.

## Optional AI intake and deployment

Create an untracked `.env.local` using [.env.example](.env.example). For AI intake, apply [the reservation migration](supabase/intake.sql) once in a Supabase project. Set server-only `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `INTAKE_IP_SECRET` and a dedicated `GEMINI_API_KEY`. Use an independent random IP secret of at least 32 characters. Never use a public client prefix for these values. See [the full prompt and operating limits](PROMPTS.md).

For Vercel, import this repository as a Next.js project with the repository root as the project directory. Use Node 22 and the default build command. Add the above server variables for the environments that need intake. All environments using one provider key must share its quota store. Verify the deployed manual path, extraction, failures and quota enforcement. On other production hosts, AI stays disabled until a trusted client address is configured.

## Public reports and optional email

For a new Supabase project, apply [reports.sql](supabase/reports.sql) once as the project database owner. It creates a separate private schema with RLS, no browser or service table access, and three service-only public RPCs. It can coexist with intake or run independently. Keep the Supabase project URL and backend `sb_secret_` key server-side. Set `APP_URL` to the canonical HTTPS origin without a path (local development can use http://localhost:3000). For `REPORT_IP_SECRET`, use 32 independent random bytes encoded as hex. Restart after configuration. Production writes require Vercel’s trusted client IP header. Local dev uses one shared bucket.

After calculating, choose **Create public link** to save the displayed scenario. Anyone with the URL can redistribute the immutable estimate. No login, pasted text or contact is needed. The server accepts JSON up to 8 KiB, validates up to ten workloads and recalculates all totals. Changing assumptions starts a fresh share flow. Version 1 freezes model labels, usage, assumptions and USD estimates. Keep its reader when adding new versions.

**Email me this report** is available in the results view that created the link. The server signs the report ID with a separate message prefix using `REPORT_IP_SECRET`. Only the creation response includes this token. React keeps it in memory and sends it in the email request’s `Authorization` header. Reloading the page or changing the scenario clears it. Rotating the secret invalidates existing tokens. The public link remains readable. Keep authorization headers and request and response bodies out of logs.

Submitting the email form stores the address and optional preferences privately. Use `RESEND_API_KEY` and an authorized `EMAIL_FROM` for delivery. Missing sender configuration still saves the lead. Each report and normalized address can reserve only once, even after an ambiguous failure. Acceptance by Resend does not prove inbox delivery. The call option appears above $1,000 monthly savings. Price alerts are opt-in below $50 or at most 5% savings. These preferences record interest only.

Each report RPC has a 15-second deadline. The browser allows 25 seconds to create a report and 45 seconds to request email, including the report lookup, lead reservation and up to five seconds for Resend. A timeout can leave a write unconfirmed. The app never retries it automatically.

Rolling hourly limits are 20 snapshots and five email attempts per IP, with three attempts per normalized address across reports. Reservations include duplicates within quota. IPs use keyed hashes. Old quota rows are pruned during subsequent reservations. Reports and leads persist until owner removal. Decide retention and deletion procedures before public rollout.

## Decisions

1. Share a TypeScript validator across the browser and route. This keeps runtime checks consistent at the cost of shipping validation code to the client.
2. Calculate costs in the browser. Manual use stays responsive and private, and the server independently recalculates shared snapshots.
3. Keep a versioned rate snapshot. Reports are reproducible, but prices and model IDs need regular checks against [official sources](PRICING_SOURCES.md).
4. Choose alternatives by eligible net cost and [task-specific tiers](MODEL_TIERS.md). This can surface a model with a higher list price. The breakdown shows that trade-off explicitly.
5. Reserve against conservative model limits before extraction. A small global allowance protects the budget at the expense of availability. The manual form remains usable when intake is unavailable.

## Project status

The calculator, reviewable intake and results screen are implemented. Hosted Supabase checks covered the reports migration, private lead storage, duplicate prevention and public snapshot privacy. The updated report deadlines and email authorization still need hosted verification. Real email delivery awaits an authorized test. Screenshots, the demo video and the live URL will be added after deployment.

See [architecture](ARCHITECTURE.md), [build log](BUILD_LOG.md) and [AI assistance notes](RETRO.md).
