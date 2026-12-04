// My Tasks storage. The engine stays pure: the "Create task" action only
// puts a task object in the step output, and the app saves it here after
// a run (same pattern as execution history).
// Stored task: { id, title, description, done, createdAt, dueAt, completedAt, workflowId, workflowName }
import { STORAGE_KEYS, scopedKey } from '../constants.js';

const isTask = (t) =>
  t && typeof t === 'object' && typeof t.id === 'string' && typeof t.title === 'string';

export function loadTasks() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.tasks));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

// Returns true on success, false if the browser refused the write.
export function saveTasks(tasks) {
  try {
    localStorage.setItem(scopedKey(STORAGE_KEYS.tasks), JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

// Pulls tasks out of a run result. Only fully successful runs create tasks,
// so a run that stopped on an error never leaves a half-finished task behind.
export function tasksFromResult(workflow, result) {
  if (result?.status !== 'success') return [];
  return (result.logs ?? [])
    .filter((l) => l.action === 'createTask' && l.status === 'success' && isTask(l.output?.task))
    .map((l) => ({
      id: l.output.task.id,
      title: l.output.task.title,
      description: l.output.task.description ?? '',
      done: false,
      createdAt: l.output.task.createdAt ?? new Date().toISOString(),
      dueAt: typeof l.output.task.dueAt === 'string' ? l.output.task.dueAt : null,
      completedAt: null,
      workflowId: workflow?.id ?? '',
      workflowName: workflow?.name ?? '',
    }));
}

// Newest first; ignores ids that are already stored.
export const addTasks = (tasks, created) => {
  const have = new Set(tasks.map((t) => t.id));
  return [...created.filter((t) => !have.has(t.id)).reverse(), ...tasks];
};

export const toggleTask = (tasks, id) =>
  tasks.map((t) =>
    t.id === id
      ? { ...t, done: !t.done, completedAt: t.done ? null : new Date().toISOString() }
      : t
  );

export const removeTask = (tasks, id) => tasks.filter((t) => t.id !== id);

export const clearCompletedTasks = (tasks) => tasks.filter((t) => !t.done);

// A task added by hand from the My Tasks page (not from a workflow run).
// Returns { task } or { error }.
export function createManualTask({ title, description = '', dueAt = '' }) {
  const cleanTitle = (title || '').trim();
  if (!cleanTitle) return { error: 'Enter a task title.' };
  let due = null;
  if (dueAt) {
    const d = new Date(dueAt);
    if (Number.isNaN(d.getTime())) return { error: 'That due date could not be read.' };
    due = d.toISOString();
  }
  return {
    task: {
      id: `task_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      description: (description || '').trim(),
      done: false,
      createdAt: new Date().toISOString(),
      dueAt: due,
      completedAt: null,
      workflowId: '',
      workflowName: '',
    },
  };
}
