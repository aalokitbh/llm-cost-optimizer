# Tokenfold · LLM Cost Optimizer

[Open the live calculator](https://tokenfold-rho.vercel.app)

Tokenfold helps developers, founders and engineering teams estimate their LLM API spend and compare lower-cost configurations. Enter one or more workloads to see monthly costs, annual savings estimates and task-specific alternatives across six providers.

## Walkthrough

[Watch or download the silent demo](https://raw.githubusercontent.com/aalokitbh/llm-cost-optimizer/da458a2343ee8ce423796d0fb2e9924d155ec4de/docs/media/tokenfold.webm) · [Repository copy](docs/media/tokenfold.webm) · 36 seconds, WebM, 4.9 MiB

The demo uses the built-in synthetic example in a local production build. It raises the easy share from 20% to 30%, enables the hypothetical commitment and reviews the sharing disclosure without publishing a report. The screenshots below show the starting assumptions. The [production checks](TESTS.md#release-verification-for-pr-31) reproduce the same calculation on the deployed site.

### 1. Separate chat from overnight tagging

The sample uses 150,000 chat requests and 300,000 classification requests. Each line has its own quality floor, repeated prefix and tolerance for delay.

![Tokenfold editor with two synthetic workloads and their token counts](docs/media/workloads.png)

### 2. Check the savings by change

With no commitment, the sample falls from $1,725.00 to an estimated $82.60 per month. Test any proposed switch on your own quality checks before relying on the estimate.

![Monthly spend, estimated annual savings, contribution chart and scenario controls](docs/media/savings.png)

### 3. Keep the current model for harder requests

Routing 30,000 easy chats to Ministral while keeping 120,000 on Sonnet saves an estimated $170.44 per month against the same primary with batch and cache pricing. This comparison is separate from the combined plan.

![Sonnet routing comparison and three alternative models with prices and trade-offs](docs/media/routing.png)

## Quick start

Use Node.js 22.24.0 and npm. The manual calculator and tests work without credentials.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Select **Try an example**, then **Calculate savings**. This sample should show $1,725.00 in current monthly spend with the December 23 rate snapshot. Change the routing share or commitment to see the estimate move.

Run `npm run check` for lint, type checks, unit tests and a production build. Run `npm start` after building to try the production server. [Test instructions](TESTS.md) cover isolated PostgreSQL and production Chromium checks in CI. For browser tests, run `npx playwright install chromium --only-shell` and then `npm run test:browser`. This builds with synthetic server settings and starts its own server on 127.0.0.1:3197. Rebuild normally before using that output elsewhere.

## Optional AI intake and deployment

Create an untracked `.env.local` using [.env.example](.env.example). For AI intake, apply [the reservation migration](supabase/intake.sql) once in a Supabase project. Set server-only `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `INTAKE_IP_SECRET` and a dedicated `GEMINI_API_KEY`. Use an independent random IP secret of at least 32 characters. Never use a public client prefix for these values. See [the full prompt and operating limits](PROMPTS.md).

For Vercel, import this repository as a Next.js project with the repository root as the project directory. Use Node 22 and the default build command. Add the above server variables for the environments that need intake. All environments using one provider key must share its quota store. Verify the deployed manual path, extraction, failures and quota enforcement. On other production hosts, AI stays disabled until a trusted client address is configured.

## Public reports and optional email

For a new Supabase project, apply [reports.sql](supabase/reports.sql) once as the project database owner. It creates a separate private schema with RLS, no browser or service table access, and three service-only public RPCs. It can coexist with intake or run independently. Keep the Supabase project URL and backend `sb_secret_` key server-side. Set `APP_URL` to the canonical HTTPS origin without a path (local development can use http://localhost:3000). For `REPORT_IP_SECRET`, use 32 independent random bytes encoded as hex. Restart after configuration. Production writes require Vercel’s trusted client IP header. Local dev uses one shared bucket.

After calculating, choose **Create public link** to save the displayed scenario. Anyone with the URL can redistribute the immutable estimate. No login, pasted text or contact is needed. The server accepts JSON up to 8 KiB, validates up to ten workloads and recalculates all totals. Scenario and workload edits pause during saves and sends. Copy the link before changing assumptions, which starts a fresh share flow. Version 1 freezes model labels, usage, assumptions and USD estimates. Keep its reader when adding new versions.

The optional contact form is available only in the results view that created the link, including when email is off. The server signs the report ID with a separate message prefix using `REPORT_IP_SECRET`. Only the creation response includes this token. React keeps it in memory and sends it in the email request’s `Authorization` header. Reloading the page or changing the scenario clears it. Rotating the secret invalidates existing tokens. The public link remains readable. Keep authorization headers and request and response bodies out of logs.

Submitting the form stores the address, optional company, role, spend band and selected preferences privately with the report. The creator sees the delivery mode before submission. Missing or malformed choices are rejected before storage. A valid choice that no longer matches the server saves details only. Keep all sender settings server-only and restart after changing them.

- **Off** applies when `RESEND_API_KEY` or `EMAIL_FROM` is missing. **Save details only** records the contact without sending.
- **Test** applies to `onboarding@resend.dev`, including display-name forms. Set `RESEND_TEST_RECIPIENT` to the single authorized test address. Only a trimmed, case-insensitive exact match can receive mail. An unset or different recipient saves details only. The server never returns the configured address.
- **Normal** requires the key and an authorized sender on a verified domain. The server can request delivery after saving the contact. Configuration alone does not prove the sender works.

Copy the public link in any mode. Each report and normalized address can reserve only once, even after an ambiguous failure. Acceptance by Resend does not prove inbox delivery. The call option appears above $1,000 monthly savings. Price alerts are opt-in below $50 or at most 5% savings. These preferences record interest only.

Each report RPC has a 15-second deadline. The browser allows 25 seconds to create a report and 45 seconds to request email, including the report lookup, lead reservation and up to five seconds for Resend. A timeout can leave a write unconfirmed. The app never retries it automatically.

Rolling hourly limits are 20 snapshots and five email attempts per IP, with three attempts per normalized address across reports. Reservations include duplicates within quota. IPs use keyed hashes. Old quota rows are pruned during subsequent reservations. Reports and leads persist until owner removal. Decide retention and deletion procedures before public rollout.

## Decisions

1. Share a TypeScript validator across the browser and route. This keeps runtime checks consistent at the cost of shipping validation code to the client.
2. Calculate costs in the browser. Manual use stays responsive and private, and the server independently recalculates shared snapshots.
3. Keep a versioned rate snapshot. Reports are reproducible, but prices and model IDs need regular checks against [official sources](PRICING_SOURCES.md).
4. Choose alternatives by eligible net cost and [task-specific tiers](MODEL_TIERS.md). This can surface a model with a higher list price. The breakdown shows that trade-off explicitly.
5. Reserve against conservative model limits before extraction. A small global allowance protects the budget at the expense of availability. The manual form remains usable when intake is unavailable.

## Project status

[Release `0f1c23c`](https://github.com/aalokitbh/llm-cost-optimizer/pull/31) passed [CI](https://github.com/aalokitbh/llm-cost-optimizer/actions/runs/51931459109) and went live on December 26. Its [mobile Lighthouse run](https://pagespeed.web.dev/analysis/https-tokenfold-rho-vercel-app/8h2f6yefjub3syacphr8cq?form_factor=mobile) measured 100 for Performance, Accessibility and Best Practices. These are measurements from one homepage run. The [release checks](TESTS.md#release-verification-for-pr-31) describe what was tested on the live site.

The catalogue covers 20 models across six providers. The [direct DeepSeek API](https://api-docs.deepseek.com/quick_start/pricing/) lists two distinct models. Its legacy Flash names map to the same model, so the requested third DeepSeek tier is a coverage gap.

The [December 25 production checks](TESTS.md#december-25-production-evidence-for-24) covered revision `692d6e1`, including AI draft review, public reports, social previews and creator-only contact storage with email off. The initial homepage scored 100 for Performance, Accessibility and Best Practices on mobile.

The [December 25 mobile audit for `5bc51cd`](https://pagespeed.web.dev/analysis/https-tokenfold-rho-vercel-app/e2ssr0jqu0hr9cm6l3m281?form_factor=mobile) scored **91 Performance, 100 Accessibility and 100 Best Practices**. This run preceded the routing and delivery changes in PR #31.

Check the quality choice before confirming an AI draft. In the live test, Gemini interpreted **Good enough is fine** as **Cheapest that works**. The [#26 correction](TESTS.md#simulated-quality-review-for-26) has been tested with simulated responses only.

The [production email check](TESTS.md#production-email-verification-for-22) on December 27 verified the report link and one delivery to the configured account owner. The recipient confirmed receipt. The test sender cannot email other users.

See [architecture](ARCHITECTURE.md), [build log](BUILD_LOG.md), [AI assistance notes](RETRO.md), [landing copy](LANDING_COPY.md), [launch plan](GTM.md), [unit economics](UNIT_ECONOMICS.md) and [metrics](METRICS.md). The business figures are planning assumptions. The three required customer conversations and the reasons for the five self-assessment scores remain outstanding.
