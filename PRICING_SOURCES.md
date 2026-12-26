# Published API rates

Snapshot for text estimates on 2026-12-23. All rates are USD per million tokens. Unknown eligibility excludes a discount. Estimates exclude tool calls, free credits, taxes, individual agreements and regional surcharges. The rate cards use one average-sized request per workload. For traffic crossing a price threshold, enter separate lines. The hypothetical Meterline credit is a scenario specified by the assignment, outside the provider rates.

## OpenAI

Standard global text service, USD per million tokens. The estimate uses 30-minute writes. The 12-hour rates are included for reference.

- gpt-6.3-astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching (12h): write $20 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch: input $4 / output $20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

- gpt-6.2-sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching (12h): write $5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

- gpt-6.1-terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching (12h): write $2.5 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch: input $0.5 / output $2.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

- gpt-6-luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching (12h): write $0.25 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

- A request above **272,000 input tokens**, including cached input, uses twice every input, read and write rate and 1.5 times the output rate for the **entire** request. These factors apply to standard and batch processing. Under Batch, each listed cache price is halved just like the input price.
- [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) requires an identical prefix of at least 1,024 tokens. Implicit mode can set breakpoints automatically. Explicit mode needs a marked breakpoint. The write price replaces ordinary input billing on those tokens. The longer retention option is available in Responses.
- [Model cards](https://developers.openai.com/api/docs/models) list a 1,050,000-token context and 128,000 maximum output for [Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra), [Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol), [Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) and [Luna](https://developers.openai.com/api/docs/models/gpt-6-luna). Excludes residency, special processing modes and tool fees.

## Anthropic

Direct Claude API at global standard rates, USD per million tokens. The estimate uses 5-minute writes. The 1-hour rates are included for reference.

- claude-fable-5-2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching (1h): write $16 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23

- claude-opus-5-6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching (1h): write $8 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23

- claude-sonnet-5-6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching (1h): write $4 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23

- claude-haiku-5-5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching (1h): write $0.2 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23

- For **Haiku 5.5 only**, above **100,000 input tokens per request**, including cache reads and writes, multiply every token rate by five for the full request. This gives $0.50 input, $2.50 output, $0.05 read, $0.625 short write and $1 long write. Batch input and output become $0.25 and $1.25. There is no such threshold on the other three entries.
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) starts at 512 prefix tokens for all four. Reads include refreshes. The [Batch API discount](https://platform.claude.com/docs/en/about-claude/pricing) stacks with cache pricing, halving read and write rates for eligible tokens. [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) can expire after 24 hours.
- [IDs and model limits](https://platform.claude.com/docs/en/models/overview) list 1M context and 128K maximum output, represented conservatively as 1,000,000 and 128,000. Excludes fast mode, regional overrides and tool fees.

## Google

Gemini Developer API, paid global text rates in USD per million tokens, including thinking tokens in output. The Gemini 4 write price uses the ordinary input rate for an implicit miss. Flash-Lite storage is separate.

- gemini-4-carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-23
- Prompt caching: write $4 / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-23
- Batch: input $2 / output $10 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-23

- gemini-4-neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-neon — checked 2026-12-23
- Prompt caching: write $3 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-neon — checked 2026-12-23
- Batch: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-neon — checked 2026-12-23

- gemini-helium: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-helium — checked 2026-12-23
- Prompt caching: write $1.5 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-helium — checked 2026-12-23
- Batch: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-helium — checked 2026-12-23

- gemini-3.5-flash-lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite — checked 2026-12-23
- Explicit cache read (excluded): $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite — checked 2026-12-23
- Batch: input $0.15 / output $1.25 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite — checked 2026-12-23

- [Implicit caching](https://aistudio.google.com/docs/caching) on Carbon, Neon and Helium requires at least 4,096 prefix tokens. Cache hits are opportunistic. A miss currently incurs the input rate, with no extra write or storage charge. Batch halves each rate, including reads ($0.10, $0.075 and $0.0375 respectively). Google announced a 1.25× write rate and a default minimum 5-minute retention starting **2027-01-12**. Recheck before using these rates after that change.
- [Flash-Lite pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) lists $0.03 per million cached input tokens ($0.015 batch) and $1 per million stored tokens per hour for explicit caching. Its implicit minimum was absent from the provider's minimum-length table. The calculator omits cache savings for this entry because neither the eligibility threshold nor an explicit storage duration can be established from the form.
- [Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon), [Neon](https://aistudio.google.com/docs/models/gemini-4-neon) and [Helium](https://aistudio.google.com/docs/models/gemini-helium) share 1,048,576 tokens between input and output. We use their 65,536 default output limit, excluding long decode. [Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) lists 1,048,576 input plus 65,536 output separately. A shared-window check is conservative for that model. Excludes free tiers, paid tools and promotional pricing.

## Mistral

Global Standard in USD per million text tokens. The API rates below cover three generally available first-party models. They exclude public previews, priority service and the 10% regional surcharge.

- mistral-large-4-0: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-23
- Prompt caching: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-23
- Batch: input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/resources/faq — checked 2026-12-23

- mistral-small-2603: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-23
- Batch: input $0.075 / output $0.30 per 1M tokens — https://docs.mistral.ai/resources/faq — checked 2026-12-23

- ministral-3b-2512: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-23
- Batch: input $0.05 / output $0.05 per 1M tokens — https://docs.mistral.ai/resources/faq — checked 2026-12-23

- The [batch guide](https://docs.mistral.ai/inference/batch-processing) and FAQ give a 50% discount across models. Each batch rate is half its standard counterpart. The calculator assumes eligible traffic can use asynchronous processing. That is no guarantee of completion in 24 hours.
- The [cache guide](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) bills uncached tokens at the standard rate. A fill is the full charge for a missed token. Compatible prefixes use whole 64-token blocks. No fixed lifetime or cache-plus-batch discount is assumed.
- The model-specific USD table showed no cached price for Small 4 or Ministral 3 (3B). The generic 10% cache example alone is insufficient to enable a discount for those models.
- The model cards for [`mistral-large-4-0`](https://docs.mistral.ai/models/mistral-large-4-0), [`mistral-small-2603`](https://docs.mistral.ai/models/mistral-small-4-0-26-03) and [`ministral-3b-2512`](https://docs.mistral.ai/models/ministral-3-3b-25-12) give context windows of 1M, 256K and 256K respectively. We use conservative decimal limits where the provider rounds its published windows. No independent output ceiling was verified for these models.

## DeepSeek

Direct API chat rates in USD per million tokens. A cache miss is also the fill price. Both active API identifiers are included. The [official table](https://api-docs.deepseek.com/quick_start/pricing/) identifies retired Flash names as aliases for the same underlying deployment. A third distinct direct-API tier could not be verified.

### deepseek-v4-pro · Peak

- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23
- Prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23

### deepseek-v4-pro · Off-peak

- deepseek-v4-pro: input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23
- Prompt caching: write $0.66 / read $0.022 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23

### deepseek-flash · Peak

- deepseek-flash: input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23
- Prompt caching: write $0.30 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23

### deepseek-flash · Off-peak

- deepseek-flash: input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23
- Prompt caching: write $0.15 / read $0.003 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-23

- Peak periods are 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday excluding Chinese public holidays. All other hours use off-peak pricing. These are two billing windows, independent of the share that can wait for batch processing. No separate batch rate was verified.
- [Automatic disk caching](https://api-docs.deepseek.com/guides/kv_cache/) reuses an exact stored prefix on a best-effort basis. Shared prefixes may need multiple requests before they are reusable. Eviction can occur after hours or days. The current guide gives no fixed minimum, so the engine excludes cache savings for both models. No guaranteed hit rate is implied.
- The pricing page identifies V4-Pro-0813 and V4.1-Flash-1214. Both have 1M context and 384K maximum output. The calculator conservatively interprets those rounded labels as 1,000,000 and 384,000 tokens respectively. Tool, search and file charges are outside this text-token estimate.

## Together AI

Hosted open-weight models on global serverless inference. The [chat table](https://docs.together.ai/docs/serverless/models) lists API IDs, rate units and context windows. All amounts here are USD per million tokens. US-only routing, spot pricing and dedicated infrastructure are excluded.

- moonshotai/Kimi-K3.1-Pro: input $2.00 / output $10.00 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Prompt caching: write $2.00 / read $0.20 per 1M tokens — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-23
- Batch: input $2.00 / output $10.00 per 1M tokens — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-23

- zai-org/GLM-5.3-Flash: input $0.15 / output $0.50 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Prompt caching: write $0.15 / read $0.03 per 1M tokens — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-23
- Batch: input $0.15 / output $0.50 per 1M tokens — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-23

- Qwen/Qwen3.5-9B: input $0.17 / output $0.25 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Batch: input $0.17 / output $0.25 per 1M tokens — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-23

- [Batch pricing](https://docs.together.ai/docs/inference/batch/overview) is explicitly standard for models outside the discount list. None of these three receives a batch discount. The 24-hour completion window is a target.
- [Filling the cache](https://docs.together.ai/docs/inference/chat/prompt-caching) adds no surcharge. The original input is still billable. Cache entries typically last about one hour, with earlier eviction possible. The provider says minimum prefix length and block size vary by model. With no verified minimum, the calculator excludes cache savings for Kimi and GLM. Qwen has no published cached-input price, so all its input tokens incur the ordinary rate.
- The listed total context windows are 1,048,576 for Kimi, 1,048,575 for GLM and 262,144 for Qwen. The provider table gives no separate maximum output per model.

## Google Gemini for intake only

- gemini-3.1-flash-lite: input $0.25 / output $1.50 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite — checked 2026-12-23
- Standard paid text pricing includes thinking tokens in output.
- [Model limits](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) are 1,048,576 input tokens and 65,536 output tokens, checked 2026-12-23. The route requests one candidate, at most 2,048 output tokens and no tools. The ceiling calculation deliberately uses the full published limits. No cache, batch or free-tier discount is credited.
