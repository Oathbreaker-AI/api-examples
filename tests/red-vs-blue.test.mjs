import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../opencode-red-vs-blue/', import.meta.url));
const config = JSON.parse(readFileSync(`${folder}opencode.json`, 'utf8'));

test('the toy bank passes its own tests before anyone robs it', () => {
  // Without NODE_TEST_CONTEXT the inner run reports for itself instead of to this one.
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  const run = spawnSync(process.execPath, ['--test'], { cwd: folder, env, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test('red can only write tests, blue cannot touch them, and both can only run npm test', () => {
  const { red, blue } = config.agent;
  assert.equal(red.mode, 'primary');
  assert.equal(blue.mode, 'subagent');
  // Later rules win. The second pattern covers a project that is a subfolder of its git repository.
  assert.deepEqual(Object.entries(red.permission.edit), [['*', 'deny'], ['test/red/*', 'allow'], ['*/test/red/*', 'allow']]);
  assert.deepEqual(Object.entries(blue.permission.edit), [['*', 'allow'], ['test/*', 'deny'], ['*/test/*', 'deny']]);
  for (const agent of [red, blue]) {
    assert.equal(agent.model, 'oathbreaker/oathbreaker-glm-5.4');
    assert.deepEqual(Object.entries(agent.permission.bash), [['*', 'deny'], ['npm test', 'allow']]);
    assert.equal(agent.permission.external_directory, 'deny');
    assert.equal(agent.permission.webfetch, 'deny');
  }
});

test('the model entry has the live limits and holds no key', () => {
  const model = config.provider.oathbreaker.models['oathbreaker-glm-5.4'];
  assert.deepEqual(model.limit, { context: 1048576, output: 32768 });
  assert.doesNotMatch(JSON.stringify(config), /ob_sk_|apiKey/);
});
