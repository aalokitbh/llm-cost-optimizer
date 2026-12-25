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

### Simulated quality review for #26

The [December 25 live observation](PROMPTS.md#december-25-observation-for-issue-26) predates this fix. These checks use simulated responses.

- Vitest replays the exact #26 description through the intake route with a mocked reservation and an `economy` reply. It checks that the draft retains every other field, shows `balanced` and still requires review. Separate cases cover all three label mappings, missing inference flags, negation, questions, conflicting choices, invalid responses and multiple workloads.
- Before the line-wrap fix, both `Do not choose:\nCheapest that works.` and `Do not choose\nCheapest that works.` changed a mocked `frontier` suggestion to `economy`. Both now keep `frontier`. A separate positive case confirms that a label on its own line still applies after an ordinary workload description.
- On desktop and narrow mobile, `npm run test:browser` supplies a corrected API response. Chromium shows **Good enough is fine** with an **Inferred** marker and blocks unchecked calculation. Reloading keeps the choice and clears confirmation. Confirming produces the $3.60 monthly baseline. A separate failed-request test exercises the manual fallback.

On December 25, the local #26 run passed lint, TypeScript, 132 Vitest tests, the production build and 12 Chromium cases. The scan found no synthetic server markers in 13 client assets.

### Browser checks on December 23

- Real local production build, no credentials. A description returned an explicit manual-entry message, the existing two lines stayed intact and calculation still worked.
- Separate loopback fixture serving a synthetic response. An unchecked draft could not produce a report. Changing the input count from 800 to 900 cleared its inferred tag and unchecked review. The edited value and remaining tags survived reload. At 1,000 requests with 200 output tokens, the baseline after review was $1.80 + $2.00 = $3.80. The low-savings message appeared.
- For #17, an isolated local test used the existing production UI, an in-memory route and simulated upstream responses. HTTP 503 preserved the prompt and offered manual entry. A valid reply produced one reviewable draft. Confirming it showed $1.60 input and $2.00 output, totaling $3.60 per month.
- Additional tests check schema limits, HTTP 400 and 503 handling, sanitized development diagnostics and absence of retries. See [the live observations](PROMPTS.md#december-23-investigation-of-issue-17) for the distinction between browser fixtures and hosted services.

### Issue #17 verification on December 23

- The live Next.js endpoint on localhost:3000 returned HTTP 200 in 3.29 seconds with the normal deadlines. See [PROMPTS.md](PROMPTS.md#december-23-investigation-of-issue-17) for the returned values and inference flags.
- `npm run check` passed lint, type checking and all 83 tests. Turbopack failed to bind a local port while processing CSS in the development sandbox. The separate production build with `npm run build -- --webpack` passed.

## Report sharing and email

- `npm test -- src/lib/reports/reports.test.ts` exercises both POST routes with fake configuration and mocked fetch. Cases include forged totals, extra workload fields, invalid scenarios, oversized bodies, untrusted URLs, offer boundaries, storage failures, duplicate and quota outcomes, missing sender, provider rejection and acceptance.
- Tests check that missing, forged, mismatched and old-secret signatures fail before the first database call. They also check the creator request, duplicate suppression, token handling in the browser request and absence of the token from public markup, metadata and downstream requests.
- A simulated clock exercises slow reads and writes, the 15-second RPC deadline, two sequential email RPCs plus delivery, and the browser's 25- and 45-second limits. Timed-out writes must produce no automatic retry or outbound email.
- The isolated PostgreSQL command above also applies `supabase/reports.sql`. It tests table and RPC permissions, RLS, distinct snapshots, a read after lead capture, concurrent IP and recipient limits, and duplicate suppression after quota expiry.
- For a configured test project, use two different request volumes. Confirm different URLs and savings, reload both, and check that editing the calculator leaves the original report unchanged. Inspect Twitterbot HTML for the canonical origin and both image tags. Compare the two 1200 × 630 PNGs. Check a missing UUID and an unavailable storage backend separately.
- Use synthetic contacts only with a mocked sender. Keep real delivery pending until an authorized sender and recipient are available. Verify inbox receipt separately from provider acceptance.

### December 24 verification

- **Hosted Supabase, paired assistant.** The migration succeeded. A synthetic lead was stored, duplicate prevention worked and private contact data stayed out of the public snapshot. The original four-second deadline caused creation and preview failures with observed responses of 5.5–9.4 seconds. Hosted verification of the PR #21 fixes was still pending on December 24.
- **Isolated PostgreSQL 18.6.** The original M4 run passed intake and report checks, including role denials, 24 concurrent snapshot requests after two prior saves, and ten concurrent requests for the same report and recipient. Only one lead was saved.
- **Local production build with simulated Supabase.** The initial image stream failed. After combining the annual caption into one text child, Twitterbot HTML included the trusted image URL and both sets of social tags. Monthly estimates of $4.74 and $18.96 produced different 1200 × 630 PNGs (29,172 and 32,798 bytes). An unknown UUID returned 404.
- **Local PR #21 checks.** The production server used an in-memory fixture with a 5.5-second save and a 9.4-second read. Creation returned 201 in 5.572 seconds and the Twitterbot preview returned 200 in 9.504 seconds. Missing, invalid and wrong-report tokens returned 403 without an RPC. A valid token saved one synthetic lead with the sender disabled, then the duplicate returned 409. The public HTML excluded the token and contact details.

## December 25 production evidence for #24

The paired assistant reported these results for [Tokenfold](https://tokenfold-rho.vercel.app) on December 25, 2026. [PR #25](https://github.com/aalokitbh/llm-cost-optimizer/pull/25) merged into `main` at [`692d6e1`](https://github.com/aalokitbh/llm-cost-optimizer/commit/692d6e1) with green CI.

The [mobile PageSpeed run](https://pagespeed.web.dev/analysis/https-tokenfold-rho-vercel-app/akju3ocxwhn0mbp2dd1d1v?form_factor=mobile) measured the **initial homepage** before production services were configured. All three scores exceeded the [#24 targets](https://github.com/aalokitbh/llm-cost-optimizer/issues/24).

| Mobile Lighthouse category | Target | Score |
| --- | ---: | ---: |
| Performance | 85 | 100 |
| Accessibility | 90 | 100 |
| Best Practices | 90 | 100 |

After production configuration, the paired assistant verified the following flows.

- **Live Gemini intake.** The [Claude Sonnet 5.6 chat example](PROMPTS.md#december-25-observation-for-issue-26) came back with the correct model and volumes but inferred `economy` for “Good enough is fine.” Calculation was blocked while review was unchecked. Manually selecting `balanced` and confirming produced a $3.60 monthly baseline. The [simulated #26 fix](#simulated-quality-review-for-26) came later.
- **Public reports.** Two public snapshots stored in Supabase opened successfully. Both included Open Graph (OG) and Twitter tags, and their 1200 × 630 PNGs differed.
- **Contact storage.** With the Resend sender off, the creator-only form saved private contact details and rejected a duplicate. No email was sent. Inbox verification remains open in [#22](https://github.com/aalokitbh/llm-cost-optimizer/issues/22).

## Production verification for #23

Use Node 22 and `npm ci`. Run `npm run check`, then run these separate checks locally as a non-root user.

```sh
python3 scripts/verify-intake-postgres.py supabase/intake.sql
npx playwright install chromium --only-shell
npm run test:browser
```

CI installs Chromium with `--with-deps`. The browser command builds with synthetic values overriding local service configuration, checks every file in `.next/static` for those literal markers and runs `next start` on loopback port 3197. The scan reports no values. It cannot detect transformed secrets or leaks in dynamic responses. Rebuild with normal settings before reusing the build.

Chromium runs at 1280×900 and 360×800 with touch on the narrow viewport. Browser routes block external traffic and intercept API requests. The tests check failed extraction, manual entry, local draft restoration, the $1,725 example, keyboard and heading focus, horizontal overflow, opt-in storage in off and test modes, normal delivery acceptance and pending save and send controls. A simulated browser clock checks that intake survives 31 seconds and stops at 35 seconds. Delayed sharing uses explicit response gates. These checks do not exercise hosted services, inbox delivery, other browser engines or real devices.

The mocked intake route admits a 4.9-second reservation and stops at 15 seconds without another attempt. Tests cover exact and excessive input sizes, untrusted forwarding headers, the model endpoint and one candidate. The spend regression reads the SQL slot count and guard window and uses the [documented rate and token assumptions](PROMPTS.md). Recheck provider sources when those change. The disposable PostgreSQL suite independently exercises the actual rolling limits and concurrency.

Mocked delivery tests verify that creator authorization survives missing sender settings. The server saves the contact before evaluating delivery. Missing or mismatched test recipients stop after two database calls. Only the matching address reaches the simulated sender in test mode. A save-only request remains save-only after a configuration change. The browser build includes a synthetic `RESEND_TEST_RECIPIENT` marker alongside the other server settings.

For PR #25, the local run passed lint, TypeScript, 113 Vitest tests, the production build and 10 Chromium cases. The scan found no synthetic server markers in 13 client assets. Disposable PostgreSQL 18.6 admitted 12 of 36 concurrent global requests and three of 18 for one address. Expiry, access, snapshot and duplicate checks passed.
