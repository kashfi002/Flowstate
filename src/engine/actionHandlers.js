// =============================================================
// PART B - Action handlers (SRS 3.9)
// Each handler receives the CURRENT data ({ title, description, ... })
// plus the step's config, and returns the NEW data object.
// Throw an Error with a readable message to fail the step.
// Handlers never mutate their input and always preserve the description.
// =============================================================

function requireTitle(data, actionLabel) {
  if (typeof data?.title !== 'string') {
    throw new Error(`${actionLabel} needs a text title, but the current title is missing.`);
  }
}

function requireText(config, key, actionLabel, fieldLabel) {
  const value = config?.[key];
  if (typeof value !== 'string' || value === '') {
    throw new Error(`${actionLabel} needs ${fieldLabel}. Enter the text to add in this step.`);
  }
  if (value.trim() === '') {
    throw new Error(`${actionLabel} ${fieldLabel} contains only spaces. Enter some visible text.`);
  }
  return value;
}

export const actionHandlers = {
  uppercase: (data) => {
    requireTitle(data, 'Uppercase');
    return { ...data, title: data.title.toUpperCase() };
  },

  lowercase: (data) => {
    requireTitle(data, 'Lowercase');
    return { ...data, title: data.title.toLowerCase() };
  },

  addPrefix: (data, config) => {
    requireTitle(data, 'Add prefix');
    const prefix = requireText(config, 'prefix', 'Add prefix', 'prefix text');
    return { ...data, title: `${prefix}${data.title}` };
  },

  addSuffix: (data, config) => {
    requireTitle(data, 'Add suffix');
    const suffix = requireText(config, 'suffix', 'Add suffix', 'suffix text');
    return { ...data, title: `${data.title}${suffix}` };
  },

  // Simulated locally: no real notification is sent, it is part of the output.
  showNotification: (data, config) => {
    requireTitle(data, 'Show notification');
    const template = requireText(config, 'message', 'Show notification', 'a message');
    const message = template
      .replace(/\{title\}/g, () => data.title)
      .replace(/\{description\}/g, () => data.description ?? '');
    return { ...data, notification: { message, shownAt: new Date().toISOString() } };
  },

  createTask: (data) => {
    requireTitle(data, 'Create task');
    if (data.title.trim() === '') {
      throw new Error('Create task needs a title, but the current title is empty.');
    }
    // Simulated locally: no backend, the task object is just part of the output.
    return {
      ...data,
      task: {
        id: `task_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        title: data.title,
        description: data.description ?? '',
        status: 'Created',
        createdAt: new Date().toISOString(),
      },
    };
  },
};
