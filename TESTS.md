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
