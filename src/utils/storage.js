// Workflow storage (Developer A). Shape follows SRS 4.1, plus an
// optional `updatedAt` field used by the dashboard's "recent" list.
import { STORAGE_KEYS } from '../constants.js';

const uid = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const createAction = (type = 'uppercase') => ({
  id: uid('action'),
  type,
  config: {},
});

export const createEmptyWorkflow = () => ({
  id: uid('workflow'),
  name: '',
  trigger: 'manual',
  actions: [],
  createdAt: new Date().toISOString().slice(0, 10),
  updatedAt: new Date().toISOString(),
});

const isValidWorkflow = (w) =>
  w &&
  typeof w === 'object' &&
  typeof w.id === 'string' &&
  typeof w.name === 'string' &&
  Array.isArray(w.actions);

export function loadWorkflows() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.workflows);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidWorkflow) : [];
  } catch {
    return [];
  }
}

// Returns true on success, false if the browser refused the write.
export function saveWorkflows(workflows) {
  try {
    localStorage.setItem(STORAGE_KEYS.workflows, JSON.stringify(workflows));
    return true;
  } catch {
    return false;
  }
}

export const upsertWorkflow = (workflows, workflow) => {
  const stamped = { ...workflow, updatedAt: new Date().toISOString() };
  return workflows.some((w) => w.id === workflow.id)
    ? workflows.map((w) => (w.id === workflow.id ? stamped : w))
    : [...workflows, stamped];
};

export const removeWorkflow = (workflows, id) => workflows.filter((w) => w.id !== id);

// Rule: a name is required and must be unique (case-insensitive, ignoring
// surrounding spaces). Applies to both saving and running. Returns an
// error message, or '' when the name is fine.
export function validateWorkflowName(name, workflows, currentId) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Enter a workflow name before saving or running.';
  const clash = workflows.some(
    (w) => w.id !== currentId && w.name.trim().toLowerCase() === trimmed.toLowerCase()
  );
  if (clash) return `A workflow named "${trimmed}" already exists. Choose a different name.`;
  return '';
}
