// Run with: npm test   (uses Node's built-in test runner, no extra deps)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runWorkflow } from '../src/engine/workflowEngine.js';
import { validateWorkflow } from '../src/engine/validator.js';

// Minimal localStorage mock for the history module.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const { loadHistory, addExecutionRecord, clearHistory } = await import('../src/utils/historyStorage.js');

const wf = (actions, extra = {}) => ({ id: 'w1', name: 'Note to Task', trigger: 'manual', actions, ...extra });
const input = { title: 'Complete project report', description: 'Finish before Sunday' };
const a = (type, config = {}, id = type) => ({ id, type, config });

test('happy path: 3 steps, data flows, description preserved', () => {
  const r = runWorkflow(wf([a('uppercase'), a('addPrefix', { prefix: '[IMPORTANT] ' }), a('createTask')]), input);
  assert.equal(r.status, 'success');
  assert.equal(r.logs.length, 3);
  assert.equal(r.logs[1].input.title, 'COMPLETE PROJECT REPORT');
  assert.equal(r.finalOutput.title, '[IMPORTANT] COMPLETE PROJECT REPORT');
  assert.equal(r.finalOutput.description, 'Finish before Sunday');
  assert.equal(r.finalOutput.task.status, 'Created');
  assert.deepEqual(r.summary, { total: 3, succeeded: 3, failed: 0, notRun: 0 });
});

test('lowercase and suffix', () => {
  const r = runWorkflow(wf([a('lowercase'), a('addSuffix', { suffix: ' (draft)' })]), input);
  assert.equal(r.finalOutput.title, 'complete project report (draft)');
});

test('earlier logs are not changed by later steps', () => {
  const r = runWorkflow(wf([a('uppercase'), a('createTask')]), input);
  assert.equal(r.logs[0].output.title, 'COMPLETE PROJECT REPORT');
  assert.equal(r.logs[0].output.task, undefined);
});

test('empty workflow name is blocked', () => {
  const r = runWorkflow(wf([a('uppercase')], { name: '  ' }), input);
  assert.equal(r.status, 'failed');
  assert.equal(r.logs.length, 0);
  assert.match(r.errors[0], /name is required/i);
});

test('missing trigger is blocked', () => {
  const r = runWorkflow(wf([a('uppercase')], { trigger: '' }), input);
  assert.match(r.errors.join(' '), /trigger is required/i);
});

test('unavailable trigger is blocked', () => {
  const r = runWorkflow(wf([a('uppercase')], { trigger: 'scheduled' }), input);
  assert.match(r.errors.join(' '), /not available/i);
});

test('no actions is blocked', () => {
  const r = runWorkflow(wf([]), input);
  assert.match(r.errors.join(' '), /at least one action/i);
});

test('missing note title is blocked', () => {
  const r = runWorkflow(wf([a('uppercase')]), { title: '   ', description: 'x' });
  assert.match(r.errors.join(' '), /note title/i);
  assert.equal(r.logs.length, 0);
});

test('several validation problems are all reported', () => {
  const errs = validateWorkflow({ name: '', trigger: '', actions: [] }, { title: '' });
  assert.equal(errs.length, 4);
});

test('unsupported action fails that step and stops the rest', () => {
  const r = runWorkflow(wf([a('uppercase'), a('sendEmail'), a('createTask')]), input);
  assert.equal(r.status, 'failed');
  assert.equal(r.logs.length, 2);
  assert.equal(r.logs[1].status, 'failed');
  assert.match(r.logs[1].error, /Unsupported action type "sendEmail"/);
  assert.equal(r.summary.notRun, 1);
  assert.equal(r.finalOutput.title, 'COMPLETE PROJECT REPORT'); // last good data
});

test('invalid config (empty prefix) fails step 2 and stops', () => {
  const r = runWorkflow(wf([a('uppercase'), a('addPrefix', { prefix: '' }), a('createTask')]), input);
  assert.equal(r.status, 'failed');
  assert.equal(r.logs.length, 2);
  assert.equal(r.logs[0].status, 'success');
  assert.equal(r.logs[1].status, 'failed');
  assert.match(r.logs[1].error, /prefix text/i);
});

test('whitespace-only suffix is rejected, normal spaces are kept', () => {
  assert.equal(runWorkflow(wf([a('addSuffix', { suffix: '   ' })]), input).status, 'failed');
  const ok = runWorkflow(wf([a('addPrefix', { prefix: '[X] ' })]), input);
  assert.equal(ok.finalOutput.title, '[X] Complete project report');
});

