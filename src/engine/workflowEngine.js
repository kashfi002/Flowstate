// =============================================================
// PART B - Workflow execution engine (SRS 3.8, 3.10, 4.2, 4.3)
//
//   runWorkflow(workflow, input) -> {
//     status: 'success' | 'failed',
//     logs: [{ step, action, status, input, output, error? }],
//     finalOutput,
//     errors: string[],     // pre-run validation problems (logs is empty then)
//     summary: { total, succeeded, failed, notRun },
//     durationMs
//   }
//
// Rules: validate first, run steps in order, pass each output to the
// next step, log every attempted step, STOP at the first failure.
// History recording is done by the caller (WorkflowBuilder -> onRunComplete).
// =============================================================
import { validateWorkflow } from './validator.js';
import { actionHandlers } from './actionHandlers.js';

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// Snapshot data so later steps can never alter what an earlier log shows.
const snapshot = (value) => {
  if (value == null) return value;
  try {
    return structuredClone(value);
  } catch {
    return JSON.parse(JSON.stringify(value));
  }
};

const isValidData = (data) => data && typeof data === 'object' && typeof data.title === 'string';

export function runWorkflow(workflow, input) {
  const started = now();

  // 1-3. Validate the workflow, the input and the trigger.
  const errors = validateWorkflow(workflow, input);
  if (errors.length) {
    return {
      status: 'failed',
      errors,
      input: { title: input?.title ?? '', description: input?.description ?? '' },
      logs: [],
      finalOutput: null,
      summary: { total: workflow?.actions?.length ?? 0, succeeded: 0, failed: 0, notRun: workflow?.actions?.length ?? 0 },
      durationMs: Math.round(now() - started),
    };
  }

  // 4-6. Run actions in order, passing data along.
  let data = { title: input.title.trim(), description: input.description ?? '' };
  const logs = [];
  let status = 'success';

  for (let i = 0; i < workflow.actions.length; i++) {
    const action = workflow.actions[i];
    const type = action?.type;
    const before = snapshot(data);
    const entry = { step: i + 1, action: type ?? 'unknown', status: 'running', input: before, output: null };

    try {
      const handler = actionHandlers[type];
      if (!handler) {
        throw new Error(`Unsupported action type "${type ?? 'none'}". Remove this step and add a supported action.`);
      }
      const next = handler(snapshot(data), action.config || {});
      if (!isValidData(next)) {
        throw new Error('This action returned invalid data (a title is required). This is a bug in the action.');
      }
      data = next;
      entry.status = 'success';
      entry.output = snapshot(data);
    } catch (err) {
      // 7. A failed step stops everything after it.
      entry.status = 'failed';
      entry.output = null;
      entry.error = err?.message || 'The step failed for an unknown reason.';
      status = 'failed';
      logs.push(entry);
      break;
    }
    logs.push(entry);
  }

  // 8. Overall result.
  const succeeded = logs.filter((l) => l.status === 'success').length;
  const failed = logs.filter((l) => l.status === 'failed').length;
  const total = workflow.actions.length;

  return {
    status,
    errors: [],
    input: { title: input.title.trim(), description: input.description ?? '' },
    logs,
    // On failure the last good data is returned so the user can see how far it got.
    finalOutput: snapshot(data),
    summary: { total, succeeded, failed, notRun: total - logs.length },
    durationMs: Math.round(now() - started),
  };
}
