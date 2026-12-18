# Use Oathbreaker AI with LiteLLM

[Oathbreaker AI](https://oathbreaker.ai) is a prepaid model API that uses the OpenAI Chat Completions format. LiteLLM connects to it through its OpenAI-compatible client: put `openai/` in front of an Oathbreaker model name, set `api_base` to the Oathbreaker endpoint and pass an Oathbreaker API key. This works in the Python SDK and in the LiteLLM gateway (the proxy), and needs no Oathbreaker-specific package.

```python
import os
import litellm

response = litellm.completion(
    model="openai/oathbreaker-glm-5.3",
    api_base="https://oathbreaker.ai/v1",
    api_key=os.environ["OATHBREAKER_API_KEY"],
    messages=[{"role": "user", "content": "Reply with exactly: Oathbreaker connected."}],
    max_tokens=2048,
    reasoning_effort="low",
    timeout=650,
    num_retries=0,
)
print(response.choices[0].message.content)
```

## Settings

| Setting | Value |
|---|---|
| `model` | `openai/oathbreaker-glm-5.3`, or `openai/` plus any model in the [main README](../README.md#models) |
| `api_base` | `https://oathbreaker.ai/v1` |
| `api_key` | Your Oathbreaker key, kept in `OATHBREAKER_API_KEY` |
| `num_retries` | `0` |
| `timeout` | `650` |

## Run the example

[`hello.py`](hello.py) is the snippet above with error handling. Each run makes **one billable request**. Set `OATHBREAKER_API_KEY` first, as described in the [main README](../README.md#before-you-start).

```sh
python3 -m venv .venv
.venv/bin/pip install -r litellm/requirements.txt
.venv/bin/python litellm/hello.py
```

## What the example sends

One `POST https://oathbreaker.ai/v1/chat/completions` with `model`, `messages`, `max_tokens` and `reasoning_effort`. LiteLLM removes the `openai/` prefix, so the API sees `oathbreaker-glm-5.3`. Every field is one the [API reference](https://oathbreaker.ai/docs#requests) lists. The API rejects a request that carries any other field: `400 invalid_request`, "The request contains an unsupported field."

## LiteLLM gateway

[`make_config.py`](make_config.py) writes a gateway config with every Oathbreaker model. It reads the limits and prices from `GET https://oathbreaker.ai/v1/models`, which needs no key, so the file is current on the day you make it. Run it again after a price or limit change.

```sh
python3 litellm/make_config.py > config.yaml
litellm --config config.yaml
```

Each model gets an entry like this one, and the file ends with the two gateway settings:

```yaml
model_list:
  - model_name: oathbreaker-glm-5.3
    litellm_params:
      model: openai/oathbreaker-glm-5.3
      api_base: https://oathbreaker.ai/v1
      api_key: os.environ/OATHBREAKER_API_KEY
      input_cost_per_token: ...        # the three prices, from the model list
      output_cost_per_token: ...
      cache_read_input_token_cost: ...
      additional_drop_params: ["store", "prompt_cache_key", "service_tier"]
    model_info:
      mode: chat
      max_input_tokens: 1048576
      max_output_tokens: 32768
litellm_settings:
  num_retries: 0
  request_timeout: 650
```

Clients then call the gateway with the plain model name, such as `oathbreaker-glm-5.3`, and the gateway's own key. The gateway sends `OATHBREAKER_API_KEY` upstream.

## Things to know

- **OpenAI settings in the environment reach Oathbreaker.** The `openai/` route reads OpenAI's own environment variables. With no `api_key` passed, it sends `OPENAI_API_KEY` to Oathbreaker; the example and the generated config always pass the Oathbreaker key. Whatever you pass, it sends `OPENAI_ORG_ID` or `OPENAI_ORGANIZATION` and `OPENAI_PROJECT_ID` as headers, and the headers in `OPENAI_CUSTOM_HEADERS`. The gateway does the same with its own environment. Unset them where LiteLLM calls Oathbreaker. Measured with LiteLLM 1.114.0 against a local server.
- **`api_base` is required.** Without it the `openai/` prefix sends the request, and the key you passed, to OpenAI's own endpoint.
- **Turn off automatic retries.** With the defaults, one failing call reached a local stand-in server three times, from the SDK and from the gateway alike. `num_retries=0` sends it once. A timeout does not prove that nothing was processed: [check usage before you repeat a request](https://oathbreaker.ai/docs#errors).
- **Allow long generations.** A generation can run for up to ten minutes; the example and the generated config wait 650 seconds.
- **The output budget includes reasoning.** `max_tokens` covers the model's reasoning and its answer together, so set it yourself. If reasoning uses it up, the finish reason is `length` and the content can be empty; the example treats that as a failure.
- **Reasoning effort.** LiteLLM passes `reasoning_effort` through unchanged; the API accepts `"low"`, `"high"` and `"max"`.
- **Cost tracking needs the prices.** LiteLLM has no price list for these model names, so it reports no cost unless you give it one. The generated config sets all three prices per model, and the gateway then counts cached input at the cached rate. In the SDK, pass `input_cost_per_token` and `output_cost_per_token` to `completion()`, or call `litellm.register_model()` once with those and `cache_read_input_token_cost`. The `pricing` object in the model list holds the per-token values.
- **Extra fields from clients.** The gateway passes on fields the API does not accept, such as `store`, `prompt_cache_key` and `service_tier`, which some OpenAI clients add on their own. The generated config drops those three with `additional_drop_params`. Any other unlisted field still gets `400 invalid_request`; add it to that list only if dropping it is safe for your use. The gateway keeps `metadata` and `user` to itself. On a streamed request it adds `stream_options`, which the API accepts.
- **Chat Completions only.** This guide covers `/v1/chat/completions`. In LiteLLM 1.114.0 the gateway turns a `/v1/messages` call for an `openai/` model into a Responses request upstream, which this guide does not cover. Point Claude Code and Codex at Oathbreaker directly with the [ready-made configs](../configs/).
- **No embeddings.** Oathbreaker serves chat models only.
