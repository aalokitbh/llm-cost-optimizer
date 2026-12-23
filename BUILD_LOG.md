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
