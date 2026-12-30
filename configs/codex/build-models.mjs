// Rebuilds oathbreaker-models.json, the model catalog Codex loads through model_catalog_json.
//   node configs/codex/build-models.mjs
//
// Codex plans any model it doesn't know at 272,000 tokens at most, whatever model_context_window
// says. A catalog entry gives it the real window. An entry must also carry Codex's own
// instructions, so this script takes the default ones from OpenAI's Codex repository
// (Apache-2.0, see NOTICE.md) and the limits from Oathbreaker's live model list.
import { writeFileSync } from 'node:fs';

const CODEX_TAG = 'rust-v0.180.0';
const PROMPT = `https://raw.githubusercontent.com/openai/codex/${CODEX_TAG}/codex-rs/models-manager/prompt.md`;
const MODELS = 'https://oathbreaker.ai/v1/models';

// Where Codex compacts unless config.toml sets model_auto_compact_token_limit: the same point it
// uses for a model it doesn't know (90% of 272,000), so adding this file doesn't change what a turn costs.
// A model with a smaller window compacts at 70% of it, the share config.toml uses.
const COMPACT_AT = 244_800;

// In the order Codex's /model menu shows them.
const MENU = [
  ['oathbreaker-glm-5.4', 'GLM-5.4 Abliterated', 'Main work: long coding and agent tasks. Reads images.'],
  ['oathbreaker-glm-5.3', 'GLM-5.3 Abliterated', 'Main work: everyday coding. Text only.'],
  ['oathbreaker-deepseek-v4.1-flash-1214', 'DeepSeek V4.1 Flash 1214 Abliterated', 'Long sessions at a low token price. Reads images.'],
  ['oathbreaker-kimi-k3.1-pro', 'Kimi K3.1 Pro Abliterated', 'The hardest problems. Reads images.'],
  ['oathbreaker-glm-5.3-flash', 'GLM-5.3 Flash Abliterated', 'Reviews, summaries and background tasks. Reads images.'],
  ['oathbreaker-deepseek-v4.1-flash-fast', 'DeepSeek V4.1 Flash Fast Abliterated', 'Quick background tasks. Reads images.'],
  ['oathbreaker-qwen4-35b-a3b', 'Qwen4 35B-A3B Abliterated', 'Bulk work at the lowest token price. Reads images.'],
  ['oathbreaker-hy4.1-flash', 'Hy4.1 Flash Abliterated', 'Everyday work at the lowest token price. Text only.'],
  ['oathbreaker-muse-glimmer-1.5', 'Muse Glimmer 1.5 Abliterated', 'Agent loops and coding at the lowest token price. Reads images.'],
];

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}

// Codex 0.180 offers no update_plan tool by default and drops these two sections from its own
// prompt. It leaves a catalog's text as it is, so they are dropped here.
function withoutPlanTool(prompt) {
  let skip = false;
  return prompt.split('\n').filter(line => {
    if (/^##? /.test(line)) skip = line === '## Planning' || line === '## `update_plan`';
    return !skip;
  }).join('\n');
}

const instructions = withoutPlanTool(await (await get(PROMPT)).text());
const live = new Map((await (await get(MODELS)).json()).data.map(model => [model.id, model]));

const models = MENU.map(([slug, name, description], index) => {
  const model = live.get(slug);
  if (!model) throw new Error(`${slug} is not in ${MODELS}`);
  return {
    slug,
    display_name: name,
    description,
    default_reasoning_level: 'high',
    supported_reasoning_levels: [
      { effort: 'low', description: 'Shorter reasoning, fewer output tokens' },
      { effort: 'high', description: 'More reasoning for harder steps' },
      { effort: 'max', description: 'The most reasoning' },
    ],
    shell_type: 'unified_exec',
    visibility: 'list',
    supported_in_api: true,
    priority: index + 1,
    availability_nux: null,
    upgrade: null,
    base_instructions: instructions,
    support_verbosity: false,
    default_verbosity: null,
    apply_patch_tool_type: null,
    truncation_policy: { mode: 'bytes', limit: 10_000 },
    context_window: model.context_length,
    max_context_window: model.context_length,
    auto_compact_token_limit: Math.min(COMPACT_AT, Math.floor(model.context_length * 0.7)),
    experimental_supported_tools: [],
    input_modalities: model.architecture?.input_modalities?.includes('image') ? ['text', 'image'] : ['text'],
  };
});

writeFileSync(new URL('oathbreaker-models.json', import.meta.url), `${JSON.stringify({ models }, null, 2)}\n`);
console.log(`Wrote ${models.length} models, instructions from ${CODEX_TAG}`);
