import test from 'node:test';
import assert from 'node:assert/strict';
import { runWorkflow } from '../src/engine/workflowEngine.js';
import { tasksFromResult, addTasks, toggleTask, removeTask, clearCompletedTasks } from '../src/utils/taskStorage.js';

const wf = (actions) => ({ id: 'w1', name: 'Demo', trigger: 'manual', enabled: true, actions: actions.map((type, i) => ({ id: `a${i}`, type, config: {} })) });
const input = { title: 'write report', description: 'by friday' };

test('successful run yields a task from the Create task step', () => {
  const w = wf(['uppercase', 'createTask']);
  const tasks = tasksFromResult(w, runWorkflow(w, input));
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].title, 'WRITE REPORT');
  assert.equal(tasks[0].done, false);
  assert.equal(tasks[0].workflowName, 'Demo');
});

test('failed run creates no task', () => {
  const w = wf(['createTask', 'sendEmail']);
  assert.deepEqual(tasksFromResult(w, runWorkflow(w, input)), []);
});

test('workflow without Create task creates none', () => {
  const w = wf(['uppercase']);
  assert.deepEqual(tasksFromResult(w, runWorkflow(w, input)), []);
});

test('add, toggle, remove, clear completed', () => {
  const w = wf(['createTask']);
  const created = tasksFromResult(w, runWorkflow(w, input));
  let tasks = addTasks([], created);
  assert.equal(addTasks(tasks, created).length, 1); // no duplicates
  tasks = toggleTask(tasks, tasks[0].id);
  assert.equal(tasks[0].done, true);
  assert.ok(tasks[0].completedAt);
  assert.equal(clearCompletedTasks(tasks).length, 0);
  tasks = toggleTask(tasks, tasks[0].id);
  assert.equal(tasks[0].completedAt, null);
  assert.equal(removeTask(tasks, tasks[0].id).length, 0);
});

// ---------- Set reminder ----------
import { reminderPresets } from '../src/utils/reminder.js';

const future = () => new Date(Date.now() + 24 * 3600 * 1000);
const localStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const wfc = (actions) => ({ id: 'w1', name: 'Demo', trigger: 'manual', enabled: true, actions: actions.map(([type, config], i) => ({ id: `a${i}`, type, config: config || {} })) });

test('reminder before Create task gives the task a due date', () => {
  const when = localStr(future());
  const w = wfc([['setReminder', { remindAt: when }], ['createTask']]);
  const r = runWorkflow(w, input);
  assert.equal(r.status, 'success');
  const [task] = tasksFromResult(w, r);
  assert.equal(task.dueAt, new Date(when).toISOString());
});

test('reminder after Create task still sets the due date', () => {
  const when = localStr(future());
  const w = wfc([['createTask'], ['setReminder', { remindAt: when }]]);
  const r = runWorkflow(w, input);
  assert.equal(r.status, 'success');
  // task saved from the createTask log has no due date, but the final task does
  assert.equal(r.finalOutput.task.dueAt, new Date(when).toISOString());
});

test('task without a reminder has no due date', () => {
  const w = wfc([['createTask']]);
  assert.equal(tasksFromResult(w, runWorkflow(w, input))[0].dueAt, null);
});

test('reminder fails clearly when missing, invalid or in the past', () => {
  for (const remindAt of [undefined, '', 'not a date', '2020-01-01T09:00']) {
    const r = runWorkflow(wfc([['setReminder', remindAt === undefined ? {} : { remindAt }], ['createTask']]), input);
    assert.equal(r.status, 'failed');
    assert.equal(r.logs[0].status, 'failed');
    assert.equal(r.summary.notRun, 1);
  }
});

test('quick picks are all in the future', () => {
  for (const now of [new Date('2026-12-04T20:13:00'), new Date('2026-12-04T08:00:00'), new Date('2026-12-05T23:30:00')]) {
    for (const p of reminderPresets(now)) assert.ok(new Date(p.value) > now, p.label);
  }
  assert.equal(new Date(reminderPresets(new Date('2026-12-04T20:13:00')).find((p) => p.label === 'Friday 9 PM').value).getDay(), 5);
});

// ---------- Richer text actions ----------
const run1 = (type, config, title) => runWorkflow(wfc([[type, config]]), { title, description: 'keep me' });

test('trimSpaces trims and collapses spaces', () => {
  const r = run1('trimSpaces', {}, '   buy   milk \t and  eggs  ');
  assert.equal(r.finalOutput.title, 'buy milk and eggs');
  assert.equal(r.finalOutput.description, 'keep me');
});

test('titleCase capitalizes words and keeps small words lowercase', () => {
  assert.equal(run1('titleCase', {}, 'the lord OF the rings').finalOutput.title, 'The Lord of the Rings');
  assert.equal(run1('titleCase', {}, "don't forget the follow-up").finalOutput.title, "Don't Forget the Follow-Up");
  assert.equal(run1('titleCase', {}, 'what to look for in').finalOutput.title, 'What to Look for In');
  assert.equal(run1('titleCase', {}, 'a  b').finalOutput.title, 'A  B');
});

test('makeSlug builds a clean slug', () => {
  assert.equal(run1('makeSlug', {}, '  Héllo, Wörld!  2026 ').finalOutput.title, 'hello-world-2026');
  assert.equal(run1('makeSlug', {}, 'Complete project report').finalOutput.title, 'complete-project-report');
});

test('makeSlug fails when nothing usable is left', () => {
  const r = run1('makeSlug', {}, '!!! ???');
  assert.equal(r.status, 'failed');
  assert.match(r.logs[0].error, /letter or number/);
});

test('addHashtags appends cleaned, de-duplicated tags', () => {
  assert.equal(run1('addHashtags', { tags: 'work, #Urgent  work, to-do!' }, 'Ship it').finalOutput.title, 'Ship it #work #Urgent #todo');
  assert.equal(run1('addHashtags', { tags: 'work' }, 'Ship it #Work').finalOutput.title, 'Ship it #Work');
});

test('addHashtags fails on missing or unusable tags', () => {
  for (const config of [{}, { tags: '' }, { tags: '   ' }, { tags: '#, !!' }]) {
    const r = run1('addHashtags', config, 'Ship it');
    assert.equal(r.status, 'failed');
  }
});

test('text actions chain together', () => {
  const r = runWorkflow(wfc([['trimSpaces'], ['titleCase'], ['addHashtags', { tags: 'work' }], ['makeSlug']]), { title: '  finish   the report ', description: '' });
  assert.equal(r.status, 'success');
  assert.equal(r.finalOutput.title, 'finish-the-report-work');
});

import { createManualTask } from '../src/utils/taskStorage.js';

test('manual task needs a title and reads the due date', () => {
  assert.ok(createManualTask({ title: '   ' }).error);
  assert.ok(createManualTask({ title: 'x', dueAt: 'garbage' }).error);
  const { task } = createManualTask({ title: ' Buy milk ', dueAt: '2030-01-02T09:00' });
  assert.equal(task.title, 'Buy milk');
  assert.equal(task.done, false);
  assert.ok(task.dueAt.startsWith('2030-01-0'));
});
