# Codex

Add Oathbreaker to Codex as a model provider over the Responses API, `https://oathbreaker.ai/v1/responses`. Usage is charged to your prepaid Oathbreaker credit.

**Full guide:** [oathbreaker.ai/agents/codex](https://oathbreaker.ai/agents/codex)

| File | Use it for |
|---|---|
| [`config.toml`](config.toml) | Copy to `~/.codex/config.toml`, or merge into the one you have |
| [`oathbreaker-models.json`](oathbreaker-models.json) | Copy to `~/.codex/`: each model's real context window, image input and reasoning levels ([why](#use-the-full-context-window)) |
| [`build-models.mjs`](build-models.mjs) | Rebuilds the model file from Oathbreaker's live model list |

## Before you start

- An Oathbreaker API key: [create an account](https://oathbreaker.ai/sign-up), add at least $5 of credit, then create a key under **API keys** in [your console](https://oathbreaker.ai/dashboard). The key starts with `ob_sk_` and is shown once.
- Codex installed from [the official install guide](https://developers.openai.com/codex). Check it with `codex --version`.
- `OATHBREAKER_API_KEY` set in your terminal. Paste the key at the hidden prompt; it stays in this session and is not written to your shell history.

```sh
printf 'Oathbreaker API key: '; read -rs OATHBREAKER_API_KEY; export OATHBREAKER_API_KEY; printf '\n'
```

PowerShell 7.2 or later:

```powershell
$env:OATHBREAKER_API_KEY = Read-Host -MaskInput "Oathbreaker API key"
```

## Set up

If you have no `~/.codex/config.toml` yet, copy the file from the root of this repository (`-n` leaves an existing file untouched):

```sh
mkdir -p ~/.codex && cp -n configs/codex/config.toml ~/.codex/config.toml
```

If the file already has settings, merge these in instead. The four lines before `[model_providers.oathbreaker]` are top-level keys: put them above the first `[section]` in the file, and replace any existing `model` or `model_provider` line.

The config adds Oathbreaker as a model provider and makes it the default. Codex appends `/responses` to the base URL.

Then run `codex` from your project folder. To pick a model for one run, use `--model` (or `-m`):

```sh
codex --model oathbreaker-kimi-k3.1-pro
```

When Kimi or Qwen4 is your default, set `model_context_window = 524288` and `model_auto_compact_token_limit = 367001` instead, so Codex plans with that model's window. The GLM and DeepSeek models use the file's `1048576` and `734003`. For Hy4.1 Flash the same rule gives `model_context_window = 356882` and `model_auto_compact_token_limit = 249817`, and for Muse Glimmer 1.5 `model_context_window = 131072` and `model_auto_compact_token_limit = 91750`.

## Use the full context window

Codex plans any model it doesn't know at 272,000 tokens at most. `model_context_window` can lower that number but not raise it, so on `config.toml` alone Codex 0.180.0 compacts at 244,800 tokens and prints `Model metadata for ... not found`. The model file gives Codex the real window:

```sh
cp configs/codex/oathbreaker-models.json ~/.codex/
```

Then load it with one more top-level line in `~/.codex/config.toml`, above the first `[section]`:

```toml
model_catalog_json = "~/.codex/oathbreaker-models.json"
```

`model_auto_compact_token_limit` now decides how long a session runs. Measured with Codex 0.180.0:

| `model_auto_compact_token_limit` | GLM and DeepSeek compact at | Kimi and Qwen4 compact at |
|---|---|---|
| `734003` (in `config.toml`) | 734,003 | 471,859 |
| `367001` (recommended on Kimi and Qwen4) | 367,001 | 367,001 |
| Line removed | 244,800 | 244,800 |

A longer session keeps more of your code in view, and each turn costs more, because Codex resends the conversation every time. At 734,003 tokens the cached input of one turn is about $0.22 on GLM and $0.04 on DeepSeek V4.1 Flash 1214. Remove the line for shorter, cheaper sessions.

The file also adds the nine models to `/model`, with their reasoning levels (`low`, `high`, `max`; it starts at `high`). While it is loaded it replaces Codex's own model list, so use a profile if you switch between the two.

## Keep your normal Codex as it is

Save the config as a profile instead. Plain `codex` doesn't change:

```sh
cp -n configs/codex/config.toml ~/.codex/oathbreaker.config.toml
codex --profile oathbreaker
```

## Check it works

Inside a Git repository (outside one, Codex asks you to add `--skip-git-repo-check`), send one short request. It costs a little credit, because the agent sends its instructions and tool definitions with every request.

```sh
codex exec "Reply with OK"
```

Expected reply: `OK`. Your console's **Usage** tab then shows the request.

## Limits

- Codex runs its tools, such as shell commands and file patches, on your computer as usual.
- No web search: Codex's web search is a hosted tool, so it is left out of requests.
- Every model except `oathbreaker-glm-5.3` reads images. To work with screenshots, start Codex with `--model oathbreaker-glm-5.4`. On `oathbreaker-glm-5.3`, attached images are replaced with a short note.
- The Responses endpoint keeps no conversation state between requests: Codex sends the full conversation each turn, and `previous_response_id` is not accepted.
- The GLM and DeepSeek models have a 1,048,576-token context. Kimi and Qwen4 have a 524,288-token planning window inside a 1,048,576-token budget, Hy4.1 Flash has 356,882 inside 713,765, and Muse Glimmer 1.5 has 131,072 inside 262,144 (the `context_length` at `/v1/models`). If a request is too long, run `/compact` or start a new session with `/new`.

Error messages and fixes are in the [full guide](https://oathbreaker.ai/agents/codex#limits).

## Switch back

Remove or comment out the `model`, `model_provider`, `model_context_window`, `model_auto_compact_token_limit` and `model_catalog_json` lines. The `[model_providers.oathbreaker]` section can stay, ready for `codex -c model_provider=oathbreaker`.

## Credits

`oathbreaker-models.json` contains the default instructions from OpenAI's Codex, under the Apache License 2.0. See [NOTICE.md](NOTICE.md).
