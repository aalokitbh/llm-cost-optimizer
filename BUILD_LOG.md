# Build Log

## Day 1 — 2026-12-21

**Hours worked:** Approx 5 Hours

**Shipped today:** Analyzed the assignment requirements,
evaluated the proposed technology stack, initialized the
local Git repository, configured SSH authentication,
connected the GitHub remote, and established the initial
issue-driven development workflow.

**Learned:** Explored how LLM API pricing works, why
cost calculations need deterministic logic, and how
different optimization strategies can interact. Also
learned how SSH authentication and Git remote tracking work.

**Stuck on:** GitHub rejected SSH authentication despite
an existing Ed25519 key pair on my machine. After checking
the SSH agent and GitHub account settings, I discovered
that the public key was missing from my GitHub account.
Registered the existing public key and successfully
verified authentication.

**Tomorrow:** Complete repository configuration,
initialize the Next.js application, establish automated
testing, research provider pricing, and begin implementing
the baseline cost calculator.

## Day 2 — 2026-12-22

**Hours worked:** 5

**Shipped today:** Set up the Next.js app, added GitHub Actions and Vitest, and merged the validated token cost helper with 15 tests. The monthly calculator and optimization logic carried over.

**Learned:** Practised TypeScript functions, testing exceptions and keeping sub-cent amounts unrounded while calculating costs.

**Stuck on:** None reported.

**Tomorrow:** Finish the pricing catalogue, connect it to the baseline and work towards the workload editor and results.

## Day 3 — 2026-12-23

**Hours worked:** 5

**Shipped today:** Expanded the catalogue, built the monthly baseline and optimization engine, and added the Tokenfold editor and results dashboard. Added an optional AI intake route with editable suggestions, a required review step and a manual fallback. Browser checks covered unconfigured intake and a separate synthetic success response. Later live tests exposed an intake failure tracked in #17.

**Learned:** A higher list price can still yield a lower bill after eligible discounts. Comparing only list prices hid a valid candidate in an early implementation. A regression test now checks this case.

