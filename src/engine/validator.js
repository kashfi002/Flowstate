// =============================================================
// PART B - Validator (SRS 3.8 steps 2-3, SRS 3.11)
// Pre-run checks only. Problems with a specific STEP (unsupported
// action type, bad config) are NOT blocked here: per the SRS they are
// reported as a failed step at run time, so the log shows exactly
// which step is wrong.
// =============================================================
import { getTriggerMeta, getActionMeta } from '../constants.js';

// Returns an array of readable error strings (empty = valid).
export function validateWorkflow(workflow, input) {
  const errors = [];

  if (!workflow || typeof workflow !== 'object') {
    return ['No workflow was provided to run.'];
  }

  if (workflow.enabled === false) {
    errors.push('This workflow is disabled. Turn on "Enabled" in the builder before running.');
  }

  if (typeof workflow.name !== 'string' || !workflow.name.trim()) {
    errors.push('Workflow name is required. Enter a name before running.');
  }

  if (!workflow.trigger) {
    errors.push('A trigger is required. Select the manual trigger.');
  } else if (!getTriggerMeta(workflow.trigger)) {
    errors.push(`Unknown trigger "${workflow.trigger}". Select the manual trigger.`);
  } else if (!getTriggerMeta(workflow.trigger).available) {
    errors.push(`The "${workflow.trigger}" trigger is not available yet. Select the manual trigger.`);
  }

  if (!Array.isArray(workflow.actions) || workflow.actions.length === 0) {
    errors.push('At least one action is required. Add an action to the workflow.');
  }

  if (typeof input?.title !== 'string' || !input.title.trim()) {
    errors.push('Note title is required. Fill in the note title in the sample input.');
  }

  if (input?.description != null && typeof input.description !== 'string') {
    errors.push('Description must be text.');
  }

  return errors;
}

export const isKnownAction = (type) => Boolean(getActionMeta(type));
