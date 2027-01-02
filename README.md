# Oathbreaker AI API examples

Small examples for [Oathbreaker AI](https://oathbreaker.ai), a prepaid model API operated by **Formacha LLC** that uses the OpenAI Chat Completions format. The examples use `oathbreaker-glm-5.3`, the hosted GLM-5.3 Abliterated model; every model in [the table below](#models) works with the same account and key. Oathbreaker operates the API gateway and billing, not the underlying model development.

Moving an app you already have? The [uncensored LLM API](https://oathbreaker.ai/uncensored-llm-api) page shows the three lines that change and what whole jobs cost.

| | |
|---|---|
| API format | OpenAI Chat Completions: `POST https://oathbreaker.ai/v1/chat/completions` |
| Base URL | `https://oathbreaker.ai/v1`. The host is `oathbreaker.ai`, with no `api.` subdomain. `ai.oathbreaker/oathbreaker` is the MCP Registry name of the [MCP server](https://github.com/Oathbreaker-AI/oathbreaker-mcp), not a hostname. |
| Authentication | `Authorization: Bearer <key>`, with the key kept in `OATHBREAKER_API_KEY` |
| Models | `oathbreaker-glm-5.4`, `oathbreaker-glm-5.3`, `oathbreaker-glm-5.3-flash`, `oathbreaker-deepseek-v4.1-flash-1214`, `oathbreaker-deepseek-v4.1-flash-fast`, `oathbreaker-kimi-k3.1-pro`, `oathbreaker-qwen4-35b-a3b`, `oathbreaker-hy4.1-flash`, `oathbreaker-muse-glimmer-1.5` |
| Other formats | `POST /v1/responses` (stateless, for Codex) and `POST /v1/messages` (Anthropic format, for Claude Code). These examples use Chat Completions. |
| Image input | PNG, JPEG, WebP or GIF as base64 data URLs, on every model except `oathbreaker-glm-5.3` and `oathbreaker-hy4.1-flash` ([how to send one](https://oathbreaker.ai/docs#images)) |
| Not offered | Legacy Completions, embeddings and audio input |

The JavaScript and Python examples below need no packages, and the curl request needs only curl. The C++ example uses libcurl and nlohmann/json. The SDK and framework guides each install the one package they are about.

## Models

| Model | Context window to configure | Max output |
|---|---|---|
| [`oathbreaker-glm-5.4`](https://oathbreaker.ai/models/glm-5-4-abliterated) ([guide and setup files](https://github.com/Oathbreaker-AI/glm-5.4-abliterated)) | 1,048,576 tokens | 32,768 |
| [`oathbreaker-glm-5.3`](https://oathbreaker.ai/models/glm-5-3-abliterated) | 1,048,576 tokens | 32,768 |
| [`oathbreaker-glm-5.3-flash`](https://oathbreaker.ai/models/glm-5-3-flash-abliterated) | 1,048,576 tokens | 32,768 |
| [`oathbreaker-deepseek-v4.1-flash-1214`](https://oathbreaker.ai/models/deepseek-v4-1-flash-1214-abliterated) | 1,048,576 tokens | 32,768 |
| `oathbreaker-deepseek-v4.1-flash-fast` | 1,048,576 tokens | 32,768 |
| [`oathbreaker-kimi-k3.1-pro`](https://oathbreaker.ai/models/kimi-k3-1-pro-abliterated) | 524,288 tokens | 24,576 |
| [`oathbreaker-qwen4-35b-a3b`](https://oathbreaker.ai/models/qwen4-35b-a3b-abliterated) | 524,288 tokens | 24,576 |
| [`oathbreaker-hy4.1-flash`](https://oathbreaker.ai/models/hy4-1-flash-abliterated) | 356,882 tokens | 32,768 |
| [`oathbreaker-muse-glimmer-1.5`](https://oathbreaker.ai/models/muse-glimmer-1-5-abliterated) | 131,072 tokens | 20,480 |

Input and requested output share each window, and the output budget includes reasoning. The Kimi and Qwen4-35B-A3B models admit a request by an estimate of its input tokens plus safety headroom and requested output, within a budget of 1,048,576 tokens. The estimate can run ahead of a framework's own count, so for those two the table gives half the budget. Hy4.1 Flash is admitted the same way within a budget of 713,765 tokens, so its row gives 356,882, and Muse Glimmer 1.5 within 262,144 tokens, so its row gives 131,072. Every value is the `context_length` that `GET https://oathbreaker.ai/v1/models` reports without a key. DeepSeek V4.1 Flash Fast serves the 1017 checkpoint on a faster route. The older name `oathbreaker-deepseek-v4.1-flash` keeps working and answers with DeepSeek V4.1 Flash 1214. Prices are on the [pricing page](https://oathbreaker.ai/pricing), and the [model limits](https://oathbreaker.ai/docs#model) list the current values.

## Before you start

1. [Create an account](https://oathbreaker.ai/sign-up), add prepaid credit, and create an API key in your dashboard.
2. Set `OATHBREAKER_API_KEY` in your server or terminal environment. Do not commit the key, put it in a client-side application, or share it in an issue.
3. Review [current pricing](https://oathbreaker.ai/pricing), [API limits](https://oathbreaker.ai/docs#model), [privacy](https://oathbreaker.ai/privacy), and [terms](https://oathbreaker.ai/terms).

Setup questions go in [Discussions](https://github.com/Oathbreaker-AI/api-examples/discussions/categories/q-a), where earlier answers cover context windows, the base URL, Hermes, Crush and goose. Never paste your key or a full private config there. Account and billing questions go to support@oathbreaker.ai.

Each example makes **one billable request** when run with your real key. All of them use low reasoning effort and a 2,048-token output budget; reasoning shares that budget. There are no automatic retries, with one exception that the [CrewAI guide](crewai/) describes. A timeout or incomplete answer is a reason to inspect usage before trying again, not proof that nothing was processed.

## JavaScript

Requires Node.js 22 or newer; no package installation.

```sh
node javascript/hello.mjs
```

## Python

Requires Python 3.10 or newer; uses only the standard library.

```sh
python3 python/hello.py
```

## curl

For any language without an OpenAI SDK (C, C++, Go, Rust, shell), send the same request yourself: a `POST` to the full URL with two headers and a JSON body.

```sh
curl https://oathbreaker.ai/v1/chat/completions \
  -H "Authorization: Bearer $OATHBREAKER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "oathbreaker-glm-5.3", "messages": [{"role": "user", "content": "Reply with exactly: Oathbreaker connected."}], "max_tokens": 2048, "reasoning_effort": "low", "stream": false}'
```

## C++

C++17 with libcurl and nlohmann/json. Build and install steps for Linux, macOS and Windows are in [cpp/](cpp/).

```sh
g++ -std=c++17 -O2 cpp/hello.cpp -o hello -lcurl
./hello
```

These examples print the final answer and returned token usage. The JavaScript, Python and C++ examples reject redirects and incomplete answers. They deliberately use the official HTTPS base URL and never log the API key. Keep any custom base URL trusted: the function sends its authorization header there.

## SDKs and frameworks

Anything that can call an OpenAI-style Chat Completions endpoint can be pointed at Oathbreaker with three values: the base URL, your key and a model name. For LangChain, LlamaIndex and n8n there are also Oathbreaker packages. They leave out the fields those frameworks add that the API refuses, and send a failed request once.

| You use | Point it at Oathbreaker with | Guide and example |
|---|---|---|
| OpenAI SDK for Python or JavaScript | `OpenAI(base_url="https://oathbreaker.ai/v1", api_key=...)` | [openai-sdk/](openai-sdk/) |
| LangChain for Python or JavaScript | `ChatOathbreaker(model=...)` from the `langchain-oathbreaker` package, or `ChatOpenAI(base_url="https://oathbreaker.ai/v1", api_key=..., model=...)` | [langchain/](langchain/) |
| LlamaIndex | `Oathbreaker(model=...)` from the `llama-index-llms-oathbreaker` package, or `OpenAILike(api_base="https://oathbreaker.ai/v1", api_key=..., model=..., is_chat_model=True)` | [llamaindex/](llamaindex/) |
| CrewAI | `LLM(model="openai/oathbreaker-glm-5.3", base_url="https://oathbreaker.ai/v1", api_key=...)` | [crewai/](crewai/) |
| LiteLLM (SDK or gateway) | `completion(model="openai/oathbreaker-glm-5.3", api_base="https://oathbreaker.ai/v1", api_key=...)` | [litellm/](litellm/) |
| n8n | The **Oathbreaker Chat Model** node from the `n8n-nodes-oathbreaker` community node | [n8n-nodes-oathbreaker](https://github.com/Oathbreaker-AI/n8n-nodes-oathbreaker) |

Each guide gives the settings, a runnable example, the request that example sends, and what to watch for with that framework. The n8n node's own README covers its setup. The examples send only the request fields the [API reference](https://oathbreaker.ai/docs#requests) lists, because the API rejects any other field, and they switch off the automatic retries these libraries apply by default.

## Coding agents

Ready-made configs are in [configs/](configs/). Each folder has the file to copy, a one-line check, the limits to know, and a link to the maintained setup guide.

| Agent | Config | Endpoint | Setup guide |
|---|---|---|---|
| Claude Code | [configs/claude-code/](configs/claude-code/) | `/v1/messages` | [oathbreaker.ai/agents/claude-code](https://oathbreaker.ai/agents/claude-code) · [uncensored-claude-code](https://github.com/Oathbreaker-AI/uncensored-claude-code) |
| Codex | [configs/codex/](configs/codex/) | `/v1/responses` | [oathbreaker.ai/agents/codex](https://oathbreaker.ai/agents/codex) |
| OpenCode | [configs/opencode/](configs/opencode/) | `/v1/chat/completions` | [oathbreaker.ai/agents/opencode](https://oathbreaker.ai/agents/opencode) |
| Hermes | [configs/hermes/](configs/hermes/) | `/v1/chat/completions` | [oathbreaker.ai/agents](https://oathbreaker.ai/agents#hermes) |
| Crush | [configs/crush/](configs/crush/) | `/v1/chat/completions` | [configs/crush/README.md](configs/crush/README.md) |
| goose | [configs/goose/](configs/goose/) | `/v1/chat/completions` | [configs/goose/README.md](configs/goose/README.md) |

[opencode-red-vs-blue/](opencode-red-vs-blue/) is a project to try them on: two OpenCode agents, one robbing a toy bank and one stopping it, with limits on what each may touch.

OpenWork and Pi are covered on the [agent setup page](https://oathbreaker.ai/agents#other-agents), and [HERMES.md](HERMES.md) is a short Hermes walkthrough. No Oathbreaker-specific app or GPU account is required.

## Streaming and tools

The examples above are non-streaming text requests. See the [API reference](https://oathbreaker.ai/docs) for streaming, function calling, preserving reasoning in tool conversations, and billing behavior. Tool calls must be validated and executed by your own application. Do not automatically replay an interrupted tool action.

## Validation

```sh
node --test tests/*.test.mjs
```

The tests run both languages against a local fixture server and require Python 3. They check request authentication and shape, returned usage, incomplete answers, redirects, and HTTP errors without sending paid inference requests. Passing these tests does not measure live model quality or latency. The same command also checks the agent configs in [configs/](configs/): base URLs, endpoints, models and limits, and that no file holds a key.

Each SDK and framework example has a test of its own, which needs that example's package installed:

```sh
python3 -m venv .venv
.venv/bin/pip install -r langchain/requirements.txt
PYTHON=.venv/bin/python node --test tests/frameworks/langchain.test.mjs
```

It runs the example against the same kind of local server. It fails if the request carries a field the API reference does not document, or if a failed request is sent more than once. The OpenAI SDK test also needs `npm ci --prefix openai-sdk`.

The C++ test builds the example first, so it needs a compiler, libcurl and nlohmann/json (see [cpp/](cpp/)):

```sh
node --test tests/cpp/*.test.mjs
```

## Support and contributions

For account, billing, or private security reports, use [support@oathbreaker.ai](mailto:support@oathbreaker.ai). Public issues are suitable for example-code bugs; remove keys, account data, and private prompts before sharing. This repository contains integration examples, not the private Oathbreaker application.

Code is MIT-licensed. Oathbreaker trademarks and the hosted service are not licensed by this repository.
