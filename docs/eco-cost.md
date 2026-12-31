# Eco cost estimates

Every tool and run can show an **estimate** of energy (Wh), water (mL), and CO2e (g) for its AI calls. These are not meter readings from Cloudflare or from the user's device.

## Method

1. Count input and output tokens for each AI call. If the model does not return token usage, Chainnes estimates tokens as `ceil(characters / 4)`.
2. Scale from a 400-token reference length. Mistral's 2025 lifecycle assessment reports a typical 400-token response.
3. Apply a model-size factor used only as an estimate: small 0.45, medium 1.0, large 2.2. These factors are Chainnes assumptions, not published measurements.

## Published anchors

| Source | What it reports | Figures used |
| --- | --- | --- |
| Elsworth et al., 2025, [arXiv:2508.15734](https://arxiv.org/abs/2508.15734) | Median Gemini Apps text prompt, May 2025, comprehensive method | 0.24 Wh, 0.26 mL water, 0.03 gCO2e |
| Mistral AI, 2025 LCA with ADEME and Carbone 4, cited in Elsworth et al. | Typical 400-token Le Chat / Mistral Large 2 response | 1.14 gCO2e, 45 mL water |
| Li, Yang, Islam, Ren, [arXiv:2304.03271](https://arxiv.org/abs/2304.03271) | GPT-3 medium request, U.S. average; authors assume 0.004 kWh per request | 4 Wh, 16.9 mL water |

Google did not publish the token count of its median prompt. Chainnes therefore scales Google's per-prompt figures by tokens / 400 and labels the result **estimate**.

Local summaries that do not call a model count as 0 AI calls.

The AI Footprint Meter template lets a person log model, tokens, and calls, then estimates the same three numbers for their own AI use.
