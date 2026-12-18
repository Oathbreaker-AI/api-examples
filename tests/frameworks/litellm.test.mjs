import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { checkExample, python } from './fixture.mjs';

checkExample('LiteLLM', python('litellm'), { usage: { prompt_tokens: 12, completion_tokens: 8, total_tokens: 20 } });

// make_config.py needs no packages, so it runs with the same interpreter as the example.
test('make_config.py writes one gateway entry per listed model, with its limits and prices and no key', async () => {
  const models = [
    { id: 'oathbreaker-glm-5.3', context_length: 1048576, max_output_tokens: 32768, pricing: { prompt: '0.000003', completion: '0.000004', input_cache_read: '0.0000003' } },
    { id: 'oathbreaker-kimi-k3.1-pro', context_length: 524288, max_output_tokens: 24576, pricing: { prompt: '0.0000045', completion: '0.000007', input_cache_read: '0.00000045' } },
  ];
  const requests = [];
  const server = createServer((req, res) => {
    requests.push({ method: req.method, url: req.url, authorization: req.headers.authorization });
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ object: 'list', data: models }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}/v1`;
    const config = await new Promise((resolve, reject) => {
      const child = spawn(process.env.PYTHON ?? 'python3', ['litellm/make_config.py', base], { cwd: new URL('../..', import.meta.url) });
      let stdout = '', stderr = '';
      child.stdout.on('data', chunk => stdout += chunk);
      child.stderr.on('data', chunk => stderr += chunk);
      child.on('error', reject);
      child.on('close', code => code === 0 ? resolve(stdout) : reject(new Error(stderr)));
    });
    assert.deepEqual(requests, [{ method: 'GET', url: '/v1/models', authorization: undefined }], 'one keyless request to the model list');
    const entries = config.split('  - model_name: ').slice(1);
    assert.deepEqual(entries.map(entry => entry.split('\n')[0]), models.map(model => model.id));
    for (const [index, model] of models.entries()) {
      for (const line of [
        `      model: openai/${model.id}`,
        `      api_base: ${base}`,
        '      api_key: os.environ/OATHBREAKER_API_KEY',
        `      input_cost_per_token: ${model.pricing.prompt}`,
        `      output_cost_per_token: ${model.pricing.completion}`,
        `      cache_read_input_token_cost: ${model.pricing.input_cache_read}`,
        '      additional_drop_params: ["store", "prompt_cache_key", "service_tier"]',
        `      max_input_tokens: ${model.context_length}`,
        `      max_output_tokens: ${model.max_output_tokens}`,
      ]) assert.ok(entries[index].split('\n').includes(line), `${model.id}: ${line}`);
    }
    assert.match(config, /^litellm_settings:\n  num_retries: 0 .*\n  request_timeout: 650 /m);
    assert.doesNotMatch(config, /ob_sk_/);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
