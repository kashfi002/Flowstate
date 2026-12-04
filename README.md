# FlowState - Part 1 (Developer A: Frontend & Workflow Management)

React + Vite + Tailwind CSS + Lucide React + LocalStorage. No backend.

## Run it
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## What Part 1 covers
| Requirement | File |
| --- | --- |
| Navigation (Dashboard, My Workflows, Create, History) | `components/Sidebar.jsx` |
| Dashboard: totals, success/failed counts, recent workflows | `components/Dashboard.jsx` |
| Workflow list: view, edit, delete (with confirm) | `components/WorkflowList.jsx` |
| Builder: name, trigger, add/remove/reorder actions, save | `components/WorkflowBuilder.jsx` |
| Action config forms, Move Up/Down, Remove | `components/ActionEditor.jsx` |
| Sample input form (Note Title, Description) | `components/SampleInput.jsx` |
| Workflow storage (LocalStorage), name validation | `utils/storage.js` |
| Run Workflow button wired to `runWorkflow()` | `WorkflowBuilder.jsx` -> `engine/workflowEngine.js` |
| Rendering of the result contract (SRS 4.3) | `components/ExecutionResults.jsx` |

Shared contract constants (storage keys, trigger ids, action type ids) live in `src/constants.js`.

## Rules implemented
- Empty name blocks both **Save** and **Run**.
- Duplicate names are rejected (case-insensitive, trimmed) on both Save and Run, with an inline message.
- Only the **Manual trigger** is selectable; Scheduled and Form submission show "Coming soon".
- Runs use the current draft, even if unsaved (an "Unsaved changes" badge is shown).
- Workflow storage key: `flowstate.workflows`. Workflows are the SRS 4.1 shape plus an extra `updatedAt` (ISO timestamp) used for "recent".

## Part 2 (Developer B: Execution Engine & Results) - DONE
The former stubs are now the real implementation. Exports and shapes are unchanged, so Part 1 works as before.

| Requirement | File |
| --- | --- |
| `runWorkflow(workflow, input)`: validate, run in order, pass data on, log every step, stop on failure | `engine/workflowEngine.js` |
| Action handlers (uppercase, lowercase, addPrefix, addSuffix, createTask) | `engine/actionHandlers.js` |
| Pre-run validation (name, trigger, actions, note title) | `engine/validator.js` |
| Execution history (LocalStorage, newest first, max 200) | `utils/historyStorage.js` |
| Step summary, "not run" note on failure | `components/ExecutionResults.jsx` |
| History page with Succeeded / Failed filter | `components/ExecutionHistory.jsx` |
| Automated tests (15) | `tests/engine.test.mjs` |

### Result contract (SRS 4.3, plus additive fields)
```js
{
  status: 'success' | 'failed',
  logs: [{ step, action, status, input, output, error? }],  // one entry per ATTEMPTED step
  finalOutput,            // last good data (also on failure)
  errors: [],             // pre-run validation problems; logs is empty when set
  summary: { total, succeeded, failed, notRun },
  durationMs
}
```

### Error handling
- Pre-run (blocks execution, no logs): empty name, missing/unavailable trigger, no actions, missing note title.
- Per step (step marked Failed, later steps do not run): unsupported action type, invalid config (empty or spaces-only prefix/suffix), runtime error.

### Notes
- Task creation is simulated locally: the task object appears in the step output, nothing is sent anywhere.
- History is recorded by the builder (`onRunComplete`) only when at least one step ran; validation-only failures are not recorded.
- History record: `{ id, workflowId, workflowName, executedAt, status, successCount, failedCount, notRunCount, durationMs, logs, finalOutput }`.

## Run the tests
```bash
npm test
```
