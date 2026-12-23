# Calculator design

## Baseline

The workload is the boundary between user input and arithmetic. Each of 1–10 lines carries a provider and model ID, monthly request count, mean input and output tokens, task, quality floor and two percentages. The cap keeps a single interactive comparison readable. Callers must explicitly supply the shares, including zero. Idle lines are allowed. At least one input or output token is required per request.

`validateWorkload` checks the actual runtime value before use. TypeScript types alone cannot validate JSON from a browser or model. Counts and their monthly products must be safe integers. A missing price fails lookup. An explicit zero remains valid.

`calculateBaseline` multiplies each token count by requests and applies its own standard per-million rate. Savings are compared with an uncached, on-demand baseline. Annual costs assume twelve equal months. We use ordinary floating-point USD for estimates, preserve sub-cent amounts until display, and reject non-finite results. A billing ledger would need fixed-precision arithmetic and actual request-level metering.

`TESTS.md` includes an independently calculated example and the local verification commands.
