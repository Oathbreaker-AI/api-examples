"""Print a LiteLLM gateway config for every Oathbreaker model, read from the keyless model list.

    python litellm/make_config.py > config.yaml

Limits and prices come from GET https://oathbreaker.ai/v1/models, so the file is current on the day you
make it. Run it again after a price or limit change. It needs no key and no packages.
"""
import json
import sys
import urllib.request

API_BASE = "https://oathbreaker.ai/v1"
# Fields that OpenAI clients add on their own and LiteLLM passes on. The API rejects them, and dropping
# them does not change the answer.
DROPPED_FIELDS = ["store", "prompt_cache_key", "service_tier"]


def build(models, api_base=API_BASE):
    lines = ["model_list:"]
    for model in models:
        pricing = model["pricing"]
        lines += [
            f"  - model_name: {model['id']}",
            "    litellm_params:",
            f"      model: openai/{model['id']}",
            f"      api_base: {api_base}",
            "      api_key: os.environ/OATHBREAKER_API_KEY",
            f"      input_cost_per_token: {pricing['prompt']}",
            f"      output_cost_per_token: {pricing['completion']}",
            f"      cache_read_input_token_cost: {pricing['input_cache_read']}",
            f"      additional_drop_params: {json.dumps(DROPPED_FIELDS)}",
            "    model_info:",
            "      mode: chat",
            f"      max_input_tokens: {model['context_length']}",
            f"      max_output_tokens: {model['max_output_tokens']}",
        ]
    lines += [
        "litellm_settings:",
        "  num_retries: 0  # left at its default, the gateway repeats a failed request on its own",
        "  request_timeout: 650  # a generation can run for up to ten minutes",
    ]
    return "\n".join(lines) + "\n"


def fetch(api_base=API_BASE):
    with urllib.request.urlopen(f"{api_base}/models", timeout=30) as response:
        return json.load(response)["data"]


if __name__ == "__main__":
    base = sys.argv[1] if len(sys.argv) > 1 else API_BASE
    sys.stdout.write(build(fetch(base), base))
