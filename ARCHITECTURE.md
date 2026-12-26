# Tokenfold architecture

## Baseline

The workload is the boundary between user input and arithmetic. Each of 1–10 lines carries a provider and model ID, monthly request count, mean input and output tokens, task, quality floor and two percentages. The cap keeps a single interactive comparison readable. Callers must explicitly supply the shares, including zero. Idle lines are allowed. At least one input or output token is required per request.

`validateWorkload` checks the actual runtime value before use. TypeScript types alone cannot validate JSON from a browser or model. Counts and their monthly products must be safe integers. A missing price fails lookup. An explicit zero remains valid.

`calculateBaseline` multiplies each token count by requests and applies its own standard per-million rate. Savings are compared with an uncached, on-demand baseline. Annual costs assume twelve equal months. We use ordinary floating-point USD for estimates, preserve sub-cent amounts until display, and reject non-finite results. A billing ledger would need fixed-precision arithmetic and actual request-level metering.

`TESTS.md` includes an independently calculated example and the local verification commands.

## Model selection and cost attribution

Each candidate must fit the prompt and output limits. Rates depend on the size of **one** request. With no time-of-day distribution, the scenario selects one DeepSeek billing window for the entire comparison. Peak is the conservative default. Task tiers are judgment calls recorded in MODEL_TIERS.md.

1. Evaluate each fitting model with the chosen task floor. Order by post-batch, post-cache cost, with list spend and quality as tie-breakers. Keep the incumbent if a switch would increase spend. If it misses the floor, flag that explicitly. Report the signed change in standard spend, even if the replacement has a higher list price.
2. Round the batchable request count down. Charge that group at its own rate, where published. No rate means no batch saving.
3. Price the repeated prefix separately from the rest. Model a short-lived cache with 80% hits by default, at least one fill per traffic group, and the provider's prefix minimum. This adjustable scenario represents four hits for every five attempts on warm traffic. It is not measured customer behaviour. Charge writes on misses. When stacking is documented, apply the batch multiplier to the cached segment of batch traffic. Otherwise leave it uncached. Compare with all-sync caching and use the cheaper plan. Unknown minimums, ineligible prefixes and uneconomic writes receive no cache credit.
4. For balanced workloads, round the easy share down to whole requests. Compare a tier-one route against each qualifying primary. Keep the harder requests there and reprice both groups independently, including separate cache fills. Skip empty splits and preserve frontier constraints. The default 20% leaves four out of five requests on the primary model. Set it to zero without an independently identified easy subset.
   - The chart credits only the extra saving over the chosen model's batch/cache cost.
   - A separate comparison keeps the **current** model on harder traffic. Its reference cost is the same model with eligible batch/cache rates for all requests. If no split is cheaper, it reports zero. This alternative never enters the combined total or the saved snapshot.
5. Show the hypothetical Meterline commitment separately. The hypothetical contract takes a flat 20% off applicable list prices, including eligible batch and cache rates. Applying this once to the final bill is equivalent to multiplying each applicable rate by 0.8. This assumes stacking, full utilization and no extra gateway fee. Check contract minimums separately.

These are deterministic text estimates. We hold token usage constant across providers, ignore classifier overhead and assume the selected cache retention is sufficient. Actual tokenisation, latency, retry volume, locality and quality can change the ranking. The shortlist compares models before optional split routing and commitment.

## Editor and report

Next.js App Router keeps the editor interactive and lets public reports render metadata on the server for crawlers. Shared TypeScript validators and pure cost functions keep previews and server calculations consistent. Supabase Postgres provides durable, transactional limits across server instances. Resend handles transactional messages without putting provider credentials in the browser. React renders the form and results from the same data. An original CSS layout and inline SVG avoid a dashboard dependency. Tokenfold is the calculator's product name.

The editor keeps numbers as strings so a half-typed number or blank field survives a reload. A versioned local storage entry holds the draft on that browser until it is replaced or cleared. If storage fails, editing continues in memory. The report and scenario controls are transient. Replacing the workloads restores the default scenario. Editing the current set preserves the active scenario. Drafts are intended for one tab at a time. If two tabs edit, the last save wins.

The form converts fields on submission, validates each line and calculates in the browser. The chart follows the calculation order. An unaffordable quality requirement triggers a warning beside the total and on the affected line. Recommendations are estimates to evaluate against real prompts.

## From input to shareable report

```mermaid
flowchart TD
    A[Optional description] --> B[Next.js intake route]
    B --> C{PostgreSQL reservation}
    C -->|Granted| D[Gemini structured output]
    C -->|Unavailable or denied| F[Manual editor]
    D --> E{Schema and catalogue checks}
    E -->|Valid| G[Editable draft and user review]
    E -->|Failed or timed out| F
    F --> H[Validated workload lines]
    G --> H
    H --> I[Deterministic comparison in browser]
    J[Versioned rates and task tiers] --> I
    I --> K[Private results in browser]
    K -->|Explicit public save| L[Validate and recompute on server]
    L -->|save_report| M[(Supabase snapshots)]
    L --> N[Creator receives URL and email token]
    M -->|read_report| O[Public HTML, metadata and savings PNG]
    N -->|Optional contact form| P[Verify signature, mode and preferences]
    P -->|request_report| Q[(Private leads and quotas)]
    Q -->|New reservation and matching send consent| R[Resend]
```

