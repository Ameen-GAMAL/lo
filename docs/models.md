# LŌ inference shortlist

**Private default selected by the owner · Solar Mini 4.5**  
Set the server model to `upstage/solar-mini-4-5`, or start with `npm run private` to use it automatically. The [OpenRouter key](https://openrouter.ai/settings/keys) stays on the local server. Never paste a key in chat, a fictional note or an uploaded statement. The offline version costs nothing to run.

[Open the editable cost comparison](model-costs.html) to try different volumes and token counts. All rates below are a snapshot from 14 December 2026 in USD. The app has no hard-coded model prices.

| OpenRouter model and endpoint data | Input / 1M | Output / 1M | Estimated per 1,000 decisions |
| --- | ---: | ---: | ---: |
| [Meta Muse Ember 1.1 Free](https://openrouter.ai/api/v1/models/meta/muse-ember-1.1:free/endpoints) | $0 | $0 | $0 |
| [NVIDIA Nemotron 3.5 Super VL Free](https://openrouter.ai/api/v1/models/nvidia/nemotron-3.5-super-vl:free/endpoints) | $0 | $0 | $0 |
| [Liquid LFM3 1.7B Free](https://openrouter.ai/api/v1/models/liquid/lfm-3-1.7b:free/endpoints) | $0 | $0 | $0 |
| [Solar Mini 4.5](https://openrouter.ai/api/v1/models/upstage/solar-mini-4-5/endpoints) | $0.010 | $0.040 | **$0.018** |
| [Ling 3.0 Flash](https://openrouter.ai/api/v1/models/inclusionai/ling-3.0-flash/endpoints) | $0.021 | $0.063 | $0.0336 |
| [GPT-OSS 20B](https://openrouter.ai/api/v1/models/openai/gpt-oss-20b/endpoints) | $0.017 | $0.085 | $0.034 |
| [Mistral NeMo](https://openrouter.ai/api/v1/models/mistralai/mistral-nemo/endpoints) | $0.029 | $0.030 | $0.035 |
| [Gemini 2.5 Flash-Lite](https://openrouter.ai/api/v1/models/google/gemini-2.5-flash-lite/endpoints) | $0.10 | $0.40 | $0.18 |
| [GPT-4.1 mini](https://openrouter.ai/api/v1/models/openai/gpt-4.1-mini/endpoints) | $0.40 | $1.60 | $0.72 |

## How to read the estimate

One decision uses up to two calls. For illustration, 1,000 input tokens and 200 billed output tokens are the **combined total across both calls**. At the quoted Solar rate that is 1,000 × $0.010 ÷ 1,000,000 + 200 × $0.040 ÷ 1,000,000 = $0.000018 per decision. A thousand such decisions cost about 1.8 US cents. This excludes separate onboarding, retries, payment fees, taxes and other services. Tokenization and billed reasoning can vary by language and model. The 700-token output limit applies separately to each request.

The [OpenRouter model catalog](https://openrouter.ai/api/v1/models) was filtered for text chat and strict structured output candidates, then checked against specific provider endpoint records. These rates use the lowest compatible standard endpoint found per listed model at the stated workload. This shortlist excludes batch and flex routes. The server asks OpenRouter to [prefer low prices](https://openrouter.ai/docs/guides/routing/provider-selection) among compatible routes. Routing, availability, account privacy rules and promotions can change the final bill. The Solar and Ling rates were marked discounted. Recheck before a larger run.

The [free variants](https://openrouter.ai/docs/api/reference/limits) currently allow up to 20 requests per minute subject to availability and account limits. The stated daily caps are 50 requests below 10 credits purchased and 1,000 requests at or above 10. LŌ also limits attempts locally. Review the provider's terms, especially data retention on free services. Use only the supplied fictional examples.

## Private trial

1. Give a dedicated key a low hard spending limit, for example USD 1. OpenRouter billing is separate from ChatGPT.
2. In a local terminal run `npm run private:trials`. The hidden prompt accepts the key without writing it into project files. This explicitly starts up to 11 billable requests. To test only the main two-call decision use `npm run private:check`.
3. Check the exact Kuwaiti quote, the Saturday count, the KD 20 contribution and the model-selected minimum test. The longer run checks eight additional clear variants, four local pauses and one sanitized question. Keep the demo offline if the interpretations or timing are unreliable.

The list establishes endpoint eligibility and indicative price. It does not establish Kuwaiti Arabic quality, factual accuracy or live latency. The private adapter validates each result and runs all money calculations locally. Any provider failure leaves the last confirmed scenario available.
