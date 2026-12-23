# Pricing Sources

This document records the official pricing references used by
the LLM Cost Optimizer calculation engine.

All prices are expressed in USD per one million tokens unless
otherwise specified.

## Pricing methodology

- Use publicly available official provider pricing.
- Record exact API model identifiers.
- Maintain separate input and output token prices.
- Record caching and batch pricing where applicable.
- Never interpret unavailable pricing as zero.
- Exclude negotiated enterprise discounts and promotional credits.
- Record the verification date for each pricing entry.

## Anthropic

### Claude Sonnet 5.6

- Model ID: `claude-sonnet-5-6`
- Pricing scope: Direct Claude API, standard global pricing
- Currency: USD
- Pricing unit: 1 million tokens

| Pricing category | Price (USD) |
|---|---:|
| Standard input | $2.00 |
| Standard output | $10.00 |
| Cache write (5 minutes) | $2.50 |
| Cache write (1 hour) | $4.00 |
| Cache read | $0.10 |
| Batch input | $1.00 |
| Batch output | $5.00 |

#### Pricing conditions

- Minimum cacheable prefix length is 512 tokens.
- Cache writes and cache reads have separate billing rates.
- Batch processing provides a 50% discount on standard
  input and output token prices.
- Batch and prompt caching discounts can be combined.
- Batch processing may take up to 24 hours and can expire
  before completion.
- Regional pricing modifiers are excluded from this entry.

#### Official sources

- [Model identifiers](https://platform.claude.com/docs/en/models/overview) — checked 2026-12-23
- [Model pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-23
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — checked 2026-12-23
- [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) — checked 2026-12-23