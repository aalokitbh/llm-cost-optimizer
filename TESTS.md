# Automated checks

Run `npm test` for the Vitest suite or `npm run check` to include ESLint, TypeScript and the production build. Run individual files with `npm test -- <path>`.

| File | Scenarios |
| --- | --- |
| `src/lib/cost/token-cost.test.ts` | Quarter-million tokens, zero usage, explicit zero rate, negative, fractional, unsafe and non-finite counts, negative and non-finite prices, tiny costs, intermediate and final overflow. |
| `src/lib/pricing/catalogue.test.ts` | Exact lookup, missing provider, missing model, blank identifiers, case mismatch, unique keys and finite nonnegative rates. |
| `src/lib/cost/baseline.test.ts` | Standard charges, annualisation and multiple lines, tiny amounts, idle traffic, share limits, invalid identifiers, count types, overflow, task and quality labels, unexpected fields, empty, sparse or oversized lists. |

The hand calculation uses 1,000 requests with 800 input and 200 output tokens at $2 and $10 per million. Input costs $1.60 and output costs $2.00, giving $3.60 per month and $43.20 over twelve identical months.

### Optimization

Run `npm test -- src/lib/cost/optimize.test.ts`. The suite covers evidence fields and rate sanity, prompt bands, peak and off-peak scenarios, model limits, cache fill/read and batch arithmetic, ineligible prefixes, block rounding, full batch coverage near the safe integer limit and exclusive discounts, repricing after replacement, a higher list price with a cheaper net result, routing and quality floors, unavailable affordable upgrades, reconciliation across every model and invalid settings.

### Workload editor

Run `npm test -- src/lib/draft.test.ts`. The suite covers unfinished fields and inferred labels after reload, explicit zero versus missing numbers, damaged or oversized drafts, stale select values, slider bounds and the two-line sample.

In a local production build, the sample retained 150,000 and 300,000 requests after reload. The displayed baseline was $1,725.00. With default assumptions the estimate was $82.60 per month, falling to $66.08 when enabling the hypothetical commitment. Both the editor and the report fit a 390-pixel viewport. Duplication added a third line and removal restored two. These observations use illustrative inputs and the 2026-12-23 rate cards.

### Plain-English intake

Run `npm test -- src/lib/intake/intake.test.ts`. These tests use mocked network responses. They cover prompt and schema parity, explicit and missing inference flags, unknown models, negative volumes, invalid percentages, extra prices, invalid, duplicate or absent inferred keys, persistent draft review, blocked, truncated, empty and oversized replies, request order, pseudonymous reservations, model and generation settings, stalled uploads, malformed or oversized bodies, absent credentials, ambiguous addresses, both quota limits, unknown reservation results, database errors, inference timeout and invalid output.

Run `python3 scripts/verify-intake-postgres.py supabase/intake.sql` separately as a non-root user with PostgreSQL server binaries and pg_config. CI includes this check in addition to `npm run check`. It creates a disposable cluster with a private Unix socket. It checks role access, isolation, invalid tags, 18 simultaneous requests for one IP, 36 across IPs, migration reapplication and expiration boundaries. It does not connect to the developer's database.

### Browser checks on December 23

- Real local production build, no credentials. A description returned an explicit manual-entry message, the existing two lines stayed intact and calculation still worked.
- Separate loopback fixture serving a synthetic response. An unchecked draft could not produce a report. Changing the input count from 800 to 900 cleared its inferred tag and unchecked review. The edited value and remaining tags survived reload. At 1,000 requests with 200 output tokens, the baseline after review was $1.80 + $2.00 = $3.80. The low-savings message appeared.
- For #17, an isolated local test used the existing production UI, an in-memory route and simulated upstream responses. HTTP 503 preserved the prompt and offered manual entry. A valid reply produced one reviewable draft. Confirming it showed $1.60 input and $2.00 output, totaling $3.60 per month.
- Additional tests check schema limits, HTTP 400 and 503 handling, sanitized development diagnostics and absence of retries. See [the live observations](PROMPTS.md#december-23-investigation-of-issue-17) for the distinction between browser fixtures and hosted services.

### Issue #17 verification on December 23

- The live Next.js endpoint on localhost:3000 returned HTTP 200 in 3.29 seconds with the normal deadlines. See [PROMPTS.md](PROMPTS.md#december-23-investigation-of-issue-17) for the returned values and inference flags.
- `npm run check` passed lint, type checking and all 83 tests. Turbopack failed to bind a local port while processing CSS in the development sandbox. The separate production build with `npm run build -- --webpack` passed.

## Report sharing and email

- `npm test` exercises both POST routes with fake configuration and mocked fetch. Cases include forged totals, extra workload fields, invalid scenarios, oversized bodies, untrusted URLs, offer boundaries, storage failures, duplicate and quota outcomes, missing sender, provider rejection and acceptance.
- The isolated PostgreSQL command above also applies `supabase/reports.sql`. It tests table and RPC permissions, RLS, distinct snapshots, a read after lead capture, concurrent IP and recipient limits, and duplicate suppression after quota expiry.
- For a configured test project, use two different request volumes. Confirm different URLs and savings, reload both, and check that editing the calculator leaves the original report unchanged. Inspect Twitterbot HTML for the canonical origin and both image tags. Compare the two 1200 × 630 PNGs. Check a missing UUID and an unavailable storage backend separately.
- Use synthetic contacts only with a mocked sender. Keep real delivery pending until an authorized sender and recipient are available. Verify inbox receipt separately from provider acceptance.
