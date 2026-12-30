import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../configs/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const MODELS = ['oathbreaker-glm-5.4', 'oathbreaker-glm-5.3', 'oathbreaker-glm-5.3-flash', 'oathbreaker-deepseek-v4.1-flash-1214', 'oathbreaker-deepseek-v4.1-flash-fast', 'oathbreaker-kimi-k3.1-pro', 'oathbreaker-qwen4-35b-a3b', 'oathbreaker-hy4.1-flash', 'oathbreaker-muse-glimmer-1.5'];
const readsImages = id => id !== 'oathbreaker-glm-5.3' && id !== 'oathbreaker-hy4.1-flash';
const contextFor = id => id.includes('glm') || id.includes('deepseek') ? 1048576 : id.includes('hy4.1') ? 356882 : id.includes('glimmer') ? 131072 : 524288;
const outputFor = id => id.includes('glimmer') ? 20480 : id.includes('qwen4') || id.includes('kimi') ? 24576 : 32768;

test('OpenCode configs list every model with the setup guide limits and read the key from the environment', () => {
  for (const [file, providersKey, optionsKey] of [['opencode/opencode.json', 'provider', 'options'], ['opencode/2.x/opencode.json', 'providers', 'settings']]) {
    const provider = JSON.parse(read(file))[providersKey].oathbreaker;
    assert.equal(provider[optionsKey].baseURL, 'https://oathbreaker.ai/v1', file);
    assert.equal(provider[optionsKey].apiKey, '{env:OATHBREAKER_API_KEY}', file);
    assert.deepEqual(Object.keys(provider.models), MODELS, file);
    for (const [id, model] of Object.entries(provider.models)) {
      const context = contextFor(id);
      assert.deepEqual(model.limit, { context, output: outputFor(id) }, `${file} ${id}`);
      const input = model.modalities?.input ?? model.capabilities?.input ?? ['text'];
      assert.deepEqual(input, readsImages(id) ? ['text', 'image'] : ['text'], `${file} ${id}`);
      if (file === 'opencode/opencode.json') assert.equal(model.attachment ?? false, readsImages(id), `${file} ${id}`);
    }
  }
});

test('Codex config uses the Responses API, top-level keys first, and the environment key', () => {
  const toml = read('codex/config.toml');
  const lines = toml.split('\n');
  for (const line of ['model = "oathbreaker-glm-5.3"', 'model_provider = "oathbreaker"', 'model_context_window = 1048576', 'model_auto_compact_token_limit = 734003', '[model_providers.oathbreaker]', 'base_url = "https://oathbreaker.ai/v1"', 'env_key = "OATHBREAKER_API_KEY"', 'wire_api = "responses"']) {
    assert.ok(lines.includes(line), line);
  }
  assert.ok(lines.indexOf('model_auto_compact_token_limit = 734003') < lines.indexOf('[model_providers.oathbreaker]'));
});

test('Codex model file lists every model with its real window and compacts where Codex does today', () => {
  const { models } = JSON.parse(read('codex/oathbreaker-models.json'));
  assert.deepEqual(models.map(model => model.slug).sort(), [...MODELS].sort());
  assert.deepEqual(models.map(model => model.priority), models.map((_, index) => index + 1));
  for (const model of models) {
    const id = model.slug;
    assert.equal(model.context_window, contextFor(id), id);
    assert.equal(model.max_context_window, contextFor(id), id);
    assert.equal(model.auto_compact_token_limit, Math.min(244800, Math.floor(contextFor(id) * 0.7)), id);
    assert.deepEqual(model.input_modalities, readsImages(id) ? ['text', 'image'] : ['text'], id);
    assert.deepEqual(model.supported_reasoning_levels.map(level => level.effort), ['low', 'high', 'max'], id);
    // Codex refuses a catalog entry without instructions, and offers no update_plan tool by default.
    assert.match(model.base_instructions, /^You are a coding agent running in the Codex CLI/, id);
    assert.doesNotMatch(model.base_instructions, /update_plan/, id);
  }
  const lines = read('codex/config.toml').split('\n');
  const line = lines.indexOf('# model_catalog_json = "~/.codex/oathbreaker-models.json"');
  assert.ok(line > 0 && line < lines.indexOf('[model_providers.oathbreaker]'));
});

test('Claude Code scripts use the Messages base URL without /v1 and copy the key from the environment', () => {
  for (const file of ['claude-code/oathbreaker.sh', 'claude-code/oathbreaker.ps1']) {
    const text = read(file);
    assert.match(text, /ANTHROPIC_BASE_URL\s*=\s*"?https:\/\/oathbreaker\.ai"?\s*$/m, file);
    assert.match(text, /ANTHROPIC_AUTH_TOKEN\s*=\s*"?\$(env:)?OATHBREAKER_API_KEY"?\s*$/m, file);
    assert.match(text, /ANTHROPIC_DEFAULT_HAIKU_MODEL\s*=\s*"?oathbreaker-glm-5\.3-flash"?\s*$/m, file);
  }
});

test('Crush config lists every model with the setup guide limits and reads the key from the environment', () => {
  const config = JSON.parse(read('crush/crush.json'));
  const provider = config.providers.oathbreaker;
  assert.equal(provider.type, 'completions');
  assert.equal(provider.base_url, 'https://oathbreaker.ai/v1');
  assert.equal(provider.api_key, '$OATHBREAKER_API_KEY');
  assert.deepEqual(provider.models.map(model => model.id), MODELS);
  for (const model of provider.models) {
    assert.equal(model.context_window, contextFor(model.id), model.id);
    assert.equal(model.default_max_tokens, outputFor(model.id), model.id);
    assert.deepEqual(model.capabilities, { vision: readsImages(model.id), audio: false }, model.id);
    assert.deepEqual(model.reasoning.effort_levels.map(level => level.value), ['low', 'high', 'max'], model.id);
    assert.ok(model.pricing.input > 0 && model.pricing.output > 0, model.id);
  }
  assert.deepEqual(config.models.large, { model: 'oathbreaker-kimi-k3.1-pro', provider: 'oathbreaker' });
  assert.deepEqual(config.models.small, { model: 'oathbreaker-glm-5.3-flash', provider: 'oathbreaker' });
});

test('goose custom provider lists every model with the setup guide limits and reads the key from the environment', () => {
  const config = JSON.parse(read('goose/custom_oathbreaker.json'));
  assert.equal(config.name, 'custom_oathbreaker');
  assert.equal(config.engine, 'openai');
  assert.equal(config.base_url, 'https://oathbreaker.ai/v1/chat/completions');
  assert.equal(config.api_key_env, 'OATHBREAKER_API_KEY');
  assert.equal(config.catalog_provider_id, 'oathbreaker');
  assert.deepEqual(config.models.map(model => model.name), MODELS);
  for (const model of config.models) assert.equal(model.context_limit, contextFor(model.name), model.name);
});

test('No file in configs/ contains an API key', () => {
  for (const file of readdirSync(root, { recursive: true })) {
    if (!/\.(md|json|toml|sh|ps1)$/.test(file)) continue;
    assert.doesNotMatch(read(file), /ob_sk_[A-Za-z0-9]{8,}/, file);
  }
});
