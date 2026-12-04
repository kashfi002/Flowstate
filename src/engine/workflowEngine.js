// STUB - Developer B replaces this file.
// Contract (SRS 4.2/4.3): runWorkflow(workflow, input) -> result
//   { status: 'success' | 'failed', logs: [...], finalOutput }
// For validation failures the stub also returns `errors: string[]`
// with an empty `logs` array (documented in README).
import { validateWorkflow } from './validator.js';
import { actionHandlers } from './actionHandlers.js';

export function runWorkflow(workflow, input) {
  const errors = validateWorkflow(workflow, input);
  if (errors.length) return { status: 'failed', errors, logs: [], finalOutput: null };

  let data = { title: input.title.trim(), description: input.description ?? '' };
  const logs = [];

  for (let i = 0; i < workflow.actions.length; i++) {
    const action = workflow.actions[i];
    const before = data;
    const handler = actionHandlers[action.type];
    if (!handler) {
      logs.push({
        step: i + 1, action: action.type, status: 'failed', input: before, output: null,
        error: `Unsupported action type "${action.type}". Remove this step and add a supported action.`,
      });
      return { status: 'failed', logs, finalOutput: before };
    }
    try {
      data = handler(before, action.config || {});
      logs.push({ step: i + 1, action: action.type, status: 'success', input: before, output: data });
    } catch (err) {
      logs.push({
        step: i + 1, action: action.type, status: 'failed', input: before, output: null,
        error: err.message,
      });
      return { status: 'failed', logs, finalOutput: before };
    }
  }
  return { status: 'success', logs, finalOutput: data };
}
