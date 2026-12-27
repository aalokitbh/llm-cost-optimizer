# Automated checks

Run `npm test` for the Vitest suite or `npm run check` to include ESLint, TypeScript and the production build. Run individual files with `npm test -- <path>`. The [case inventory](#case-inventory) lists every Vitest case by file, including parameterized inputs, plus all browser and database checks. Use `npm test -- --reporter=verbose` to see individual outcomes.

| File | Scenarios |
| --- | --- |
| `src/lib/cost/token-cost.test.ts` | Quarter-million tokens, zero usage, explicit zero rate, negative, fractional, unsafe and non-finite counts, negative and non-finite prices, tiny costs, intermediate and final overflow. |
| `src/lib/pricing/catalogue.test.ts` | Exact lookup, missing provider, missing model, blank identifiers, case mismatch, unique keys and finite nonnegative rates. |
| `src/lib/cost/baseline.test.ts` | Standard charges, annualisation and multiple lines, tiny amounts, idle traffic, share limits, invalid identifiers, count types, overflow, task and quality labels, unexpected fields, empty, sparse or oversized lists. |

The hand calculation uses 1,000 requests with 800 input and 200 output tokens at $2 and $10 per million. Input costs $1.60 and output costs $2.00, giving $3.60 per month and $43.20 over twelve identical months.

### Optimization

Run `npm test -- src/lib/cost/optimize.test.ts`. The suite covers evidence fields and rate sanity, prompt bands, peak and off-peak scenarios, model limits, cache fill/read and batch arithmetic, ineligible prefixes, block rounding, full batch coverage near the safe integer limit and exclusive discounts, repricing after replacement, a higher list price with a cheaper net result, routing and quality floors, unavailable affordable upgrades, reconciliation across every model and invalid settings.

The separate routing case retains 800 Sonnet requests and moves 200 to Haiku. Repricing with eligible batch and cache gives $2.864 × 0.8 + $0.1464 × 0.2 = $2.32048, saving $0.54352 against Sonnet alone. The test independently totals the combined plan with its chosen primary and 20% commitment to catch double counting. Other cases exercise rounded splits, tier and size limits, and no cheaper route.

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

The paired assistant also supplied the [December 25 mobile audit for `5bc51cd`](https://pagespeed.web.dev/analysis/https-tokenfold-rho-vercel-app/e2ssr0jqu0hr9cm6l3m281?form_factor=mobile). Both runs precede the submission branch.

| Mobile Lighthouse category | Target | Initial homepage | `5bc51cd` |
| --- | ---: | ---: | ---: |
| Performance | 85 | 100 | 91 |
| Accessibility | 90 | 100 | 100 |
| Best Practices | 90 | 100 | 100 |

After production configuration, the paired assistant verified the following flows.

- **Live Gemini intake.** The [Claude Sonnet 5.6 chat example](PROMPTS.md#december-25-observation-for-issue-26) came back with the correct model and volumes but inferred `economy` for “Good enough is fine.” Calculation was blocked while review was unchecked. Manually selecting `balanced` and confirming produced a $3.60 monthly baseline. The [simulated #26 fix](#simulated-quality-review-for-26) came later.
- **Public reports.** Two public snapshots stored in Supabase opened successfully. Both included Open Graph (OG) and Twitter tags, and their 1200 × 630 PNGs differed.
- **Contact storage.** With the Resend sender off, the creator-only form saved private contact details and rejected a duplicate. No email was sent. Inbox verification was still pending on December 25. The [December 27 owner-only test](#production-email-verification-for-22) records the later delivery and receipt.

## Delivery consent regression for #29

On December 26 the paired assistant reproduced the bug on `5bc51cd`. Omitting the mode returned 202 and caused one mocked provider call. No live email was sent. The regression checks for 400 and zero downstream calls on omission or malformed choices. A valid but stale choice returns the saved-without-sending state. The public link remains usable.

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

Mocked delivery tests verify that creator authorization survives missing sender settings. An absent or malformed delivery mode fails before any database call. After checking the mode, contact and offer eligibility, the server reserves the lead before evaluating the current sender. Missing or mismatched test recipients stop after two database calls. Only the matching address reaches the simulated sender in test mode. Every stale pairing of off, test and normal saves only. An explicit off choice also saves privately when the sender remains off. The browser build includes a synthetic `RESEND_TEST_RECIPIENT` marker alongside the other server settings.

For PR #25, the local run passed lint, TypeScript, 113 Vitest tests, the production build and 10 Chromium cases. The scan found no synthetic server markers in 13 client assets. Disposable PostgreSQL 18.6 admitted 12 of 36 concurrent global requests and three of 18 for one address. Expiry, access, snapshot and duplicate checks passed.

## December 26 evidence

The paired assistant checked baseline `5bc51cd` and reported passing lint, type checks and 132 unit cases. An additional 6,480 in-memory scenarios across 20 models reconciled totals to component savings. These were one-off checks outside the checked-in test count. Both existing synthetic production report pages and their distinct 1200 × 630 PNGs served successfully. [Main CI](https://github.com/aalokitbh/llm-cost-optimizer/actions/runs/51755272719) passed at that revision.

Codex ran the submission branch locally with Node 22.24.0. The rate audit compared the 20 catalogue entries, both DeepSeek schedules and all 120 task placements with the local evidence files. It preserved the December 23 source dates. The browser walkthrough used a local production server with external and API requests blocked. Chromium played the 1360 × 850 WebM through 35.6 seconds with zero audio tracks. These checks provide no new live provider or deployment evidence.

## Release verification for PR #31

On December 26, [main CI](https://github.com/aalokitbh/llm-cost-optimizer/actions/runs/51931459109) passed for `0f1c23c`, including the isolated PostgreSQL job, production build, client asset scan and browser tests. The paired assistant confirmed that Vercel served this commit. On December 27, the public copies of all three screenshots and the WebM returned HTTP 200 and matched the checked-out files byte for byte. The [release audit](https://github.com/aalokitbh/llm-cost-optimizer/issues/30#issuecomment-8090335325) links to the mobile Lighthouse run.

To reproduce the manual check, load **Try an example** in an empty browser profile, reload and calculate savings. Both lines persisted. The $1,725 monthly baseline fell to an estimated $82.60 at the default settings. The $170.44 estimate for keeping the current model on harder requests was shown separately. Setting the easy share to 30% and enabling the assumed 20% commitment produced $62.79 per month.

On December 27, the paired assistant compared the local Git tree with the merged tree and reran lint, TypeScript without incremental output and all 143 Vitest cases successfully. The local PostgreSQL rerun stopped at initialization because shared memory was unavailable in the sandbox. The remote CI result above is the database evidence for this revision.

Read-only checks returned HTTP 200 for the homepage and two existing synthetic reports. The reports showed $3.60 and $10.00 baselines with estimated monthly savings of $3.40 and $9.48, respectively. Each had its own 1200 × 630 PNG, Open Graph and Twitter card tags. A limited scan of the HTML and nine homepage assets found no matching credential or test contact values. The three public screenshots and WebM matched the tracked bytes.

The [published Gemini 3.1 Flash-Lite text rates](https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite) and [model limits](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) were rechecked on December 27. At the full limits the cost is (1,048,576 × $0.25 + 65,536 × $1.50) / 1,000,000 = $0.360448. Twelve [reservations](supabase/intake.sql) total $4.325376 over the rolling 24-hour window plus one minute. This assumes an exclusive key, one request per successful reservation and unchanged standard text rates. This checks the implementation against published rates. Actual account charges were not inspected.

The assistant also exercised the report creation and lead routes in memory. Twelve synthetic cases covered call interest, price alerts, ineligible choices, missing consent, opt-in with sending off, duplicate and quota responses, sender rejection, test-recipient restrictions and missing creator authorization. Storage and email were mocked. These extra checks are outside the checked-in test count. No email, live Gemini request or hosted write was made during these simulated checks.

## Production email verification for #22

On December 27, 2026 (IST), the paired assistant tested the owner-only Resend sender after Vercel redeployed `0f1c23c` to the canonical HTTPS domain. The [verification record](https://github.com/aalokitbh/llm-cost-optimizer/issues/22#issuecomment-8109580488) omits contact details, report IDs and credentials.

One synthetic chat workload used 2,500 monthly requests, 800 input tokens and 200 output tokens per request. The assistant created one public snapshot and requested one message for the approved account owner. No marketing preferences were selected. Tokenfold reported acceptance. Resend showed one outbound message marked **Delivered**. The recipient separately confirmed receiving the test message. The test sender supports only the configured owner. Other recipients can save their details and copy the link. Sending to them requires a [verified sending domain](https://resend.com/docs/api-reference/errors).

The URL in the outgoing message matched the public snapshot URL and had no query string or fragment. It opened in a second browser with the same $9.00 baseline, $0.49 estimated monthly cost and $8.51 estimated monthly savings. A separate GET returned HTTP 200 and `no-store`. The HTML scan found no email address pattern or tested authorization field names. The Open Graph and Twitter image URLs matched and returned a 1200 × 630 PNG. This check covered one synthetic report.

To check duplicate handling without risking another message, the assistant reran `node_modules/.bin/vitest run --no-cache src/lib/reports/reports.test.ts -t 'allows the creator to request delivery once without forwarding the signature'`. The case passed with two requests, HTTP 202 then 409, and a single mocked provider call. The earlier hosted duplicate check ran with sending disabled. Live duplicate suppression with delivery enabled remains unverified.

## Case inventory

### Vitest

143 cases across seven files. Values such as addresses and provider responses below are synthetic.

<details>
<summary>src/lib/cost/baseline.test.ts (16)</summary>

Run `npm test -- src/lib/cost/baseline.test.ts`.

- `uses standard input and output rates without applying discounts`
- `sums workloads before rounding or annualizing`
- `allows zero traffic and the boundaries of each percentage`
- `rejects invalid fields {"provider":"Unknown"}`
- `rejects invalid fields {"modelId":""}`
- `rejects invalid fields {"requestsPerMonth":-1}`
- `rejects invalid fields {"requestsPerMonth":9007199254740991}`
- `rejects invalid fields {"inputTokens":1.5}`
- `rejects invalid fields {"outputTokens":null}`
- `rejects invalid fields {"outputTokens":"9"}`
- `rejects invalid fields {"quality":"invalid"}`
- `rejects invalid fields {"prefixPercent":-0.5}`
- `rejects invalid fields {"batchPercent":100.1}`
- `rejects invalid fields {"task":"unknown"}`
- `rejects invalid fields {"extra":"not a workload field"}`
- `rejects empty, sparse and oversized lists`

</details>

<details>
<summary>src/lib/cost/optimize.test.ts (19)</summary>

Run `npm test -- src/lib/cost/optimize.test.ts`.

- `covers six providers with traceable prices and task tiers`
- `applies prompt bands per request with inclusive lower boundaries`
- `switches the DeepSeek schedule for baseline and alternatives together`
- `rejects usage over the model limit and excludes ineligible alternatives`
- `retains Sonnet on hard traffic and never adds this alternative to combined savings`
- `rounds the chosen share down and reprices each group independently`
- `skips empty splits, unmet quality floors, frontier and economy workloads`
- `keeps a cheaper cached incumbent and reports zero when no budget model fits`
- `applies batch first and prices cached traffic once at the applicable rate`
- `keeps a fully batchable safe-integer volume intact`
- `excludes ineligible, cold or uneconomic cache scenarios`
- `uses complete Mistral blocks and never discounts the same requests twice`
- `uses only the replacement's rates and applies the 20% credit last`
- `accounts for a higher base price when the net cost is cheaper`
- `limits the easy route and respects a hard frontier requirement`
- `avoids routing for floating-point noise alone`
- `flags an unmet quality floor without inventing a saving`
- `reconciles every delta across providers, mixed traffic and idle lines`
- `rejects invalid scenario settings`

</details>

<details>
<summary>src/lib/cost/token-cost.test.ts (15)</summary>

Run `npm test -- src/lib/cost/token-cost.test.ts`.

- `calculates the cost of 250,000 tokens correctly`
- `returns zero for zero tokens`
- `returns zero for an explicitly zero price`
- `rejects invalid token count: -1`
- `rejects invalid token count: 1.5`
- `rejects invalid token count: NaN`
- `rejects invalid token count: Infinity`
- `rejects invalid token count: 9007199254740992`
- `rejects invalid price: -1`
- `rejects invalid price: NaN`
- `rejects invalid price: Infinity`
- `rejects invalid price: -Infinity`
- `preserves precision for very small token costs`
- `avoids intermediate multiplication overflow`
- `rejects a calculated cost that exceeds the numeric range`

</details>

<details>
<summary>src/lib/draft.test.ts (5)</summary>

Run `npm test -- src/lib/draft.test.ts`.

- `preserves incomplete fields and inferred labels across a reload`
- `requires explicit numbers even when zero is allowed`
- `rejects damaged or oversized saved data`
- `rejects stale selections and shares outside the visible slider`
- `calculates both sample workloads from the catalogue`

</details>

<details>
<summary>src/lib/intake/intake.test.ts (48)</summary>

Run `npm test -- src/lib/intake/intake.test.ts`.

- `keeps the documented prompt and schema in sync with the request`
- `keeps nested array limits out of Gemini's grammar and enforces them on review`
- `keeps explicit flags and marks values absent from the description`
- `flags omitted fields even if the model claims everything was explicit`
- `preserves the explicit label 'Must stay frontier' when the suggestion disagrees`
- `preserves the explicit label 'Good enough is fine' when the suggestion disagrees`
- `preserves the explicit label 'Cheapest that works' when the suggestion disagrees`
- `leaves the suggestion for review on ambiguous input 'Do not choose Cheapest that works.'`
- `leaves the suggestion for review on ambiguous input 'Must stay frontier is not required.'`
- `leaves the suggestion for review on ambiguous input 'Cheapest that works?'`
- `leaves the suggestion for review on ambiguous input 'Must stay frontier. Cheapest that works.'`
- `leaves the suggestion for review on ambiguous input 'Cheapest that works. Or maybe Must stay frontier.'`
- `leaves the suggestion for review on ambiguous input 'Cheapest that works. Actually, use frontier.'`
- `leaves the suggestion for review on ambiguous input 'Cheapest that works. Do not use Cheapest that works.'`
- `keeps a frontier suggestion when a negation wraps across lines: Do not choose:\nCheapest that works.`
- `keeps a frontier suggestion when a negation wraps across lines: Do not choose\nCheapest that works.`
- `keeps a frontier suggestion when a negation wraps across lines: Don't select:\nCheapest that works.`
- `keeps a frontier suggestion when a negation wraps across lines: Never use\nCheapest that works.`
- `accepts a standalone label on a new line after an ordinary workload description`
- `marks a corrected quality even when the model omitted the flag and the enum appears literally`
- `does not apply one standalone preference across workloads`
- `rejects an invalid suggestion before considering an explicit label`
- `rejects all lines on unknown model`
- `rejects all lines on negative requests`
- `rejects all lines on range violation`
- `rejects all lines on invented price`
- `rejects all lines on unknown inferred key`
- `rejects all lines on duplicate inferred key`
- `rejects all lines on missing inferred metadata`
- `preserves every generated line for review even without inference flags`
- `rejects truncated, blocked, empty and oversized responses`
- `reserves once with 4900 ms latency`
- `reserves once with 15001 ms latency`
- `ignores spoofable headers without a trusted address`
- `bounds rolling Gemini text spend even at full model limits`
- `reserves using a pseudonym before a single provider call`
- `keeps the #26 chat workload balanced and reviewable after a mocked economy suggestion`
- `cancels a stalled upload without reserving a slot`
- `fails before reservation on empty, malformed or oversized input`
- `fails closed without trusted IP or configuration`
- `skips Gemini on reservation result budget`
- `skips Gemini on reservation result ip_limit`
- `skips Gemini on reservation result unexpected`
- `never forwards a database error to the user or proceeds to Gemini`
- `does not retry an ambiguous timeout`
- `redacts an upstream HTTP 400 and avoids retries`
- `redacts an upstream HTTP 503 and avoids retries`
- `offers a manual fallback for invalid provider responses`

</details>

<details>
<summary>src/lib/pricing/catalogue.test.ts (7)</summary>

Run `npm test -- src/lib/pricing/catalogue.test.ts`.

- `returns pricing for a supported model`
- `returns undefined for an unknown provider`
- `returns undefined for an unknown model`
- `returns undefined for empty identifiers`
- `requires an exact model identifier match`
- `contains unique provider and model combinations`
- `contains valid standard token prices`

</details>

<details>
<summary>src/lib/reports/reports.test.ts (33)</summary>

Run `npm test -- src/lib/reports/reports.test.ts`.

- `reprices valid lines and publishes only snapshot fields`
- `denies missing, malformed, forged and report-mismatched tokens before any lookup`
- `rejects signatures from another server secret`
- `keeps email authorization out of the public page and social metadata`
- `keeps the email token in the authorization header of the email POST only`
- `allows the creator to request delivery once without forwarding the signature`
- `rejects forged, malformed and oversized inputs before storage`
- `restricts opt-ins using stored savings`
- `blocks delivery on limit`
- `blocks delivery on duplicate`
- `blocks delivery on unexpected`
- `blocks delivery on outage`
- `reports accepted without exposing contacts`
- `reports failed without exposing contacts`
- `reports sender_unavailable without exposing contacts`
- `allows observed Supabase latency for creation and public previews`
- `bounds each email RPC separately and keeps the sender deadline`
- `does not retry save_report or send after its timeout`
- `does not retry request_report or send after its timeout`
- `gives the browser time for upload, sequential work and transport, with no retry`
- `keeps creator access and discloses disabled delivery without RESEND_API_KEY`
- `keeps creator access and discloses disabled delivery without EMAIL_FROM`
- `restricts test delivery from onboarding@resend.dev to undefined`
- `restricts test delivery from Tokenfold <Onboarding@Resend.dev> to other@example.org`
- `restricts test delivery from onboarding@resend.dev to  TEST@example.org`
- `rejects missing and malformed delivery choices before storing a lead or sending`
- `only saves private details when off was requested and the sender is off`
- `only saves private details when off was requested and the sender is normal`
- `only saves private details when off was requested and the sender is test`
- `only saves private details when normal was requested and the sender is off`
- `only saves private details when normal was requested and the sender is test`
- `only saves private details when test was requested and the sender is normal`
- `only saves private details when test was requested and the sender is off`

</details>

### Playwright and client assets

Run `npm run test:browser`. The entry point `scripts/browser.mjs` builds with synthetic server markers, scans the static assets and launches `e2e/calculator.pw.ts` using `playwright.config.ts`. Each of these seven cases runs on desktop and mobile.

1. Failed intake preserves manual editing, focus, reload, cost calculation and the low-savings offer.
2. Corrected draft quality still requires explicit review after reload.
3. A stalled intake waits through 31 seconds and stops once at 35 seconds.
4. The incumbent comparison updates with the easy share. The call invitation leads to the disclosure without publishing a report.
5. Off mode saves only, defaults to no call or alert and retains the public URL.
6. Test mode discloses recipient restrictions, sends the explicit mode and retains the link after simulated save-only handling.
7. Pending creation and delivery prevent scenario changes or edits. Simulated normal acceptance preserves the link.

### Isolated PostgreSQL

Run `python3 scripts/verify-intake-postgres.py supabase/intake.sql`. The runner creates and removes a private cluster. The second file runs inside it.

- `scripts/verify-intake-postgres.py` checks socket isolation, role restrictions, invalid tags, isolation levels, races at both limits, safe intake migration reapplication and rolling expiry boundaries.
- `scripts/report_checks.py` checks report RLS, table and RPC permissions, distinct UUIDs, unchanged snapshots after lead capture, stored preference, concurrent duplicates, per-recipient and per-IP quotas, expiry and permanent duplicate suppression.
