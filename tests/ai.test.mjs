import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorkflowFromAI, parseModelJson, generateWorkflow } from '../src/utils/aiWorkflow.js';
import { runWorkflow } from '../src/engine/workflowEngine.js';
import { ACTION_TYPES } from '../src/constants.js';
import {
  parseEnvText, resolveConfig, buildSystemPrompt, generateText, allowRequest, _resetRateLimit,
} from '../server/aiWorkflow.js';

const NOW = new Date(2026, 11, 4, 10, 0); // Fri 4 Dec 2026, 10:00 local

const invoice = {
  name: 'Invoice received',
  description: 'Flags incoming invoices.',
  trigger: 'newRecord',
  actions: [
    { type: 'addPrefix', config: { prefix: '[INVOICE] ' } },
    { type: 'createTask' },
    { type: 'showNotification', config: { message: 'Invoice received: {title}' } },
  ],
  sampleInput: { title: 'Invoice #1042 from Acme', description: 'Attachment: invoice.pdf' },
  explanation: 'Tags the note and creates a task.',
  unsupported: ['Saving the attachment: FlowState cannot read email, so a task reminds you instead.'],
};

test('a good AI answer becomes a workflow the engine runs successfully', () => {
  const out = buildWorkflowFromAI(invoice, [], NOW);
  assert.equal(out.ok, true);
  assert.equal(out.workflow.trigger, 'newRecord');
  assert.deepEqual(out.workflow.actions.map((a) => a.type), ['addPrefix', 'createTask', 'showNotification']);
  assert.equal(out.unsupported.length, 1);
  const run = runWorkflow(out.workflow, out.sample);
  assert.equal(run.status, 'success', JSON.stringify(run.logs.at(-1)));
  assert.equal(run.finalOutput.title, '[INVOICE] Invoice #1042 from Acme');
});

test('parseModelJson handles fences and surrounding text; rejects junk', () => {
  assert.deepEqual(parseModelJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseModelJson('Here you go: {"a":1} enjoy'), { a: 1 });
  assert.equal(parseModelJson('no json here'), null);
  assert.equal(parseModelJson(undefined), null);
});

test('unavailable triggers and unknown actions are dropped with a warning', () => {
  const out = buildWorkflowFromAI({
    trigger: 'scheduled',
    actions: [{ type: 'sendEmail', config: { to: 'x' } }, { type: 'uppercase' }],
  }, [], NOW);
  assert.equal(out.ok, true);
  assert.equal(out.workflow.trigger, 'manual');
  assert.deepEqual(out.workflow.actions.map((a) => a.type), ['uppercase']);
  assert.equal(out.warnings.length, 2);
});

test('required text missing -> step skipped; all steps gone -> readable error', () => {
  const out = buildWorkflowFromAI({ actions: [{ type: 'addPrefix', config: { prefix: '   ' } }] }, [], NOW);
  assert.equal(out.ok, false);
  assert.match(out.error, /couldn't turn that into steps|can't build/i);
});

test('config values must be text and only known keys are kept', () => {
  const out = buildWorkflowFromAI({
    actions: [{ type: 'addSuffix', config: { suffix: ' (x)', evil: 'y', other: 5 } }, { type: 'addHashtags', config: { tags: 42 } }],
  }, [], NOW);
  assert.deepEqual(out.workflow.actions[0].config, { suffix: ' (x)' });
  assert.equal(out.workflow.actions.length, 1); // hashtags with a number is skipped
});

test('past or missing reminder is replaced with a future time; valid one is kept', () => {
  const bad = buildWorkflowFromAI({ actions: [{ type: 'setReminder', config: { remindAt: '2020-01-01T09:00' } }, { type: 'createTask' }] }, [], NOW);
  assert.ok(new Date(bad.workflow.actions[0].config.remindAt) > NOW);
  assert.equal(bad.warnings.length, 1);
  const good = buildWorkflowFromAI({ actions: [{ type: 'setReminder', config: { remindAt: '2026-12-06T09:30' } }] }, [], NOW);
  assert.equal(good.workflow.actions[0].config.remindAt, '2026-12-06T09:30');
  assert.equal(good.warnings.length, 0);
});

test('a reminder placed after Create task is moved before it', () => {
  const out = buildWorkflowFromAI({ actions: [{ type: 'createTask' }, { type: 'setReminder', config: { remindAt: '2026-12-06T09:30' } }] }, [], NOW);
  assert.deepEqual(out.workflow.actions.map((a) => a.type), ['setReminder', 'createTask']);
});

test('names are unique, lengths capped, action count capped', () => {
  const existing = [{ name: 'Invoice received' }];
  const many = Array.from({ length: 30 }, () => ({ type: 'trimSpaces' }));
  const out = buildWorkflowFromAI({ ...invoice, name: 'Invoice received', actions: many }, existing, NOW);
  assert.equal(out.workflow.name, 'Invoice received (2)');
  assert.equal(out.workflow.actions.length, 10);
});

