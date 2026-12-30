# Goose

Add Oathbreaker to [goose](https://goose-docs.ai/docs/quickstart) as a custom OpenAI-compatible provider. goose sends requests to `https://oathbreaker.ai/v1/chat/completions`, with streaming and tool calls. Usage is charged to your prepaid Oathbreaker credit.

| File | Use it for |
|---|---|
| [`custom_oathbreaker.json`](custom_oathbreaker.json) | Copy into goose's `custom_providers` folder |

The file lists all nine Oathbreaker models with their context windows and reads your key from `OATHBREAKER_API_KEY`. It points at goose's built-in Oathbreaker AI catalog entry, so goose can use that entry's model details.

## Before you start

- An Oathbreaker API key: [create an account](https://oathbreaker.ai/sign-up), add at least $5 of credit, then create a key under **API keys** in [your console](https://oathbreaker.ai/dashboard). The key starts with `ob_sk_` and is shown once.
- goose installed from [the official install guide](https://goose-docs.ai/docs/getting-started/installation). Check it with `goose --version`.

## Set up

Copy the file into the `custom_providers` folder, creating the folder if it does not exist:

- macOS and Linux: `~/.config/goose/custom_providers/`
- Windows: `%APPDATA%\Block\goose\config\custom_providers\`

```sh
mkdir -p ~/.config/goose/custom_providers
cp configs/goose/custom_oathbreaker.json ~/.config/goose/custom_providers/
```

Then give goose your key in one of two ways:

- **goose Desktop:** choose **Oathbreaker AI** in the provider settings and paste the key. goose keeps it in its keychain.
- **CLI, for one terminal session:** set `OATHBREAKER_API_KEY` at a hidden prompt, so the key is not written to your shell history.

```sh
printf 'Oathbreaker API key: '; read -rs OATHBREAKER_API_KEY; export OATHBREAKER_API_KEY; printf '\n'
```

PowerShell 7.2 or later:

```powershell
$env:OATHBREAKER_API_KEY = Read-Host -MaskInput "Oathbreaker API key"
```

## Check it works

Send one short request. It costs a little credit, because the agent sends its instructions and tool definitions with every request.

```sh
goose run --provider custom_oathbreaker --model oathbreaker-glm-5.3-flash -t "Reply with OK"
```

Expected reply: `OK`. Your console's **Usage** tab then shows the request. To make Oathbreaker the default, run `goose configure`, choose **Configure Providers**, then **Oathbreaker AI**.

## Limits

- goose runs its extensions, such as file edits and shell commands, on your computer as usual.
- Every model except `oathbreaker-glm-5.3` reads images. `oathbreaker-glm-5.3` reads text only and rejects an image with HTTP 400.
- Context windows are the `context_length` values at `GET https://oathbreaker.ai/v1/models`: 1,048,576 tokens for the GLM and DeepSeek models, 524,288 for Kimi K3.1 Pro and Qwen4-35B-A3B, 356,882 for Hy4.1 Flash, and 131,072 for Muse Glimmer 1.5.
- Prices are on the [pricing page](https://oathbreaker.ai/pricing).
