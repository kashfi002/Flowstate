// =============================================================
// SHARED CONTRACT (SRS Section 4) - agreed by Developer A and B.
// Do not rename keys or action type ids without telling both devs.
// =============================================================

export const STORAGE_KEYS = {
  workflows: 'flowstate.workflows', // owned by Developer A
  history: 'flowstate.executionHistory', // owned by Developer B
};

export const TRIGGERS = [
  {
    id: 'manual',
    label: 'Manual trigger',
    description: 'Starts when you click Run workflow.',
    available: true,
  },
  {
    id: 'scheduled',
    label: 'Scheduled trigger',
    description: 'Starts at a time you choose.',
    available: false,
  },
  {
    id: 'form',
    label: 'Form submission',
    description: 'Starts when a form is submitted.',
    available: false,
  },
];

// `type` values are the shared action type names used by the engine.
// `fields` describe the config inputs the ActionEditor renders.
export const ACTION_TYPES = [
  {
    type: 'uppercase',
    label: 'Uppercase',
    description: 'Converts the title to uppercase.',
    fields: [],
  },
  {
    type: 'lowercase',
    label: 'Lowercase',
    description: 'Converts the title to lowercase.',
    fields: [],
  },
  {
    type: 'addPrefix',
    label: 'Add prefix',
    description: 'Adds text before the title.',
    fields: [{ key: 'prefix', label: 'Prefix text', placeholder: '[IMPORTANT] ' }],
  },
  {
    type: 'addSuffix',
    label: 'Add suffix',
    description: 'Adds text after the title.',
    fields: [{ key: 'suffix', label: 'Suffix text', placeholder: ' (draft)' }],
  },
  {
    type: 'createTask',
    label: 'Create task',
    description: 'Creates a task from the title and description.',
    fields: [],
  },
];

export const getActionMeta = (type) => ACTION_TYPES.find((a) => a.type === type);
export const getTriggerMeta = (id) => TRIGGERS.find((t) => t.id === id);
