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

// Reads the reminder time from a datetime-local string ("2026-12-04T21:00",
// local time) or any other date text. Returns an ISO string.
function requireFutureDate(config, actionLabel) {
  const raw = config?.remindAt;
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new Error(`${actionLabel} needs a date and time. Pick when you want to be reminded.`);
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`${actionLabel} could not read "${raw}" as a date and time. Pick a date and time again.`);
  }
  if (date.getTime() <= Date.now()) {
    throw new Error(`${actionLabel} time is in the past. Pick a date and time in the future.`);
  }
  return date.toISOString();
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'the', 'to']);

// "hello wORLD" -> "Hello World". First and last words are always capitalized.
export function toTitleCase(text) {
  const parts = text.split(/(\s+|-)/); // keep the separators so spacing is preserved
  const wordIdx = parts.map((p, i) => (p === '-' || /^\s+$/.test(p) || p === '' ? -1 : i)).filter((i) => i >= 0);
  const first = wordIdx[0];
  const last = wordIdx[wordIdx.length - 1];
  return parts
    .map((p, i) => {
      if (!wordIdx.includes(i)) return p;
      const lower = p.toLowerCase();
      if (i !== first && i !== last && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('');
}

// "Héllo, Wörld! 2026" -> "hello-world-2026"
export function toSlug(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

// "#Work, urgent  work" -> ["#Work", "#urgent"] (cleaned, no duplicates)
export function parseHashtags(raw) {
  const seen = new Set();
  const tags = [];
  for (const piece of raw.split(/[\s,]+/)) {
    const word = piece.replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '');
    if (!word || seen.has(word.toLowerCase())) continue;
    seen.add(word.toLowerCase());
    tags.push(`#${word}`);
  }
  return tags;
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

  trimSpaces: (data) => {
    requireTitle(data, 'Trim spaces');
    return { ...data, title: data.title.trim().replace(/\s+/g, ' ') };
  },

  titleCase: (data) => {
    requireTitle(data, 'Title Case');
    return { ...data, title: toTitleCase(data.title) };
  },

  makeSlug: (data) => {
    requireTitle(data, 'Make URL slug');
    const slug = toSlug(data.title);
    if (!slug) {
      throw new Error('Make URL slug needs a title with at least one letter or number, but the current title has none.');
    }
    return { ...data, title: slug };
  },

  addHashtags: (data, config) => {
    requireTitle(data, 'Add hashtags');
    const raw = requireText(config, 'tags', 'Add hashtags', 'at least one hashtag');
    const tags = parseHashtags(raw);
    if (!tags.length) {
      throw new Error('Add hashtags could not find a usable hashtag. Use letters or numbers, like "work, urgent".');
    }
    // Skip tags the title already ends up containing, so re-running never doubles them.
    const have = new Set((data.title.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((t) => t.toLowerCase()));
    const fresh = tags.filter((t) => !have.has(t.toLowerCase()));
    return { ...data, title: fresh.length ? `${data.title} ${fresh.join(' ')}` : data.title };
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

  // Simulated locally: nothing is scheduled or sent. The due date is stored on
  // the data (and on an already-created task), and shown on the task.
  setReminder: (data, config) => {
    requireTitle(data, 'Set reminder');
    const dueAt = requireFutureDate(config, 'Set reminder');
    const next = { ...data, reminder: { dueAt } };
    if (data.task) next.task = { ...data.task, dueAt };
    return next;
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
        ...(data.reminder?.dueAt ? { dueAt: data.reminder.dueAt } : {}),
      },
    };
  },
};
