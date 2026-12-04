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
    id: 'newRecord',
    label: 'New sample record',
    description: 'Starts when a new record arrives. Pick a sample record to simulate it.',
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
    type: 'showNotification',
    label: 'Show notification',
    description: 'Shows a message. Use {title} or {description} to insert note text.',
    fields: [{ key: 'message', label: 'Notification message', placeholder: 'New note: {title}' }],
  },
  {
    type: 'createTask',
    label: 'Create task',
    description: 'Creates a task from the title and description.',
    fields: [],
  },
];

// Built-in demo records for the "New sample record" trigger.
export const SAMPLE_RECORDS = [
  { id: 'rec1', label: 'Project report note', title: 'Complete project report', description: 'Finish the report before Sunday' },
  { id: 'rec2', label: 'Grocery reminder', title: 'buy milk and eggs', description: 'Pick up on the way home' },
  { id: 'rec3', label: 'Meeting follow-up', title: 'Follow up with design team', description: 'Send the revised mockups by Friday' },
];

export const getActionMeta = (type) => ACTION_TYPES.find((a) => a.type === type);
export const getTriggerMeta = (id) => TRIGGERS.find((t) => t.id === id);
