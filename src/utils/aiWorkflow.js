// =============================================================
// AI Workflow Generator - browser side.
//   generateWorkflow(prompt, existing) -> { ok, workflow, sample, explanation, unsupported, warnings }
//                                       | { ok: false, error }
//
// The model's answer is treated as untrusted data: it is parsed, then rebuilt field by
// field against src/constants.js. Unknown triggers/actions are dropped (and reported),
// config values must be text, required text is checked, reminders must be in the future.
// The result is an ordinary FlowState workflow, so the existing engine runs it unchanged.
// =============================================================
import { SAMPLE_RECORDS, getActionMeta, getTriggerMeta } from '../constants.js';
import { createEmptyWorkflow, createAction, uniqueName } from './storage.js';
import { reminderPresets, toLocalInputValue } from './reminder.js';

export const MAX_PROMPT = 800;
export const MAX_ACTIONS = 10;

export const EXAMPLE_PROMPTS = [
  'Whenever I receive an email with an invoice, save the attachment and notify me.',
  'When I jot down a blog idea, clean up the title, make it a URL slug and add it to my tasks.',
  'After a meeting note comes in, tag it #followup, remind me tomorrow morning and create a task.',
  'Turn a grocery note into lowercase, add "(shopping)" at the end and notify me.',
];

const str = (v) => (typeof v === 'string' ? v : '');

// Models sometimes wrap JSON in ```json fences or add a sentence around it.
export function parseModelJson(text) {
  let t = str(text).trim();
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  try {
    return JSON.parse(t);
  } catch {
    const start = t.indexOf('{');
    const end = t.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try { return JSON.parse(t.slice(start, end + 1)); } catch { /* fall through */ }
    }
  }
  return null;
}

const REQUIRED_TEXT = new Set(['addPrefix', 'addSuffix', 'addHashtags']);

export function buildWorkflowFromAI(raw, existing = [], now = new Date()) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'The AI answer was not in a form FlowState could use. Try again or reword your request.' };
  }

  const warnings = [];
  const unsupported = (Array.isArray(raw.unsupported) ? raw.unsupported : [])
    .map((u) => str(u).trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 6);

  // Trigger: only an available one, otherwise Manual.
  let trigger = 'manual';
  const wanted = str(raw.trigger).trim();
  if (wanted && getTriggerMeta(wanted)?.available) {
    trigger = wanted;
  } else if (wanted) {
    warnings.push(`The "${wanted}" trigger is not available in FlowState, so the Manual trigger was used.`);
  }

  // Actions: rebuilt one by one from known types and text-only config.
  const rawActions = Array.isArray(raw.actions) ? raw.actions.slice(0, MAX_ACTIONS) : [];
  let actions = [];
  rawActions.forEach((a, i) => {
    const type = str(a?.type).trim();
    const meta = getActionMeta(type);
    if (!meta) {
      warnings.push(`Step ${i + 1} was skipped: "${type || 'unknown'}" is not an action FlowState has.`);
      return;
    }
    const cfg = a?.config && typeof a.config === 'object' && !Array.isArray(a.config) ? a.config : {};
    const config = {};
    for (const field of meta.fields) {
      const value = str(cfg[field.key]);
      if (value.trim()) config[field.key] = value;
    }

    if (REQUIRED_TEXT.has(type) && !Object.keys(config).length) {
      warnings.push(`Step ${i + 1} (${meta.label}) was skipped because the AI gave it no text.`);
      return;
    }
    if (type === 'showNotification' && !config.message) config.message = 'Workflow finished: {title}';
    if (type === 'setReminder') {
      const when = config.remindAt ? new Date(config.remindAt) : null;
      if (when && !Number.isNaN(when.getTime()) && when.getTime() > now.getTime()) {
        config.remindAt = toLocalInputValue(when);
      } else {
        const fallback = reminderPresets(now).find((p) => p.label === 'Tomorrow 9 AM') ?? reminderPresets(now)[0];
        config.remindAt = fallback.value;
        warnings.push('The reminder time from the AI was missing or in the past, so it was set to tomorrow at 9 AM. Change it in the builder if you like.');
      }
    }
    actions.push({ ...createAction(type), config });
  });

  // A reminder only reaches the task if it runs before Create task.
  const firstTask = actions.findIndex((a) => a.type === 'createTask');
  if (firstTask !== -1) {
    const late = actions.slice(firstTask + 1).filter((a) => a.type === 'setReminder');
    if (late.length) {
      const rest = actions.filter((a) => !late.includes(a));
      const at = rest.findIndex((a) => a.type === 'createTask');
      actions = [...rest.slice(0, at), ...late, ...rest.slice(at)];
    }
  }

  if (!actions.length) {
    return {
      ok: false,
      error: unsupported[0]
        ? `FlowState can't build that yet: ${unsupported[0]}`
        : "I couldn't turn that into steps FlowState supports. Try describing what should happen to a note's title, a reminder, a task or a notification.",
    };
  }

  const base = createEmptyWorkflow();
  const workflow = {
    ...base,
    name: uniqueName(str(raw.name).trim().slice(0, 60) || 'AI workflow', existing),
    description: str(raw.description).trim().slice(0, 240),
    trigger,
    actions,
  };

  const fallbackSample = SAMPLE_RECORDS[0];
  const sample = {
    title: str(raw.sampleInput?.title).trim().slice(0, 120) || fallbackSample.title,
    description: str(raw.sampleInput?.description).trim().slice(0, 240),
  };

  return {
    ok: true,
    workflow,
    sample,
    explanation: str(raw.explanation).trim().slice(0, 400),
    unsupported,
    warnings,
  };
}

export async function generateWorkflow(prompt, existing = [], { fetchImpl = globalThis.fetch, now = new Date() } = {}) {
  const text = str(prompt).trim();
  if (text.length < 5) return { ok: false, error: 'Describe the workflow you want in a sentence or two.' };
  if (text.length > MAX_PROMPT) return { ok: false, error: `Keep the description under ${MAX_PROMPT} characters.` };

  let res;
  try {
    res = await fetchImpl('/api/generate-workflow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: text,
        now: `${toLocalInputValue(now)} (${now.toLocaleDateString('en-US', { weekday: 'long' })})`,
      }),
    });
  } catch {
    return { ok: false, error: 'Could not reach the app server. Check your connection and try again.' };
  }

  let body = null;
  try { body = await res.json(); } catch { /* handled below */ }

  if (!res.ok) {
    return {
      ok: false,
      error: body?.error || 'The AI generator is not available here. Run the app with "npm run dev" or "npm run preview" so the server can reach the AI service.',
    };
  }
  const raw = parseModelJson(body?.text);
  if (!raw) return { ok: false, error: 'The AI answer could not be read. Try again.' };
  return buildWorkflowFromAI(raw, existing, now);
}
