# Simulated customer scenarios

**All three scenarios are simulated. No real customer interviews took place.**

These AI-assisted examples use hypothetical workloads to explore decisions a team might face with Tokenfold. Every number is an assumption or arithmetic derived from one. The checks below are proposals. No customer results, quotations or verified savings are reported. The [interview status](CUSTOMER_CONVERSATIONS.md) remains 0 of 3.

## 1. Simulated scenario — A SaaS founder sees the support bill rise

**Workload.** Assume an early-stage product makes 12,000 support requests per month, averaging 900 input and 150 output tokens per request. The following month, volume grows by 25% to 15,000 requests.

**Decision.** Should the founder switch models or adjust the budget for growth? A larger bill alone cannot distinguish higher traffic from a more expensive request.

**Proposed check.** Keep the model, token averages and flat rates fixed. Input rises from 10.8 million to 13.5 million tokens and output from 1.8 million to 2.25 million. The monthly estimate should rise by 25% while cost per request stays flat. Compare that baseline with a second estimate in which only the average reply length changes.

**Question for a future interview.** When your last invoice changed, what information helped you explain the difference?

## 2. Simulated scenario — An AI engineer schedules ticket tagging

**Workload.** Assume 300,000 tickets need labels each month. Four in five can wait overnight. The remaining tickets need an immediate label for routing. All requests share instructions, but cache reuse is unknown.

**Decision.** How much work could move to batch processing without delaying urgent tickets? Repeated instructions alone do not establish a cache hit rate.

**Proposed check.** Compare an all-interactive baseline with 240,000 deferred requests and 60,000 interactive requests. Keep token counts and the model fixed. Apply any documented batch rate only to eligible traffic. Start with no cache credit, then vary the assumed hit rate separately and include any applicable write charges. Count each request once.

**Question for a future interview.** What happened the last time a ticket received its label late, and how did that affect the team?

## 3. Simulated scenario — An engineering lead evaluates cheaper routing

**Workload.** Assume a review set of 2,000 support tickets includes 40 urgent escalations. Suppose a cheaper classifier makes 20 errors in total.

**Decision.** Would 99% overall accuracy justify a switch? If all 20 errors were missed escalations, the classifier would miss half the urgent cases. If all errors involved routine tickets, it would miss none of the urgent cases. Both distributions give the same overall accuracy.

**Proposed check.** Define an acceptable missed-escalation rate before comparing models. Evaluate both on the same labelled cases, report urgent misses separately and include retries and human review in the cost comparison. Keep critical traffic on the current path until the alternative meets the agreed threshold.

**Question for a future interview.** Which mistakes would make you reverse a model change even if the API bill fell?
