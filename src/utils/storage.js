// Workflow storage (Developer A). Shape follows SRS 4.1, plus an
// optional `updatedAt` field used by the dashboard's "recent" list.
import { STORAGE_KEYS, scopedKey } from '../constants.js';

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
  description: '',
  trigger: 'manual',
  enabled: true,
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
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.workflows));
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
    localStorage.setItem(scopedKey(STORAGE_KEYS.workflows), JSON.stringify(workflows));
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

// Copies a workflow: new ids, unique "(copy)" name, same trigger and actions.
// Returns the copy (not yet saved), or null if the id is unknown.
export function duplicateWorkflow(workflows, id) {
  const src = workflows.find((w) => w.id === id);
  if (!src) return null;
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...structuredClone(src),
    id: uid('workflow'),
    name: uniqueName(`${src.name} (copy)`, workflows),
    actions: src.actions.map((a) => ({ ...structuredClone(a), id: uid('action') })),
    createdAt: today,
    updatedAt: new Date().toISOString(),
  };
}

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

// ---------- Example workflow (for demos) ----------
export const uniqueName = (base, existing) => {
  const taken = new Set(existing.map((w) => w.name.trim().toLowerCase()));
  let name = base;
  let n = 2;
  while (taken.has(name.toLowerCase())) name = `${base} (${n++})`;
  return name;
};

export function createExampleWorkflow(existing) {
  const wf = createEmptyWorkflow();
  return {
    ...wf,
    name: uniqueName('Note to Task', existing),
    description: 'Formats a note title, then creates a task from it.',
    actions: [
      { ...createAction('uppercase') },
      { ...createAction('addPrefix'), config: { prefix: '[IMPORTANT] ' } },
      { ...createAction('createTask') },
    ],
  };
}

// ---------- JSON export / import ----------
export const exportWorkflowsJson = (workflows) =>
  JSON.stringify({ app: 'FlowState', version: 1, workflows }, null, 2);

// Safe import: data only, never executed. Only known fields are copied,
// ids are regenerated, names are made unique, and config values must be text.
// Unknown action types are kept so the engine can report them clearly.
export function parseImportedWorkflows(text, existing) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { workflows: [], skipped: [], error: 'That file is not valid JSON.' };
  }
  const list = Array.isArray(data) ? data : Array.isArray(data?.workflows) ? data.workflows : [data];
  const taken = new Set(existing.map((w) => w.name.trim().toLowerCase()));
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();
  const workflows = [];
  const skipped = [];

  list.forEach((raw, i) => {
    if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string' || !raw.name.trim() || !Array.isArray(raw.actions)) {
      skipped.push(`Item ${i + 1} was skipped: it needs a name and an actions list.`);
      return;
    }
    const base = raw.name.trim();
    let name = base;
    let n = 2;
    while (taken.has(name.toLowerCase())) name = `${base} (${n++})`;
    taken.add(name.toLowerCase());
    workflows.push({
      id: uid('workflow'),
      name,
      description: typeof raw.description === 'string' ? raw.description : '',
      trigger: typeof raw.trigger === 'string' ? raw.trigger : 'manual',
      enabled: raw.enabled !== false,
      actions: raw.actions
        .filter((a) => a && typeof a === 'object' && typeof a.type === 'string')
        .map((a) => ({
          id: uid('action'),
          type: a.type,
          config:
            a.config && typeof a.config === 'object' && !Array.isArray(a.config)
              ? Object.fromEntries(Object.entries(a.config).filter(([, v]) => typeof v === 'string'))
              : {},
        })),
      createdAt: today,
      updatedAt: now,
    });
  });

  if (!workflows.length) {
    return { workflows, skipped, error: skipped[0] ?? 'No workflows were found in that file.' };
  }
  return { workflows, skipped };
}
