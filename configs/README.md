# Ready-made agent configs

Copy-ready settings for running coding agents on Oathbreaker's abliterated models. Each folder holds the file to copy, a one-line check, the limits to know, and a link to the maintained setup guide on oathbreaker.ai.

| Agent | What you copy | Oathbreaker endpoint | Full guide |
|---|---|---|---|
| [Claude Code](claude-code/) | [`oathbreaker.sh`](claude-code/oathbreaker.sh) or [`oathbreaker.ps1`](claude-code/oathbreaker.ps1) | `/v1/messages` (Anthropic Messages) | [oathbreaker.ai/agents/claude-code](https://oathbreaker.ai/agents/claude-code) |
| [Codex](codex/) | [`config.toml`](codex/config.toml) and [`oathbreaker-models.json`](codex/oathbreaker-models.json) into `~/.codex/` | `/v1/responses` | [oathbreaker.ai/agents/codex](https://oathbreaker.ai/agents/codex) |
| [OpenCode](opencode/) | [`opencode.json`](opencode/opencode.json) (1.x) or [`2.x/opencode.json`](opencode/2.x/opencode.json) | `/v1/chat/completions` | [oathbreaker.ai/agents/opencode](https://oathbreaker.ai/agents/opencode) |
| [Hermes](hermes/) | Wizard values and [`recommended-settings.sh`](hermes/recommended-settings.sh) | `/v1/chat/completions` | [oathbreaker.ai/agents](https://oathbreaker.ai/agents#hermes) |
| [Crush](crush/) | [`crush.json`](crush/crush.json) | `/v1/chat/completions` | This folder's [README](crush/README.md) |
| [goose](goose/) | [`custom_oathbreaker.json`](goose/custom_oathbreaker.json) into goose's `custom_providers` folder | `/v1/chat/completions` | This folder's [README](goose/README.md) |

OpenWork uses the OpenCode provider entry; OpenWork and Pi are covered on the [agent setup page](https://oathbreaker.ai/agents#other-agents).

## Your key stays out of these files

None of the files contains a key. Claude Code, Codex, OpenCode, Crush and goose read it from `OATHBREAKER_API_KEY` in the terminal you start them from (goose Desktop can also keep it in its keychain); Hermes keeps it through its own masked key prompt. To set the variable without writing the key to your shell history:

```sh
printf 'Oathbreaker API key: '; read -rs OATHBREAKER_API_KEY; export OATHBREAKER_API_KEY; printf '\n'
```

PowerShell 7.2 or later:

```powershell
$env:OATHBREAKER_API_KEY = Read-Host -MaskInput "Oathbreaker API key"
```

Create the key under **API keys** in [your console](https://oathbreaker.ai/dashboard) after adding at least $5 of prepaid credit. Do not commit it or paste it into an issue.

## What the configs set

- `oathbreaker-glm-5.3` is the default model, for everyday coding and agent tasks. GLM-5.4 is Z.ai's newest GLM, built for long coding and agent tasks, at the same price. GLM-5.3 Flash, DeepSeek Fast and Qwen4-35B-A3B (the lowest price) suit background and cheap tasks; Hy4.1 Flash, Tencent's December 2026 model, costs the same as Qwen4 and reasons before every answer; Muse Glimmer 1.5, Meta's December 2026 model built for agents and coding, costs the same too; DeepSeek V4.1 Flash 1214 targets coding agents at low token prices; Kimi K3.1 Pro is for the hardest problems and costs the most per token. All nine models share the same key and credit balance.
- Context values follow the live setup guides and `GET /v1/models`: 1,048,576 tokens for the GLM and DeepSeek models, 524,288 for Kimi K3.1 Pro and Qwen4-35B-A3B, 356,882 for Hy4.1 Flash, and 131,072 for Muse Glimmer 1.5, where a guide sets one (OpenCode, Crush, goose, and Codex when you change the default model). The Crush config makes Kimi K3.1 Pro its large model and GLM-5.3 Flash its small one. The [models table](../README.md#models) lists the same values.
- Every model except `oathbreaker-glm-5.3` and `oathbreaker-hy4.1-flash` reads images, so you can attach a screenshot. The agents' hosted web search is not available. Tools such as file edits and shell commands run on your computer as usual.

Every check command sends one short, billable request; the agent includes its instructions and tool definitions with it. Your console's **Usage** tab shows each request.

Abliterated models are modified to reduce trained refusals. That does not make their output correct, so give agents work you can check, such as a code change with tests, and keep human approval for consequential tool actions. Use them only for lawful work you are authorized to do, as the [terms](https://oathbreaker.ai/terms) require: for example, coding tasks, research, and security testing limited to systems you own or have permission to test.

If a guide on oathbreaker.ai and a file here ever disagree, the guide is current.