test('notification without a message gets a default so the step cannot fail', () => {
  const out = buildWorkflowFromAI({ actions: [{ type: 'showNotification' }] }, [], NOW);
  assert.equal(runWorkflow(out.workflow, out.sample).status, 'success');
});

test('non-object answers are rejected', () => {
  for (const bad of [null, 'x', 5, []]) assert.equal(buildWorkflowFromAI(bad, [], NOW).ok, false);
});

test('generateWorkflow: success, server error, unreachable, bad JSON, short prompt', async () => {
  const ok = await generateWorkflow('save invoices and tell me', [], {
    now: NOW,
    fetchImpl: async (url, init) => {
      assert.equal(url, '/api/generate-workflow');
      assert.equal(JSON.parse(init.body).prompt, 'save invoices and tell me');
      return { ok: true, json: async () => ({ text: JSON.stringify(invoice) }) };
    },
  });
  assert.equal(ok.ok, true);

  const serverErr = await generateWorkflow('do something useful', [], { now: NOW, fetchImpl: async () => ({ ok: false, json: async () => ({ error: 'Key rejected' }) }) });
  assert.deepEqual(serverErr, { ok: false, error: 'Key rejected' });

  const noServer = await generateWorkflow('do something useful', [], { now: NOW, fetchImpl: async () => ({ ok: false, json: async () => { throw new Error('html'); } }) });
  assert.match(noServer.error, /npm run dev/);

  const down = await generateWorkflow('do something useful', [], { now: NOW, fetchImpl: async () => { throw new Error('offline'); } });
  assert.match(down.error, /Could not reach/);

  const junk = await generateWorkflow('do something useful', [], { now: NOW, fetchImpl: async () => ({ ok: true, json: async () => ({ text: 'sorry' }) }) });
  assert.match(junk.error, /could not be read/);

  assert.equal((await generateWorkflow('hi', [], { now: NOW })).ok, false);
});

// ---------- server side ----------
test('parseEnvText accepts standard and loosely written key names', () => {
  assert.equal(parseEnvText('Gemini API Key=abc123').GEMINI_API_KEY, 'abc123');
  assert.equal(parseEnvText('GEMINI_API_KEY="q=1"\n# c\nGEMINI_MODEL=m').GEMINI_API_KEY, 'q=1');
  assert.equal(parseEnvText('export GOOGLE_API_KEY=z').GOOGLE_API_KEY, 'z');
});

test('resolveConfig prefers the real environment and defaults the model', () => {
  const cfg = resolveConfig('/definitely/not/a/dir', { GEMINI_API_KEY: 'k' });
  assert.equal(cfg.apiKey, 'k');
  assert.equal(cfg.model, 'gemini-2.5-flash');
  assert.equal(resolveConfig('/definitely/not/a/dir', {}).apiKey, '');
});

test('system prompt lists every action type, only available triggers, and the honesty rules', () => {
  const p = buildSystemPrompt();
  for (const a of ACTION_TYPES) assert.ok(p.includes(`"${a.type}"`), a.type);
  assert.ok(p.includes('"manual"') && p.includes('"newRecord"'));
  assert.ok(!p.includes('"scheduled"'));
  assert.match(p, /cannot connect to email/);
});

test('generateText: sends key in a header (not the URL/body), maps errors, never leaks the key', async () => {
  const cfg = { apiKey: 'SECRET-KEY', model: 'm', baseUrl: 'https://example.test/v1beta' };
  let seen;
  const text = await generateText({ prompt: 'make invoices into tasks', now: 'now' }, cfg, async (url, init) => {
    seen = { url, init };
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"ok":1}' }] } }] }) };
  });
  assert.equal(text, '{"ok":1}');
  assert.equal(seen.init.headers['x-goog-api-key'], 'SECRET-KEY');
  assert.ok(!seen.url.includes('SECRET-KEY') && !seen.init.body.includes('SECRET-KEY'));
  assert.ok(seen.url.endsWith('/models/m:generateContent'));

  for (const [status, re] of [[403, /API key/], [429, /busy|quota/], [404, /model/], [500, /HTTP 500/]]) {
    await assert.rejects(
      generateText({ prompt: 'make invoices into tasks' }, cfg, async () => ({ ok: false, status })),
      (e) => re.test(e.message) && !e.message.includes('SECRET-KEY'),
    );
  }
  await assert.rejects(generateText({ prompt: 'make invoices into tasks' }, { ...cfg, apiKey: '' }), /No AI API key/);
  await assert.rejects(generateText({ prompt: 'x'.repeat(900) }, cfg), /under 800/);
  await assert.rejects(
    generateText({ prompt: 'make invoices into tasks' }, cfg, async () => ({ ok: true, json: async () => ({ candidates: [] }) })),
    /empty answer/,
  );
});

test('rate limiter blocks after the limit and recovers after the window', () => {
  _resetRateLimit();
  for (let i = 0; i < 12; i++) assert.equal(allowRequest(1000 + i), true);
  assert.equal(allowRequest(1100), false);
  assert.equal(allowRequest(1000 + 61000), true);
});
