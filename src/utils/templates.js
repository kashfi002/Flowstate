// Turns a template (src/templates.js) into a real, saveable workflow.
import { createEmptyWorkflow, createAction, uniqueName } from './storage.js';
import { reminderPresets } from './reminder.js';

// Resolves a quick-pick label like "Friday 9 PM" to a future datetime-local value.
// If that pick is not offered right now, falls back to the next one that is.
function resolveReminder(label, now) {
  const presets = reminderPresets(now);
  return (presets.find((p) => p.label === label) ?? presets.find((p) => p.label === 'Tomorrow 9 AM') ?? presets[0]).value;
}

export function createWorkflowFromTemplate(template, existing = [], now = new Date()) {
  const base = createEmptyWorkflow();
  return {
    ...base,
    name: uniqueName(template.name, existing),
    description: template.description,
    trigger: template.trigger,
    actions: template.actions.map((spec) => {
      const action = createAction(spec.type);
      const config = { ...(spec.config ?? {}) };
      if (spec.remind) config.remindAt = resolveReminder(spec.remind, now);
      return { ...action, config };
    }),
  };
}
