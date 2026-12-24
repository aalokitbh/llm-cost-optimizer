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

**Hours worked:** Pending personal time log. Automated execution time is excluded.

**Shipped today:** Expanded the catalogue, built the monthly baseline and optimization engine, and added the Tokenfold editor and results dashboard. Added an optional AI intake route with editable suggestions, a required review step and a manual fallback. Browser checks covered unconfigured intake and a separate synthetic success response. Later live tests exposed an intake failure tracked in #17.

**Learned:** A higher list price can still yield a lower bill after eligible discounts. Comparing only list prices hid a valid candidate in an early implementation. A regression test now checks this case.

**Stuck on:** The configured intake returned HTTP 502. Investigation found provider HTTP 400 errors and a separate HTTP 503. One live test with a simpler schema and extended diagnostic timeouts then succeeded. The Next.js route then returned HTTP 200 in 3.29 seconds with normal timeouts. See [the investigation](PROMPTS.md#december-23-investigation-of-issue-17). Local PostgreSQL initialization was blocked by the development sandbox, so the isolated reservation tests were added to CI. While GitHub access was being established, the first two changes were developed against locally drafted criteria. Issues #9 and #10 were published after their branches were pushed. The remaining issues were posted before their respective pull requests.

**Tomorrow:** Work on report storage, privacy, lead capture, email and shareable links. Confirm the service configuration needed for live tests.

### Assumptions and decisions

- The assignment leaves the easy-request split open. A 20% scenario for balanced workloads keeps most requests on the primary model. A zero setting removes the assumption. The initial 80% hit rate represents four out of five warm requests, with the first write still charged. Both are editable.
- Model switching, eligible batching and cache reuse precede split routing. The optional 20% Meterline discount applies once to the remaining cost. The assumed ability to stack it must be checked against any real contract.
- The DeepSeek API evidence supports two distinct current model IDs. Counting an alias as a third tier would duplicate a model. This remains a coverage exception. Where prefix minimums could not be verified, the estimate omits a cache discount.
- Ten workload lines bound the review screen and extraction size. The user can always enter them manually. Intake reserves against maximum token rates to limit exposure even under concurrent requests.

## December 24, 2026 · M4 · #19 and #20

**Hours worked:** Pending personal time log.

**Reflections:** Pending.

**Implemented** public snapshot creation after disclosure, report pages and savings cards, optional private lead capture, and backend Resend submission. Read both GitHub issues and started from fast-forwarded main at 29aea4a. Added one separate reports migration. The database reserves a unique report and address pair before the provider call. A failed or uncertain attempt still consumes that reservation to prevent repeated sends.

**Verified locally** with Node 22.17.0 and Postgres.app 18.6. The disposable socket-only cluster passed intake and report checks, including role denials, 24 concurrent snapshot requests after two prior saves, and ten concurrent attempts for the same report and recipient. One lead was saved. The sandbox initially denied shared memory and Turbopack worker ports. Reran with local permissions and set aside the generated Turbopack cache. The final npm run check passed lint, type checking, 93 tests including mocked delivery, and the production build.

**Crawler check** used the production server with temporary in-memory Supabase responses and synthetic Anthropic workloads at 1,000 and 4,000 requests. The first image stream failed. Combined the annual caption into one text child, rebuilt and repeated the HTTP checks. Twitterbot HTML contained the trusted image URL, Open Graph and large Twitter card tags. Monthly estimates of $4.74 and $18.96 produced different 1200 × 630 PNGs (29,172 and 32,798 bytes). An unknown UUID returned 404 with the missing report message.

**Pending** hosted migration and integration, authorized inbox verification, and deployment. No hosted SQL, Gemini request or actual email was used for M4.