**Stuck on:** The configured intake returned HTTP 502. Investigation found provider HTTP 400 errors and a separate HTTP 503. One live test with a simpler schema and extended diagnostic timeouts then succeeded. The Next.js route then returned HTTP 200 in 3.29 seconds with normal timeouts. See [the investigation](PROMPTS.md#december-23-investigation-of-issue-17). Local PostgreSQL initialization was blocked by the development sandbox, so the isolated reservation tests were added to CI. While GitHub access was being established, the first two changes were developed against locally drafted criteria. Issues #9 and #10 were published after their branches were pushed. The remaining issues were posted before their respective pull requests.

**Tomorrow:** Work on report storage, privacy, lead capture, email and shareable links. Confirm the service configuration needed for live tests.

### Assumptions and decisions

- The assignment leaves the easy-request split open. A 20% scenario for balanced workloads keeps most requests on the primary model. A zero setting removes the assumption. The initial 80% hit rate represents four out of five warm requests, with the first write still charged. Both are editable.
- Model switching, eligible batching and cache reuse precede split routing. The optional 20% Meterline discount applies once to the remaining cost. The assumed ability to stack it must be checked against any real contract.
- The DeepSeek API evidence supports two distinct current model IDs. Counting an alias as a third tier would duplicate a model. This remains a coverage exception. Where prefix minimums could not be verified, the estimate omits a cache discount.
- Ten workload lines bound the review screen and extraction size. The user can always enter them manually. Intake reserves against maximum token rates to limit exposure even under concurrent requests.

## Day 4 — 2026-12-24

**Hours worked:** 7

**Shipped today:** Implemented public report snapshots, savings cards, optional private lead capture and backend email requests for #19 and #20. The paired assistant successfully applied the reports migration to hosted Supabase, stored a synthetic lead, confirmed duplicate prevention and verified that the public snapshot excluded private contact data. For PR #21, added creator-only email authorization and longer report deadlines. Local lint, type checks, all 103 tests and the production build passed. [Verification notes](TESTS.md#report-sharing-and-email) distinguish the local simulations from the hosted checks.

**Learned:** Pending personal reflection.

**Stuck on:** The paired assistant observed hosted Supabase response times of 5.5–9.4 seconds. The four-second cutoff caused report creation failures and unavailable public previews. Raised the deadline to 15 seconds per report RPC and verified the change locally with simulated delays. Database writes have no automatic retry.

**Tomorrow:** Recheck the updated deadlines and creator authorization against the existing hosted setup. Inbox delivery remains pending an authorized sender and recipient.

## Day 5 — 2026-12-25

**Hours worked:** 7

**Shipped today:** For #23, raised the intake reservation and browser deadlines to 15 and 35 seconds, kept one attempt per stage and checked the $4.325376 rolling ceiling. Protected pending saves and sends, improved keyboard focus and field contrast, and kept creator-only contact opt-in available in all three delivery modes. Added [production browser checks](TESTS.md#production-verification-for-23) to CI. PR #25 merged into `main` at `692d6e1` with green CI.
For [#24](TESTS.md#december-25-production-evidence-for-24), the paired assistant recorded [mobile PageSpeed scores](https://pagespeed.web.dev/analysis/https-tokenfold-rho-vercel-app/akju3ocxwhn0mbp2dd1d1v?form_factor=mobile) of 100/100/100 for Performance, Accessibility and Best Practices on the initial [Tokenfold homepage](https://tokenfold-rho.vercel.app). After production configuration, the paired assistant verified two public snapshots, Open Graph and Twitter tags, distinct 1200 × 630 PNGs, creator-only contact storage with the sender off and duplicate rejection.

**Learned:** Pending personal reflection.

**Stuck on:** Pending personal reflection. In the paired assistant’s live test, Gemini returned `economy` for “Good enough is fine.” The draft flagged quality as inferred and blocked calculation until review. Manually correcting the choice to `balanced` and confirming yielded $3.60 per month. The subsequent [#26 correction](TESTS.md#simulated-quality-review-for-26) was verified with simulated responses only.

**Tomorrow:** Pending personal plan. Inbox delivery verification remains open in [#22](https://github.com/aalokitbh/llm-cost-optimizer/issues/22).

## Day 6 — 2026-12-26

**Hours worked:** Pending personal time log.

**Shipped today:** On `feat/submission-readiness`, Codex checked the supplied launch drafts and recalculated the acquisition funnel for #28. For #29, it added a separate estimate that keeps harder requests on the current model, required explicit delivery choices and surfaced optional offers before public sharing. It checked prices and tiers against the repository evidence, updated the technical documentation and recorded a [synthetic browser walkthrough](README.md#walkthrough) for #30. Local checks passed lint, type checking, 143 unit tests, the production build, 14 Chromium cases and isolated PostgreSQL checks.

The paired assistant separately verified baseline `5bc51cd` with 132 unit tests, 6,480 additional in-memory scenarios and two existing synthetic production reports with their preview images. The [December 25 mobile audit](https://pagespeed.web.dev/analysis/https-tokenfold-rho-vercel-app/e2ssr0jqu0hr9cm6l3m281?form_factor=mobile) scored 91 for Performance and 100 each for Accessibility and Best Practices on that baseline. See [verification scope](TESTS.md#december-26-evidence).

**Learned:** Pending personal reflection.

**Stuck on:** A paired-assistant test of the previous version showed an omitted delivery mode reaching a mocked sender. The regression now rejects that input before storage. General inbox delivery remains unverified. The catalogue has evidence for only two independent DeepSeek endpoints. Three real customer conversations, the developer’s personal retrospective and the Day 6 time log remain outstanding.

**Tomorrow:** Pending personal plan. The developer retains the review and submission decision.
