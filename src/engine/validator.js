// STUB - Developer B replaces this file.
import { getTriggerMeta, getActionMeta } from '../constants.js';

// Returns an array of readable error strings (empty = valid).
export function validateWorkflow(workflow, input) {
  const errors = [];
  if (!workflow?.name?.trim()) errors.push('Workflow name is required.');
  if (!workflow?.trigger) errors.push('A trigger is required. Select a trigger.');
  else if (!getTriggerMeta(workflow.trigger)?.available)
    errors.push(`Trigger "${workflow.trigger}" is not supported yet. Use the manual trigger.`);
  if (!workflow?.actions?.length) errors.push('Add at least one action.');
  if (!input?.title?.trim()) errors.push('Note title is required in the sample input.');
  return errors;
}

export const isKnownAction = (type) => Boolean(getActionMeta(type));
