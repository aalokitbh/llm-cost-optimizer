# Getting Tokenfold to its first 100 users

## The first buyer

Start with the engineering lead at a seed-stage B2B support software company. A new customer has doubled ticket volume. Monthly model spend has crossed $5,000 and finance wants to know why cost per resolved ticket is rising. The lead can change the nightly tagging job this week. Moving a customer-facing assistant requires a separate quality review.

The search I would design for is “how much can I save batching ticket classification?” The first useful answer is a comparison they can reproduce with their own invoice. Show a two-line workload, hold the chat model to its quality floor, then change only the share of tagging requests that can wait. Ask the lead to test the proposed cheaper model on previously misclassified tickets before switching. A public link is optional. Some buyers will never share volumes outside their company.

## Where to look

Test the hypothesis that these leads read Latent Space, discuss routing in the LangChain Discord and follow engineers on X who publish inference benchmarks. Build a private X list around the vLLM and LiteLLM maintainers to find recurring cost questions. Use those questions to choose examples for the two public communities below. Confirm these reading habits in discovery calls.

## Thirty days, no advertising spend

A user counts once when they calculate a report with their own workload. Exclude sample-only runs and repeat calculations. Use a consenting browser’s random identifier across sessions for 30 days. Credit the first channel only and report the uncertainty from device changes. All numbers below are targets to test.

| First touch | Target visits | First reports | Team hours |
| --- | ---: | ---: | ---: |
| Founder introductions | 100 | 40 | 12 |
| Technical communities | 200 | 40 | 7 |
| Meterline capacity reviews | 40 | 20 | 5 |
| Total | 340 | 100 | 24 |

**Days 1–7.** Ask founders and accelerator operators for introductions to engineering leads in their portfolios. Aim for ten operators to forward the example to 20 relevant teams each, with half visiting. Offer a ten-minute bill review using aggregate counts. Bring a worked example that explains why caching the same prefix on a model being replaced overstates savings. A good first week means 20 real estimates across all channels, five above $1,000 in estimated monthly savings and one booked review. Record objections with permission.

**Days 8–14.** Publish the example as a Show HN demonstration on [Hacker News](https://news.ycombinator.com/show) and a reproducible cost breakdown for [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/) where community rules permit. Include an open-weight alternative and explain when the current model wins. Answer technical questions publicly. Ask interested readers to try one line from their bill. Avoid unsolicited messages.

**Days 15–21.** Test Meterline’s distinctive channel. During a capacity review with a consenting prospect, use Meterline’s own available capacity and routing coverage to identify where a commitment could actually be fulfilled. Offer a private walkthrough before any public link is created. Exclude existing paying accounts from acquisition counts. This requires access to Meterline’s inventory and presales pipeline and is a proposed channel.

**Days 22–30.** Follow up only with people who requested it. Compare confirmed bookings per team hour by first touch. If the first 50 estimates with 14 days of follow-up yield no booking, review where high-spend users stopped before expanding distribution. Distinguish interest in a call from an actual calendar booking.

See [unit economics](UNIT_ECONOMICS.md) for costs and [metrics](METRICS.md) for measurement limits.