test('null action entry and missing config do not crash the engine', () => {
  const r = runWorkflow(wf([null]), input);
  assert.equal(r.status, 'failed');
  assert.equal(r.logs[0].status, 'failed');
  const r2 = runWorkflow(wf([{ id: 'x', type: 'uppercase' }]), input);
  assert.equal(r2.status, 'success');
});

test('history: save, load newest-first, counts, clear', () => {
  clearHistory();
  const ok = runWorkflow(wf([a('uppercase')]), input);
  const bad = runWorkflow(wf([a('uppercase'), a('addPrefix', {}), a('createTask')]), input);
  addExecutionRecord(wf([]), ok);
  addExecutionRecord(wf([]), bad);
  const h = loadHistory();
  assert.equal(h.length, 2);
  assert.equal(h[0].status, 'failed');
  assert.equal(h[0].successCount, 1);
  assert.equal(h[0].failedCount, 1);
  assert.equal(h[0].notRunCount, 1);
  assert.equal(h[0].logs.length, 2);
  assert.equal(h[1].status, 'success');
  assert.deepEqual(clearHistory(), []);
  assert.equal(loadHistory().length, 0);
});

test('history survives corrupted storage', () => {
  store.set('flowstate.executionHistory', '{not json');
  assert.deepEqual(loadHistory(), []);
});

// ---------- Additions for the hackathon brief ----------
const { parseImportedWorkflows, createExampleWorkflow, exportWorkflowsJson } = await import('../src/utils/storage.js');

test('new sample record trigger is supported', () => {
  const r = runWorkflow(wf([a('uppercase')], { trigger: 'newRecord' }), input);
  assert.equal(r.status, 'success');
});

test('showNotification inserts {title} and {description}', () => {
  const r = runWorkflow(wf([a('uppercase'), a('showNotification', { message: 'New: {title} - {description}' })]), input);
  assert.equal(r.status, 'success');
  assert.equal(r.finalOutput.notification.message, 'New: COMPLETE PROJECT REPORT - Finish before Sunday');
});

test('showNotification with empty message fails the step', () => {
  const r = runWorkflow(wf([a('showNotification', { message: '' })]), input);
  assert.equal(r.status, 'failed');
  assert.match(r.logs[0].error, /a message/i);
});

test('disabled workflow is blocked, missing enabled flag means enabled', () => {
  const blocked = runWorkflow(wf([a('uppercase')], { enabled: false }), input);
  assert.match(blocked.errors.join(' '), /disabled/i);
  assert.equal(runWorkflow(wf([a('uppercase')]), input).status, 'success');
});

test('run result and history keep the sample input', () => {
  const r = runWorkflow(wf([a('uppercase')]), input);
  assert.deepEqual(r.input, { title: 'Complete project report', description: 'Finish before Sunday' });
  clearHistory();
  addExecutionRecord(wf([]), r);
  assert.deepEqual(loadHistory()[0].input, r.input);
});

test('example workflow is the three-step demo and runs', () => {
  const ex = createExampleWorkflow([{ name: 'Note to Task' }]);
  assert.equal(ex.name, 'Note to Task (2)');
  assert.equal(ex.actions.length, 3);
  assert.equal(runWorkflow(ex, input).status, 'success');
});

test('import: round trip, unique names, new ids', () => {
  const orig = createExampleWorkflow([]);
  const out = parseImportedWorkflows(exportWorkflowsJson([orig]), [orig]);
  assert.equal(out.workflows.length, 1);
  assert.equal(out.workflows[0].name, 'Note to Task (2)');
  assert.notEqual(out.workflows[0].id, orig.id);
  assert.equal(out.workflows[0].actions.length, 3);
});

test('import: rejects bad JSON and bad items, drops non-text config and unknown fields', () => {
  assert.match(parseImportedWorkflows('{nope', []).error, /not valid JSON/);
  assert.match(parseImportedWorkflows('{"foo":1}', []).error, /name and an actions list/);
  const out = parseImportedWorkflows(JSON.stringify({
    name: 'X', evil: '<script>', actions: [{ type: 'addPrefix', config: { prefix: 'a', n: 5, o: {} } }, 'junk'],
  }), []);
  assert.deepEqual(out.workflows[0].actions[0].config, { prefix: 'a' });
  assert.equal(out.workflows[0].actions.length, 1);
  assert.equal(out.workflows[0].evil, undefined);
});
