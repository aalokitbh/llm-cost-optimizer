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

## Decisions

1. Share a TypeScript validator across the browser and route. This keeps runtime checks consistent at the cost of shipping validation code to the client.
2. Calculate costs in the browser. Manual use stays responsive and private, while a future saved report must be recalculated on the server.
3. Keep a versioned rate snapshot. Reports are reproducible, but prices and model IDs need regular checks against [official sources](PRICING_SOURCES.md).
4. Choose alternatives by eligible net cost and [task-specific tiers](MODEL_TIERS.md). This can surface a model with a higher list price. The breakdown shows that trade-off explicitly.
5. Reserve against conservative model limits before extraction. A small global allowance protects the budget at the expense of availability. The manual form remains usable when intake is unavailable.

## Project status

The calculator, reviewable intake and results screen are implemented. Live AI, hosted database integration and public deployment still need verification. Report sharing, lead capture and email are upcoming. Screenshots, the demo video and the live URL will be added after deployment.

See [architecture](ARCHITECTURE.md), [build log](BUILD_LOG.md) and [AI assistance notes](RETRO.md).
