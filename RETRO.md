# Development retrospective

Working notes for the December 23 implementation. The developer's final reflections and self-assessment are still pending.

## 4. How AI coding tools were used

ChatGPT helped explain Git, TypeScript, Vitest and the token-cost formula during the developer-led setup. The developer wrote the initial helper and tests and ran the checks locally. On December 23, the developer authorized Codex to automate a specific part of the roadmap. Codex researched pricing, implemented the baseline and comparison engine, built the workload editor and intake path, wrote tests and documentation, and handled GitHub issues, branches, pull requests and merges.

A concrete mistake came from the AI-assisted implementation of the optimizer. An early filter ruled out candidates with higher standard pricing. That looked reasonable until comparing the amount paid after a valid batch discount. The filter could reject a cheaper overall plan. The correction ranks by the eligible final cost and shows a signed change in list spend. The regression test in `src/lib/cost/optimize.test.ts` checks that case.

The calculator takes prices from documented rate cards. It accepts only validated workload inputs from the extraction model. Customer evidence, time logs, personal judgments and live-service verification still require direct evidence. The automated review and correction above do not establish that the developer independently found the bug. A personal walkthrough and an example the developer caught are still needed.

For issue #17, Codex investigated the live intake failure and proposed simplifying the Gemini response schema. Mock tests had verified the response handling without showing whether Gemini would accept the request. The investigation included automated regression tests and a browser check with simulated responses. Live test findings are recorded separately in [PROMPTS.md](PROMPTS.md).
