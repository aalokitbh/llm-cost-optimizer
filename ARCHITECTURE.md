# Calculator design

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
4. For balanced workloads only, try routing a minority of assumed easy requests to an economical model and fully reprice both groups. The default 20% is a sensitivity case, chosen to leave four out of five requests on the primary model. Set it to zero without an independently identified easy subset. Never relax a frontier constraint. Report only the additional reduction.
5. Show the hypothetical Meterline commitment separately. Opting in applies 20% once to the remainder. This assumes the assignment discount can stack with eligible rates. It is neither a vendor quote nor a guarantee.

These are deterministic text estimates. We hold token usage constant across providers, ignore classifier overhead and assume the selected cache retention is sufficient. Actual tokenisation, latency, retry volume, locality and quality can change the ranking. The shortlist compares models before optional split routing and commitment.

## Editor and report

Next.js and TypeScript let the browser and a server route share one workload validator. React renders the form and results from the same data. An original CSS layout and inline SVG avoid a dashboard dependency. Tokenfold is the calculator's product name.

The editor keeps numbers as strings so a half-typed number or blank field survives a reload. A versioned local storage entry holds the draft on that browser until it is replaced or cleared. If storage fails, editing continues in memory. The report and scenario controls are transient. Replacing the workloads restores the default scenario. Editing the current set preserves the active scenario. Drafts are intended for one tab at a time. If two tabs edit, the last save wins.

The form converts fields on submission, validates each line and calculates in the browser. The chart follows the calculation order. An unaffordable quality requirement triggers a warning beside the total and on the affected line. Recommendations are estimates to evaluate against real prompts.

## Plain-English intake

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
    I --> K[Savings report]
```

A Next.js route keeps credentials on the server and shares the domain validator with the editor. Only the optional description is submitted for extraction. It is never added to the saved draft. A generated draft keeps a review flag across reloads. Editing a value clears its inference label and resets the confirmation. The server cannot establish whether a plausible value matches the user's intent.

Requests are limited to 2,000 UTF-16 code units and 12 KiB of JSON. Time limits are 5 seconds for upload, 15 for reservation and 10 for inference. The browser allows 35 seconds. No stage retries automatically. Only Vercel's single client IP header is accepted in production. Local development shares one identity. The route sends a keyed digest of the address to a Supabase function. The function serializes admissions under a transaction lock, uses database time and retains a slot even for a failed call. A missing configuration, unavailable budget store or rejected reservation leaves manual calculation available.

The chosen limit is three calls per address per ten minutes and twelve calls globally in a rolling 24 hours plus one minute. At the documented model limits that admits at most $4.325376 of standard text usage under the assumptions in [PROMPTS.md](PROMPTS.md). This requires a dedicated key, one shared durable database, stable provider pricing and a trusted edge. Operators must recheck those conditions before enabling paid traffic.

## At 10,000 reports a day

Manual calculations stay in the browser. Serve the rate snapshot as a cacheable, versioned asset. Keep comparison logic shared so a future save endpoint can revalidate and recompute from inputs. Store a snapshot identifier with each report and separate public usage data from private leads. Queue email delivery using an idempotency key. Count failures and reservation denials without logging prompts or raw addresses.

Twelve AI requests cannot cover that volume. Keep the manual path available. Measure extraction demand and validated token ceilings before considering smaller per-request reservations. Reserve the worst case atomically, reconcile confirmed usage only and preserve the hard global budget. Higher throughput alone cannot justify higher spend.