A Next.js route keeps credentials on the server and shares the domain validator with the editor. Only the optional description is submitted for extraction. It is never added to the saved draft. A generated draft keeps a review flag across reloads. Editing a value clears its inference label and resets the confirmation. The server cannot establish whether a plausible value matches the user's intent.

Requests are limited to 2,000 UTF-16 code units and 12 KiB of JSON. Time limits are 5 seconds for upload, 15 for reservation and 10 for inference. The browser allows 35 seconds. No stage retries automatically. Only Vercel's single client IP header is accepted in production. Local development shares one identity. The route sends a keyed digest of the address to a Supabase function. The function serializes admissions under a transaction lock, uses database time and retains a slot even for a failed call. A missing configuration, unavailable budget store or rejected reservation leaves manual calculation available.

The chosen limit is three calls per address per ten minutes and twelve calls globally in a rolling 24 hours plus one minute. At the documented model limits that admits at most $4.325376 of standard text usage under the assumptions in [PROMPTS.md](PROMPTS.md). This requires a dedicated key, one shared durable database, stable provider pricing and a trusted edge. Operators must recheck those conditions before enabling paid traffic.

## Storage, authorization and delivery

The manual calculation makes no API call. The optional call offer appears above $1,000 estimated monthly savings. A price-drop signup appears below $50 or at most 5% of baseline. These are interest flags only. Neither choice is preselected. The sharing disclosure names the fields that become public before the visitor chooses **Create public link**.

Both report POST routes cap JSON at 8 KiB and uploads at five seconds. Each Supabase RPC has a 15-second deadline. No write retries automatically. The browser allows 25 seconds for creation and 45 seconds for contact submission, including two sequential RPCs and a possible five-second Resend call.

1. `POST /api/reports` accepts only workload lines and scenario settings. The server validates against its catalogue, recomputes totals and projects an explicit version 1 snapshot. The database generates a random UUID. A stored snapshot preserves display names, task, quality, usage, pricing assumptions and dollar amounts. It excludes raw descriptions, drafts, contact details, IP tags and the creator token.
2. `/reports/[id]` and its image route read that snapshot without recalculating. Canonical links, Open Graph and Twitter cards use the configured `APP_URL`. Anyone with the link can reshare it. A missing report returns 404. A storage failure shows an unavailable message. There is no browser edit or delete API. Reports and associated leads persist until database owner removal.
3. Only the creation response carries the report-bound HMAC token and current sender mode. React holds the token in memory until the view is replaced. `POST /api/reports/email` verifies the bearer token before any database lookup. It rejects omitted or malformed delivery modes, validates email, optional company, role, spend band and preferences, then checks the offers against saved totals. No token goes to Supabase or Resend.
4. `request_report` reserves the normalized email and report pair under a unique constraint. After a successful reservation, `off`, a changed sender mode or a disallowed test recipient saves the lead only. Matching `test` mode restricts delivery to the configured test address. Matching `normal` mode permits a general request. Resend receives the address and public link with an idempotency key. Acceptance does not confirm inbox delivery. Uncertain outcomes consume the reservation. The copyable link remains available.

[Report SQL](supabase/reports.sql) enables row-level security (RLS) in a private schema. Browser roles cannot call the RPCs or access tables. The service role has only the three report RPCs, which run with owner permissions and a fixed search path. A short transaction lock serializes rolling hourly limits of 20 new snapshots and five contact reservations per IP, plus three per normalized recipient. Duplicates within quota count. The next reservation prunes expired quota events. The intake schema uses a different lock, secret and service-role grants with RLS. Keep keys, headers, descriptions and contacts out of logs.

## At 10,000 reports a day

If every calculation is published, 10,000 saves average about 0.12 per second and add 300,000 snapshots in 30 days. Peak writes and crawler traffic matter more than the average. Measure lock wait, RPC latency, image requests, row sizes and denial rates. Cache immutable public pages and PNGs by ID with an owner-deletion purge path. Never cache creation responses. Keep a versioned snapshot reader during migrations.

Index quota events by tag and time and by recipient and time. Replace the single report lock with consistently ordered per-key locks only after concurrent admission tests prove both limits hold. Move cleanup off the request path. Use a transactional outbox for delivery, retain consent and idempotency checks in the worker, and distinguish queued from provider-accepted messages.

Twelve AI requests cannot cover that volume. Keep manual calculation independent. Before increasing admissions, establish a smaller enforceable per-request ceiling and reserve the worst case atomically under the same $5 limit. A busier site does not justify higher spend.
