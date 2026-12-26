# Development retrospective

These notes document the work and evidence available on December 26. Codex drafted the accounts below. The developer still needs to confirm the personal choices and reflections, including which bug was hardest.

## 1. Investigating the failed intake in #17

A short description of 1,000 support chats with Claude Sonnet 5.6, 800 input tokens and 200 output tokens per request returned HTTP 502 locally. The mocked tests had passed. They exercised how Tokenfold handled a response, but could say nothing about whether Gemini would accept the schema.

Codex investigated the failure. The Gemini project showed three HTTP 400 errors without a precise rejection reason. Nested array limits were a suspect because they increase the complexity of the provider's output grammar. The change in `d5081ad` removed both array maxima from the provider schema. The prompt still limits workloads to ten. Application code rejects oversized lists and checks that inferred fields are unique and recognized.

The [diagnostic record](PROMPTS.md#december-23-investigation-of-issue-17) also shows a successful quota reservation followed by an upstream 503. The route now distinguishes temporary unavailability and offers manual entry. A later diagnostic with longer deadlines took 4.9 seconds to reserve and 8.6 seconds for inference. The regular local endpoint subsequently returned 200 in 3.29 seconds. The quantities matched the input and yielded a $3.60 baseline. Those successes left two uncertainties. The original 400s had no confirmed cause, and the successful draft still flagged two supplied fields as inferred.

## 2. Reversing the list-price filter

The earlier implementation notes describe an initial rule that excluded models with higher standard prices. That shortcut would simplify the shortlist and keep every savings bar positive. It also discards a model before the calculator has evaluated whether the workload qualifies for its lower cache prices. The ranking in `4177c0b` already uses the revised approach. The working notes are the evidence for the earlier filter. No separate commit preserves it.

The [regression case](src/lib/cost/optimize.test.ts) makes the difference measurable. It uses 1,000 requests, each with 1,000 identical input tokens and one output token. The current Ministral 3 (3B) costs $0.1001 for the month. Haiku 5.5 at standard rates would cost $0.1005. Rejecting the extra $0.0004 would miss the effect of the repeated prefix. With 800 reads at $0.01 per million tokens and 200 writes at $0.125, input costs $0.008 plus $0.025. Output adds $0.0005. The total is $0.0335 and savings are $0.0666.

The reversal changes the explanation as well as the ranking. Tokenfold compares eligible costs and preserves the negative model change so that every component reconciles. The earlier retrospective attributed this example to batching. The fixture has zero batch traffic. Caching accounts for the difference.

## 3. How the intake prompt evolved in #26

On December 25 the paired assistant tested revision `692d6e1` with this synthetic input, preserved in the [route regression](src/lib/intake/intake.test.ts).

> Our support chatbot uses Anthropic Claude Sonnet 5.6 (claude-sonnet-5-6) for 1000 chat requests per month. Each request averages 800 input tokens and 200 output tokens. Good enough is fine. The repeated input prefix is 0% and 0% can wait 24 hours.

Gemini selected `economy`. That was a valid enum value, but it lowered the user's quality floor. The review step stopped calculation until the paired assistant corrected the field to `balanced` and confirmed it. The old prompt supplied a default while leaving the mapping from the editor's wording implicit.

Commit `6aea85c` put all three UI labels and their meanings into the [prompt](PROMPTS.md#full-system-instruction). A deterministic check handles a single validated workload with one unambiguous standalone choice. A correction changes only quality and keeps it marked for review. Tests also exposed a failure when “Do not choose” and the following label appeared on separate lines. Commit `2985880` keeps the negation attached. Ambiguous statements, questions and multiple workloads stay subject to manual judgment. Mocked route and browser checks exercise the fix. The revised prompt still needs a live check.

## 4. AI coding tools and verification

The developer used ChatGPT to discuss Git, TypeScript, Vitest and the token-cost formula, wrote the initial helper and tests and ran them locally. On December 23 the developer authorized Codex to automate part of the roadmap. Codex researched rates, implemented the baseline and comparison engine, built the editor and intake, wrote tests and documentation, and handled GitHub work including earlier pull requests and merges. The paired assistant conducted the hosted checks attributed in [TESTS.md](TESTS.md). Codex checked and edited the supplied Day 6 planning drafts, added the incumbent comparison and delivery checks, and captured the local browser walkthrough.

There are different verification boundaries for each tool. Gemini proposes structured drafts. Validated counts, published rate cards and deterministic code control the bill. The paired assistant's synthetic check of `5bc51cd` exposed an email consent bug. Omitting the delivery mode reached a mocked sender even though the UI normally supplied it. The new regression checks for rejection before storage or delivery.

The earlier AI-assisted retrospective also misidentified the discount in the price-filter example. The correction above comes from inspecting the test and recalculating the bill. Neither case establishes that the developer personally caught the error. A first-hand example and the developer's own assessment of what they trusted remain pending.

## 5. Self-assessment

Pending the developer’s own 1–10 scores and reasons for discipline, code quality, design sense, problem-solving and product thinking.
