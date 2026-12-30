# Crush

Add Oathbreaker to [Crush](https://github.com/charmbracelet/crush) as an OpenAI-compatible provider. Crush sends requests to `https://oathbreaker.ai/v1/chat/completions`, with streaming and tool calls. Usage is charged to your prepaid Oathbreaker credit.

| File | Use it for |
|---|---|
| [`crush.json`](crush.json) | Copy into your project folder as `crush.json`, or into `~/.config/crush/crush.json` for every project |

The file lists all nine Oathbreaker models with their context windows, output budgets, effort levels and list prices, so Crush can show what a session costs. It sets Kimi K3.1 Pro as the large model and GLM-5.3 Flash as the small one, and reads your key from `OATHBREAKER_API_KEY`.

## Before you start

- An Oathbreaker API key: [create an account](https://oathbreaker.ai/sign-up), add at least $5 of credit, then create a key under **API keys** in [your console](https://oathbreaker.ai/dashboard). The key starts with `ob_sk_` and is shown once.
- Crush installed from [the official install guide](https://github.com/charmbracelet/crush#installation). Check it with `crush --version`.
- `OATHBREAKER_API_KEY` set in your terminal. Paste the key at the hidden prompt; it stays in this session and is not written to your shell history.

```sh
printf 'Oathbreaker API key: '; read -rs OATHBREAKER_API_KEY; export OATHBREAKER_API_KEY; printf '\n'
```

PowerShell 7.2 or later:

```powershell
$env:OATHBREAKER_API_KEY = Read-Host -MaskInput "Oathbreaker API key"
```

## Set up

Copy `crush.json` into your project folder. If you already have a `crush.json` or `.crush.json`, merge the `oathbreaker` entry under `providers` into it, and keep or replace the `models` section as you prefer.

Start Crush from that folder. The Oathbreaker models appear in the model picker (`Ctrl+L`) under **Oathbreaker AI**. To use a cheaper large model, pick GLM-5.4, DeepSeek V4.1 Flash 1214 or Qwen4-35B-A3B there, or change `models.large.model` in the file.

## Check it works

From your project folder, send one short request. It costs a little credit, because the agent sends its instructions and tool definitions with every request.

```sh
crush run --model oathbreaker/oathbreaker-glm-5.3-flash "Reply with OK"
```

Expected reply: `OK`. Your console's **Usage** tab then shows the request. `unauthorized: Provide a valid Oathbreaker API key.` means `OATHBREAKER_API_KEY` is missing or wrong in the terminal you started Crush from.

## Limits

- Crush runs its tools, such as file edits and shell commands, on your computer as usual.
- Every model except `oathbreaker-glm-5.3` reads images, and the file switches image input on for them. `oathbreaker-glm-5.3` reads text only and rejects an image with HTTP 400.
- Context windows are the `context_length` values at `GET https://oathbreaker.ai/v1/models`: 1,048,576 tokens for the GLM and DeepSeek models, 524,288 for Kimi K3.1 Pro and Qwen4-35B-A3B, 356,882 for Hy4.1 Flash, and 131,072 for Muse Glimmer 1.5. Crush summarizes the conversation as it nears the window.
- Prices in the file are list prices per million tokens; the [pricing page](https://oathbreaker.ai/pricing) is current, and members pay less than list.
