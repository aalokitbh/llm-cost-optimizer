# Measuring whether Tokenfold creates useful sales conversations

## North Star

Count distinct new companies that attend a qualified Meterline review in a rolling 30-day window. A qualified review requires a person who owns the bill, a real workload with more than $1,000 in estimated monthly savings, and confirmation that the team can evaluate an alternative or commit predictable volume. Count a company once, even if three colleagues attend. Estimates may be wrong, so a salesperson must check the workload before marking the review qualified.

This is a tool a team might use only after a large invoice or a model change. Frequent visits could just mean someone is struggling with the form. A qualified review is closer to the decision the tool is meant to support.

## Three inputs

1. **First reports.** Count distinct consenting visitors who complete a calculation with their own inputs. Aim for 100 in 30 days. Exclude sample-only runs, demos and recalculations. A browser identifier is an imperfect proxy for a person.
2. **High-opportunity share.** Divide first reports above $1,000 in estimated monthly savings by all first reports. Start with a 25% hypothesis. Watch for implausible volumes and mistaken token units.
3. **Booking conversion.** Divide high-opportunity reports that lead to a confirmed booking within 14 days by high-opportunity reports old enough to observe the full window. At 20%, 25 eligible reports yield five bookings. A checked interest box alone does not qualify.

## First instrumentation

This is a proposed measurement plan. Start with consented, deduplicated events for calculation, savings band and call interest, then reconcile actual bookings and attendance privately. Use first-touch channel, a short-lived random identifier and coarse bands. Keep prompts, contact details, exact spend, report URLs and IP addresses out of analytics. Keep the private sales record separate. Review aggregate counts weekly and document missing consent and cross-device duplication.

If 50 mature first reports produce no bookings, pause new distribution. If few estimates qualify, narrow acquisition to larger workloads. If many qualify, test whether the public-link requirement or an unconvincing savings estimate is discouraging contact. Interview willing users before changing the product.
