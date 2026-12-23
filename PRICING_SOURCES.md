# Published API rates

Snapshot for text estimates on 2026-12-23. All rates are USD per million tokens. Dashes represent pricing we cannot apply. Unknown eligibility excludes a discount. Estimates exclude tool calls, free credits, taxes, individual agreements and regional surcharges. The rate cards use one average-sized request per workload. For traffic crossing a price threshold, enter separate lines. The hypothetical Meterline credit is a scenario specified by the assignment, outside the provider rates.

## OpenAI

Standard global text service, USD per million tokens. Each linked price row covers standard and Batch API usage, including cached tokens. The cache columns show the 30-minute and 12-hour write prices.

| Model ID | Input | Output | Read | 30m write | 12h write | Batch in | Batch out | Official source and date |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `gpt-6.3-astra` | $8 | $40 | $0.4 | $10 | $20 | $4 | $20 | [Rates](https://developers.openai.com/api/docs/pricing) · checked 2026-12-23 |
| `gpt-6.2-sol` | $2 | $10 | $0.1 | $2.5 | $5 | $1 | $5 | [Rates](https://developers.openai.com/api/docs/pricing) · checked 2026-12-23 |
| `gpt-6.1-terra` | $1 | $5 | $0.05 | $1.25 | $2.5 | $0.5 | $2.5 | [Rates](https://developers.openai.com/api/docs/pricing) · checked 2026-12-23 |
| `gpt-6-luna` | $0.1 | $0.5 | $0.01 | $0.125 | $0.25 | $0.05 | $0.25 | [Rates](https://developers.openai.com/api/docs/pricing) · checked 2026-12-23 |

- A request above **272,000 input tokens**, including cached input, uses twice every input, read and write rate and 1.5 times the output rate for the **entire** request. These factors apply to standard and batch processing. Under Batch, each listed cache price is halved just like the input price.
- [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) requires an identical prefix of at least 1,024 tokens. Implicit mode can set breakpoints automatically. Explicit mode needs a marked breakpoint. The write price replaces ordinary input billing on those tokens. The longer retention option is available in Responses.
- [Model cards](https://developers.openai.com/api/docs/models) list a 1,050,000-token context and 128,000 maximum output for [Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra), [Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol), [Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) and [Luna](https://developers.openai.com/api/docs/models/gpt-6-luna). Excludes residency, special processing modes and tool fees.

## Anthropic

Direct Claude API at global standard rates, USD per million tokens. The cache columns show the 5-minute and 1-hour write prices. Each linked row includes the Batch API rates.

| Model ID | Input | Output | Read | 5m write | 1h write | Batch in | Batch out | Official source and date |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `claude-fable-5-2` | $8 | $40 | $0.2 | $10 | $16 | $4 | $20 | [Rates](https://platform.claude.com/docs/en/about-claude/pricing) · checked 2026-12-23 |
| `claude-opus-5-6` | $4 | $20 | $0.2 | $5 | $8 | $2 | $10 | [Rates](https://platform.claude.com/docs/en/about-claude/pricing) · checked 2026-12-23 |
| `claude-sonnet-5-6` | $2 | $10 | $0.1 | $2.5 | $4 | $1 | $5 | [Rates](https://platform.claude.com/docs/en/about-claude/pricing) · checked 2026-12-23 |
| `claude-haiku-5-5` | $0.1 | $0.5 | $0.01 | $0.125 | $0.2 | $0.05 | $0.25 | [Rates](https://platform.claude.com/docs/en/about-claude/pricing) · checked 2026-12-23 |

- For **Haiku 5.5 only**, above **100,000 input tokens per request**, including cache reads and writes, multiply every token rate by five for the full request. This gives $0.50 input, $2.50 output, $0.05 read, $0.625 short write and $1 long write. Batch input and output become $0.25 and $1.25. There is no such threshold on the other three entries.
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) starts at 512 prefix tokens for all four. Reads include refreshes. The [Batch API discount](https://platform.claude.com/docs/en/about-claude/pricing) stacks with cache pricing, halving read and write rates for eligible tokens. [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) can expire after 24 hours.
- [IDs and model limits](https://platform.claude.com/docs/en/models/overview) list 1M context and 128K maximum output, represented conservatively as 1,000,000 and 128,000. Excludes fast mode, regional overrides and tool fees.

## Google

Gemini Developer API, paid global text rates in USD per million tokens, including thinking tokens in output. The Gemini 4 write column uses the ordinary input rate for an implicit miss. Flash-Lite storage is separate.

| Model ID | Input | Output | Read | Implicit miss | Long write | Batch in | Batch out | Official source and date |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `gemini-4-carbon` | $4 | $20 | $0.2 | $4 | — | $2 | $10 | [Rates](https://aistudio.google.com/docs/pricing#gemini-4-carbon) · checked 2026-12-23 |
| `gemini-4-neon` | $3 | $15 | $0.15 | $3 | — | $1.5 | $7.5 | [Rates](https://aistudio.google.com/docs/pricing#gemini-4-neon) · checked 2026-12-23 |
| `gemini-helium` | $1.5 | $7.5 | $0.075 | $1.5 | — | $0.75 | $3.75 | [Rates](https://aistudio.google.com/docs/pricing#gemini-helium) · checked 2026-12-23 |
| `gemini-3.5-flash-lite` | $0.3 | $2.5 | $0.03 | — | — | $0.15 | $1.25 | [Rates](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) · checked 2026-12-23 |

- [Implicit caching](https://aistudio.google.com/docs/caching) on Carbon, Neon and Helium requires at least 4,096 prefix tokens. Cache hits are opportunistic. A miss currently incurs the input rate, with no extra write or storage charge. Batch halves each rate, including reads ($0.10, $0.075 and $0.0375 respectively). Google announced a 1.25× write rate and a default minimum 5-minute retention starting **2027-01-12**. Recheck before using these rates after that change.
- [Flash-Lite pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) lists $0.03 per million cached input tokens ($0.015 batch) and $1 per million stored tokens per hour for explicit caching. Its implicit minimum was absent from the provider's minimum-length table. The calculator omits cache savings for this entry because neither the eligibility threshold nor an explicit storage duration can be established from the form.
- [Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon), [Neon](https://aistudio.google.com/docs/models/gemini-4-neon) and [Helium](https://aistudio.google.com/docs/models/gemini-helium) share 1,048,576 tokens between input and output. We use their 65,536 default output limit, excluding long decode. [Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) lists 1,048,576 input plus 65,536 output separately. A shared-window check is conservative for that model. Excludes free tiers, paid tools and promotional pricing.

## Mistral

Global Standard in USD per million text tokens. The API rates below cover three generally available first-party models. They exclude public previews, priority service and the 10% regional surcharge.

| Model ID | Input | Output | Cache read | Cache fill | Batch input | Batch output | Evidence and date |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [`mistral-large-4-0`](https://docs.mistral.ai/models/mistral-large-4-0) | $0.70 | $2.10 | $0.07 | $0.70 | $0.35 | $1.05 | [Rates](https://docs.mistral.ai/inference/pricing?currency=usd) · [Cache](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) · [Batch](https://docs.mistral.ai/resources/faq) · checked 2026-12-23 |
| [`mistral-small-2603`](https://docs.mistral.ai/models/mistral-small-4-0-26-03) | $0.15 | $0.60 | — | — | $0.075 | $0.30 | [Rates](https://docs.mistral.ai/inference/pricing?currency=usd) · [Batch](https://docs.mistral.ai/resources/faq) · checked 2026-12-23 |
| [`ministral-3b-2512`](https://docs.mistral.ai/models/ministral-3-3b-25-12) | $0.10 | $0.10 | — | — | $0.05 | $0.05 | [Rates](https://docs.mistral.ai/inference/pricing?currency=usd) · [Batch](https://docs.mistral.ai/resources/faq) · checked 2026-12-23 |

- The [batch guide](https://docs.mistral.ai/inference/batch-processing) and FAQ give a 50% discount across models. Each batch rate is half its standard counterpart. The calculator assumes eligible traffic can use asynchronous processing. That is no guarantee of completion in 24 hours.
- The [cache guide](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) bills uncached tokens at the standard rate. A fill is the full charge for a missed token. Compatible prefixes use whole 64-token blocks. No fixed lifetime or cache-plus-batch discount is assumed.
- The model-specific USD table showed no cached price for Small 4 or Ministral 3 (3B). The generic 10% cache example alone is insufficient to enable a discount for those models.
- The linked model cards give context windows of 1M, 256K and 256K respectively. We use conservative decimal limits where the provider rounds its published windows. No independent output ceiling was verified for these models.

## DeepSeek

Direct API chat rates in USD per million tokens. A cache miss is also the fill price. Both active API identifiers are included. The [official table](https://api-docs.deepseek.com/quick_start/pricing/) identifies retired Flash names as aliases for the same underlying deployment. A third distinct direct-API tier could not be verified.

| Model ID | Window | Input or fill | Output | Cache read | Batch | Evidence and date |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `deepseek-v4-pro` | Peak | $1.32 | $3.96 | $0.044 | — | [Rates](https://api-docs.deepseek.com/quick_start/pricing/) · checked 2026-12-23 |
| `deepseek-v4-pro` | Off-peak | $0.66 | $1.98 | $0.022 | — | [Rates](https://api-docs.deepseek.com/quick_start/pricing/) · checked 2026-12-23 |
| `deepseek-flash` | Peak | $0.30 | $1.20 | $0.006 | — | [Rates](https://api-docs.deepseek.com/quick_start/pricing/) · checked 2026-12-23 |
| `deepseek-flash` | Off-peak | $0.15 | $0.60 | $0.003 | — | [Rates](https://api-docs.deepseek.com/quick_start/pricing/) · checked 2026-12-23 |

- Peak periods are 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday excluding Chinese public holidays. All other hours use off-peak pricing. These are two billing windows, independent of the share that can wait for batch processing. No separate batch rate was verified.
- [Automatic disk caching](https://api-docs.deepseek.com/guides/kv_cache/) reuses an exact stored prefix on a best-effort basis. Shared prefixes may need multiple requests before they are reusable. Eviction can occur after hours or days. The current guide gives no fixed minimum. No guaranteed hit rate is implied.
- The pricing page identifies V4-Pro-0813 and V4.1-Flash-1214. Both have 1M context and 384K maximum output. The calculator conservatively interprets those rounded labels as 1,000,000 and 384,000 tokens respectively. Tool, search and file charges are outside this text-token estimate.

## Together AI

Hosted open-weight models on global serverless inference. The [chat table](https://docs.together.ai/docs/serverless/models) lists API IDs, rate units and context windows. All amounts here are USD per million tokens. US-only routing, spot pricing and dedicated infrastructure are excluded.

| Model ID | Input | Output | Cache read | Cache fill | Batch input | Batch output | Evidence and date |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `moonshotai/Kimi-K3.1-Pro` | $2.00 | $10.00 | $0.20 | $2.00 | $2.00 | $10.00 | [Rates](https://docs.together.ai/docs/serverless/models) · [Cache](https://docs.together.ai/docs/inference/chat/prompt-caching) · [Batch](https://docs.together.ai/docs/inference/batch/overview) · checked 2026-12-23 |
| `zai-org/GLM-5.3-Flash` | $0.15 | $0.50 | $0.03 | $0.15 | $0.15 | $0.50 | [Rates](https://docs.together.ai/docs/serverless/models) · [Cache](https://docs.together.ai/docs/inference/chat/prompt-caching) · [Batch](https://docs.together.ai/docs/inference/batch/overview) · checked 2026-12-23 |
| `Qwen/Qwen3.5-9B` | $0.17 | $0.25 | — | — | $0.17 | $0.25 | [Rates](https://docs.together.ai/docs/serverless/models) · [Cache](https://docs.together.ai/docs/inference/chat/prompt-caching) · [Batch](https://docs.together.ai/docs/inference/batch/overview) · checked 2026-12-23 |

- Batch pricing is explicitly standard for models outside the discount list. None of these three receives a batch discount. The 24-hour completion window is a target.
- Filling the cache adds no surcharge. The original input is still billable. Cache entries typically last about one hour, with earlier eviction possible. The provider says minimum prefix length and block size vary by model. Qwen has no published cached-input price, so all its input tokens incur the ordinary rate.
- The listed total context windows are 1,048,576 for Kimi, 1,048,575 for GLM and 262,144 for Qwen. The provider table gives no separate maximum output per model.

## Google Gemini for intake only

- `gemini-3.1-flash-lite` input $0.25 / output $1.50 per 1M text tokens, including thinking in output — [standard paid pricing](https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite) — checked 2026-12-23
- [Model limits](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) are 1,048,576 input tokens and 65,536 output tokens, checked 2026-12-23. The route requests one candidate, at most 2,048 output tokens and no tools. The ceiling calculation deliberately uses the full published limits. No cache, batch or free-tier discount is credited.
