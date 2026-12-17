"""LiteLLM pointed at Oathbreaker. Run on your server; keep keys private."""
import json
import os
import sys

import litellm
from openai import APIStatusError, OpenAIError

BASE_URL = "https://oathbreaker.ai/v1"
MODEL = "oathbreaker-glm-5.3"

litellm.suppress_debug_info = True  # keeps LiteLLM's own "Give Feedback" notice out of the output when a call fails


def complete(api_key, base_url=BASE_URL):
    if not api_key:
        raise ValueError("Set OATHBREAKER_API_KEY in your environment.")
    try:
        response = litellm.completion(
            model=f"openai/{MODEL}",  # "openai/" selects LiteLLM's OpenAI-compatible client; api_base sends it to Oathbreaker
            api_base=base_url,
            api_key=api_key,
            messages=[{"role": "user", "content": "Reply with exactly: Oathbreaker connected."}],
            max_tokens=2048,
            reasoning_effort="low",
            timeout=650,
            num_retries=0,  # left at its default, LiteLLM repeats a failed request on its own
        )
    except APIStatusError as error:
        raise RuntimeError(f"API returned HTTP {error.status_code}. Inspect your dashboard before retrying.") from None
    choice = response.choices[0] if response.choices else None
    if choice is None or choice.finish_reason != "stop" or not choice.message.content:
        raise RuntimeError("No complete text answer. Inspect usage and the output budget before retrying.")
    usage = response.usage.model_dump(exclude_none=True) if response.usage else None
    return {"text": choice.message.content, "usage": usage}


if __name__ == "__main__":
    try:
        result = complete(os.environ.get("OATHBREAKER_API_KEY"))
        print(result["text"])
        print("Usage:", json.dumps(result["usage"]))
    except (ValueError, RuntimeError, OpenAIError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
