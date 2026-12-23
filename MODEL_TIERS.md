# Model suitability by task

Reviewed on 2026-12-23. Each row links to the evidence behind its six placements. All placements are project judgments. Tier 1 (budget) targets simple, verifiable tasks, tier 2 (balanced) targets routine production work, and tier 3 (frontier) targets more demanding tasks. They are ordinal quality filters, independent of price. A model must reach the chosen minimum for the specific task and accommodate the workload size. Three options are shown where available.

Provider examples, evaluations and leaderboards cannot establish equivalence on a customer's prompts. Test with representative inputs before switching, especially where agent tools, retrieval quality, latency, data handling or formatting matter. No private workloads were benchmarked.

## OpenAI

| Model ID | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic | Evidence for this row and judgment |
|---|---:|---:|---:|---:|---:|---:|---|
| `gpt-6.3-astra` | 3 | 3 | 3 | 3 | 3 | 3 | [GPT-6.3 Astra](https://developers.openai.com/api/docs/guides/model-selection) — OpenAI recommends Astra for difficult projects, coding and research. We extend that top rating to complex dialogue, nuanced extraction, summarisation and grounded synthesis as a conservative option for demanding work. |
| `gpt-6.2-sol` | 2 | 2 | 2 | 2 | 2 | 2 | [GPT-6.2 Sol](https://developers.openai.com/api/docs/guides/model-selection) — OpenAI suggests Sol for everyday code, documents and multi-step workflows. We use its generalist position for dialogue, extraction, summaries and retrieval-based answers too. |
| `gpt-6.1-terra` | 2 | 2 | 2 | 1 | 1 | 2 | [GPT-6.1 Terra](https://developers.openai.com/api/docs/guides/model-selection) — The guide highlights summaries, desktop interaction and narrow fixes. We expect solid routine writing, extraction and UI agents. We reserve complex code and evidence synthesis for stronger candidates. |
| `gpt-6-luna` | 1 | 2 | 2 | 1 | 1 | 1 | [GPT-6 Luna](https://developers.openai.com/api/docs/guides/model-selection) — OpenAI specifically recommends extraction, request triage and [structured summaries](https://openai.com/index/practical-guide-building-gpt-6/). We rate those tasks higher than open conversation, code, grounded synthesis and autonomous loops. |

## Anthropic

| Model ID | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic | Evidence for this row and judgment |
|---|---:|---:|---:|---:|---:|---:|---|
| `claude-fable-5-2` | 3 | 3 | 3 | 3 | 3 | 3 | [Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) — Anthropic places Fable highest among publicly available models for demanding reasoning and long research projects. Its top placement extends to difficult writing, classification and coding by judgment. |
| `claude-opus-5-6` | 3 | 2 | 3 | 3 | 3 | 3 | [Claude Opus 5.6](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) — Autonomous refactoring, systems engineering and knowledge work justify high code and agent ratings. We extend them to nuanced dialogue, document summaries and grounded answers. Evidence for a specific extraction advantage is weaker. |
| `claude-sonnet-5-6` | 2 | 2 | 2 | 2 | 2 | 2 | [Claude Sonnet 5.6](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) — Anthropic suggests scoped code, content creation, data analysis and tool use. We infer broad middle-tier performance on text tasks from those examples, without assuming frontier reliability. |
| `claude-haiku-5-5` | 1 | 2 | 1 | 1 | 1 | 1 | [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) — The [model overview](https://platform.claude.com/docs/en/models/overview) names classification, extraction and routing. We rate these above the economical baseline used for chat, summaries, code, RAG and unsupervised agents. |

## Google

| Model ID | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic | Evidence for this row and judgment |
|---|---:|---:|---:|---:|---:|---:|---|
| `gemini-4-carbon` | 3 | 3 | 3 | 3 | 3 | 3 | [Gemini Carbon](https://aistudio.google.com/docs/choosing-a-model) — Google positions Carbon for deep verification, multi-hour development and research. We extrapolate top capability to complex dialogue, extraction and synthesis from its reasoning scope. |
| `gemini-4-neon` | 2 | 2 | 2 | 3 | 3 | 2 | [Gemini Neon](https://aistudio.google.com/docs/choosing-a-model) — Google points to repository debugging, analytical tasks and dense knowledge work. That supports high code and RAG placement, with more cautious ratings for ordinary text and long autonomous workflows. |
| `gemini-helium` | 2 | 2 | 2 | 2 | 2 | 2 | [Gemini Helium](https://aistudio.google.com/docs/choosing-a-model) — Google identifies document pipelines, interactive work and parallel workers. We use a general middle tier, including for code, because worker-task suitability alone does not demonstrate autonomous reliability. |
| `gemini-3.5-flash-lite` | 1 | 2 | 2 | 1 | 1 | 1 | [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/choosing-a-model) — Google recommends structured JSON extraction and summaries at scale. We raise those two tasks above the budget tier and assume only bounded proficiency for the others. |

## Mistral

| API model and evidence | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic |
| --- | --- | --- | --- | --- | --- | --- |
| [`mistral-large-4-0`](https://docs.mistral.ai/models/mistral-large-4-0) · [evaluations](https://mistral.ai/news/mistral-large-4/) | Balanced | Balanced | Balanced | Frontier | Balanced | Frontier |
| [`mistral-small-2603`](https://docs.mistral.ai/models/mistral-small-4-0-26-03) · [evaluations](https://huggingface.co/mistralai/Mistral-Small-4-119B-2603) | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced |
| [`ministral-3b-2512`](https://docs.mistral.ai/models/ministral-3-3b-25-12) · [evaluations](https://huggingface.co/mistralai/Ministral-3-3B-Instruct-2512) | Budget | Budget | Budget | Budget | Budget | Budget |

- **Large 4.** Mistral's DeepSWE and AutomationBench results motivate frontier placement for coding and agents. Multilingual instruction following, structured output and document Q&A support the other four tasks. We keep those at balanced because those evaluations do not establish frontier accuracy on a particular extraction schema, summary or retrieval corpus.
- **Small 4.** Mistral reports long-context reasoning and LiveCodeBench results with reasoning enabled. The [release notes](https://mistral.ai/news/mistral-small-4/) describe chat and agentic use. Structured output and document Q&A provide additional evidence for extraction and grounded answers. Summarisation is an inference from the context evaluation. We assign balanced across the six tasks and expect performance to depend on reasoning mode.
- **Ministral 3 (3B).** The card lists chat, document Q&A, structured outputs and function calls. Mistral's family comparisons show weaker WildBench results for this instruct size and lower LiveCodeBench scores for its reasoning sibling than the larger variants. Budget is a conservative choice for short, verifiable tasks. Schema compliance or function calling alone cannot establish robust extraction or multi-step reliability.

## DeepSeek

| API model and evidence | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic |
| --- | --- | --- | --- | --- | --- | --- |
| [`deepseek-v4-pro`](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro-0813) · [API features](https://api-docs.deepseek.com/quick_start/pricing/) | Balanced | Balanced | Balanced | Frontier | Balanced | Frontier |
| [`deepseek-flash`](https://api-docs.deepseek.com/news/news261214/) · [API features](https://api-docs.deepseek.com/quick_start/pricing/) | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced |

- **V4 Pro 0813.** The developer's Terminal Bench 2.1 and Toolathlon-Verified results place it alongside strong proprietary models in coding and tool use. The provider used a specific harness and high reasoning settings. The chat API, JSON support, reasoning and long input window justify evaluating other tasks at balanced. Summary fidelity and citation correctness need a separate workload check.
- **V4.1 Flash 1214.** The December release improves long-running tasks, parallel tool calls and coding while reporting a remaining gap to leading proprietary models. This supports balanced for agents and coding. We infer the same tier for regular chat, extraction, summarisation and Q&A from its structured output and long-context capabilities. The two current endpoints do not establish three distinct quality levels.

## Together AI

| Hosted model and evidence | Chat | Classification / extraction | Summarisation | Code | RAG / Q&A | Agentic |
| --- | --- | --- | --- | --- | --- | --- |
| [`moonshotai/Kimi-K3.1-Pro`](https://www.together.ai/blog/kimi-k3-1-pro-api) · [host positioning](https://www.together.ai/serverless-inference) | Balanced | Balanced | Balanced | Frontier | Balanced | Frontier |
| [`zai-org/GLM-5.3-Flash`](https://huggingface.co/zai-org/GLM-5.3-Flash) · [host positioning](https://www.together.ai/serverless-inference) | Balanced | Balanced | Balanced | Balanced | Balanced | Balanced |
| [`Qwen/Qwen3.5-9B`](https://huggingface.co/Qwen/Qwen3.5-9B) · [host features](https://docs.together.ai/docs/serverless/models) | Budget | Balanced | Budget | Budget | Budget | Budget |

- **Kimi K3.1 Pro.** Together places Kimi in its frontier group for agents and coding, citing Moonshot's internal long-horizon Kimi Code Bench. We restrict frontier to those two tasks. The [host catalogue](https://docs.together.ai/docs/serverless/models) confirms chat, structured outputs and long input support for both Kimi and GLM. These are indirect signals for classification, summaries and RAG.
- **GLM-5.3 Flash.** The model developer reports coding and agent results, and Together highlights real-time chat and coding. We choose balanced across tasks. Extraction, summary and RAG quality depend on the application schema, source material and retrieval quality.
- **Qwen3.5 9B.** The model card's instruction-following results and the host's structured outputs support balanced on constrained extraction. We retain budget for open-ended chat, long summaries, Q&A, code and agents given mixed results on LongBench v2, LiveCodeBench and DeepPlanning. The hosted quantisation and prompt format can affect all placements.
