# Tokenfold retrospective

I used ChatGPT and Codex to develop Tokenfold and draft this retrospective. The five scores are mine. Codex proposed the explanations in section 5 based on the project record.

## 1. The hardest bug was a workload description that returned no draft

When I tested plain-English intake locally, the app asked me to enter the workload manually. The terminal showed repeated HTTP 502 responses from `POST /api/intake`. I had just seen 80 tests pass. The intake tests used simulated responses, so they could pass even if Gemini rejected the request our server sent.

I needed to distinguish a rejected request from a reply that our parser could not read. I added development logging around the Gemini call, JSON parsing and validation. I could see the stage and upstream status without printing the workload or API key. Then I asked Codex to investigate the live failure.

The Gemini project showed three HTTP 400 errors. One possibility was that the nested arrays in our response schema had too many constraints. Codex removed two array limits from the schema sent to Gemini and kept the checks in our application. The server still rejects more than ten workloads. A separate live attempt got through the database reservation and hit a Gemini 503, so the route now explains temporary unavailability and keeps manual entry available.

The [local retest](PROMPTS.md#december-23-investigation-of-issue-17) returned 200 in 3.29 seconds. The draft preserved 1,000 monthly requests, 800 input tokens and 200 output tokens per request. The estimate came to $3.60. The draft still marked the model and monthly volume as inferred even though the input supplied both. That is why I would keep a live check that compares individual fields. The successful request also left the cause of the earlier 400s unresolved.

## 2. I changed the order of operations in the cost calculation

My first version of [the token-cost helper](src/lib/cost/token-cost.ts) multiplied the token count by the price per million and then divided by one million. I tried 250,000 tokens at a sample rate of $2 per million. The answer was $0.50, and the test passed.

During review with ChatGPT, I changed my mind about doing the multiplication first. The clearest example uses one million tokens at `Number.MAX_VALUE`, the largest finite number JavaScript can represent. It is an artificial test rate. At exactly one million tokens, the cost should equal the quoted rate. My original formula multiplied that rate by a million first, producing `Infinity`. Dividing afterward could never recover the answer.

I changed the formula to `(tokens / TOKENS_PER_MILLION) * pricePerMillionUsd`. For that example the first operation gives one. I also added a check on the result. At two million tokens and the same test rate, the final cost exceeds JavaScript’s finite range, so the helper throws a `RangeError`.

I made this change before the [first implementation commit](https://github.com/aalokitbh/llm-cost-optimizer/commit/247e5a90beef7f371e1b725f55b817e504276e82). The [tests](src/lib/cost/token-cost.test.ts) preserve both boundaries. Tiny charges matter more in practice. At a sample rate of $0.25 per million, a single token costs $0.00000025. Rounding each charge to cents would erase the entire $0.25 across a million identical requests.

## 3. How a valid Gemini response changed the user's quality requirement

On December 25, the assistant tested the deployed intake with this [synthetic workload](src/lib/intake/intake.test.ts).

> Our support chatbot uses Anthropic Claude Sonnet 5.6 (claude-sonnet-5-6) for 1000 chat requests per month. Each request averages 800 input tokens and 200 output tokens. Good enough is fine. The repeated input prefix is 0% and 0% can wait 24 hours.

Gemini returned `economy`. That value passed schema validation. Accepting it would have allowed the calculator to recommend models below the user's chosen quality floor. The review screen marked the field as inferred and blocked calculation until confirmation. The assistant corrected it to `balanced` before calculating the estimate.

The original prompt gave a default for missing quality. It left Gemini to interpret wording that the editor already defined precisely. Codex updated the [prompt](PROMPTS.md#full-system-instruction) to map “Must stay frontier” to `frontier`, “Good enough is fine” to `balanced`, and “Cheapest that works” to `economy`.

For a single workload, the server also looks for one unambiguous choice written as a standalone statement. If the model disagrees, the server corrects that field and flags it for review. One regression test puts “Do not choose” on the line above a label. Treating each line independently would reverse the user's meaning. The revised check keeps those lines together.

The [simulated tests](TESTS.md#simulated-quality-review-for-26) cover those cases. The revised prompt still needs a live Gemini check.

## 4. What I delegated to AI and where I intervened

ChatGPT initially misunderstood how I wanted to work and generated an entire baseline. When I saw the ZIP, I realized that I would have to explain design decisions I had never made. I set it aside, created an empty directory on my Mac, initialized Git and connected it to GitHub over SSH. My [first commit](https://github.com/aalokitbh/llm-cost-optimizer/commit/0478024cca89fdeba9f15e9ea4dcb5b0ac3cad01) contained only the README.

I used ChatGPT to work through TypeScript, Vitest and the billing formula. I wrote the first token-cost function and ran the tests locally. The first run failed because the test called a function that did not exist yet. Later, nine validation cases failed while the three ordinary cases passed. I added the input checks and reran the suite.

On December 23, with the deadline approaching, I authorized more automation. Codex researched prices, implemented substantial parts of the cost engine, editor, AI intake and report delivery, and helped with tests, documentation, pull requests and deployment. The [build log](BUILD_LOG.md) records the work by day.

I didn’t trust a passing test suite to establish that a live service worked. The intake failure was one reason. For email, the assistant verified that Resend marked one message delivered, and I confirmed that it reached my mailbox. That [test](TESTS.md#production-email-verification-for-22) covers the account owner only.

An earlier AI draft of this retrospective also credited batching for a saving in the [model comparison test](src/lib/cost/optimize.test.ts). The AI-assisted review caught that the example had zero batch traffic. Caching accounted for the saving.

## 5. Self-assessment

- **Discipline — 6/10.** I kept a daily build log and worked through issues and pull requests, but I left the three required customer conversations undone even though I knew about them on the first day.

- **Code quality — 8/10.** I give the most weight to the tests that catch double-counted savings and invalid inputs, with room to improve coverage of the point where our server sends a real request to Gemini.

- **Design sense — 8/10.** The results screen shows the monthly bill and the contribution of each change, but the separate routing comparison still asks readers to understand why two visible savings figures cannot be added together.

- **Problem-solving — 8/10.** I traced the failed draft from the browser to the intake route and added diagnostics, while the exact cause of the provider's initial rejections remained unresolved even after the route worked again.

- **Product thinking — 7/10.** People can see an estimate before sharing contact details and adjust assumptions themselves, but without interviews I have little evidence about which recommendations a team paying for inference would actually adopt.
