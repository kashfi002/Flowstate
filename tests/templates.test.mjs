import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES } from '../src/templates.js';
import { createWorkflowFromTemplate } from '../src/utils/templates.js';
import { runWorkflow } from '../src/engine/workflowEngine.js';
import { getActionMeta, getTriggerMeta } from '../src/constants.js';

test('every template uses known actions and an available trigger', () => {
  for (const t of TEMPLATES) {
    assert.ok(getTriggerMeta(t.trigger)?.available, `${t.id} trigger`);
    t.actions.forEach((a) => assert.ok(getActionMeta(a.type), `${t.id}: ${a.type}`));
  }
});

test('every template runs successfully on its own sample input', () => {
  for (const t of TEMPLATES) {
    const wf = createWorkflowFromTemplate(t, []);
    const r = runWorkflow(wf, t.sample);
    assert.equal(r.status, 'success', `${t.id}: ${JSON.stringify(r.errors)} ${JSON.stringify(r.logs.at(-1))}`);
  }
});

test('reminder times are in the future at any time of day', () => {
  const t = TEMPLATES.find((x) => x.id === 'creator-queue-video');
  for (const hour of [0, 8, 20, 22, 23]) {
    const now = new Date(2026, 11, 4, hour, 30); // a Friday
    const wf = createWorkflowFromTemplate(t, [], now);
    const rem = wf.actions.find((a) => a.type === 'setReminder');
    assert.ok(new Date(rem.config.remindAt).getTime() > now.getTime());
  }
});

test('using a template twice gives unique names and new ids', () => {
  const t = TEMPLATES[0];
  const a = createWorkflowFromTemplate(t, []);
  const b = createWorkflowFromTemplate(t, [a]);
  assert.notEqual(a.name, b.name);
  assert.notEqual(a.id, b.id);
  assert.notEqual(a.actions[0].id, b.actions[0].id);
});

test('creator template produces the expected title and a due date', () => {
  const wf = createWorkflowFromTemplate(TEMPLATES.find((x) => x.id === 'creator-queue-video'), []);
  const r = runWorkflow(wf, TEMPLATES[0].sample);
  assert.equal(r.finalOutput.title, 'Behind the Scenes of My Studio Setup #video #content');
  assert.ok(r.finalOutput.task.dueAt);
});

const { duplicateWorkflow } = await import('../src/utils/storage.js');

test('duplicate: new ids, unique (copy) name, same steps', () => {
  const src = createWorkflowFromTemplate(TEMPLATES[0], []);
  const c1 = duplicateWorkflow([src], src.id);
  assert.equal(c1.name, `${src.name} (copy)`);
  assert.notEqual(c1.id, src.id);
  assert.deepEqual(c1.actions.map((a) => a.type), src.actions.map((a) => a.type));
  assert.ok(c1.actions.every((a, i) => a.id !== src.actions[i].id));
  const c2 = duplicateWorkflow([src, c1], src.id);
  assert.notEqual(c2.name, c1.name);
  assert.equal(duplicateWorkflow([src], 'nope'), null);
});
