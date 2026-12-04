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

## STUBS for Developer B (replace these files)
These exist only so Part 1 runs end to end. Keep the exports and shapes.
- `src/engine/workflowEngine.js`  - `runWorkflow(workflow, input)` (sync or Promise both work)
- `src/engine/actionHandlers.js`
- `src/engine/validator.js`
- `src/utils/historyStorage.js`   - `loadHistory()`, `addExecutionRecord(workflow, result)`, `clearHistory()`

### Assumptions to confirm with Developer B
1. **Validation failures** (missing trigger, no actions, missing note title) are returned as
   `{ status: 'failed', errors: ['readable message', ...], logs: [], finalOutput: null }`.
   `ExecutionResults` shows `errors` in a red alert box.
2. **History recording**: the builder calls `addExecutionRecord(workflow, result)` after a run, but only
   when `result.logs` is non-empty (validation-only failures are not recorded). B can move this call into the engine.
3. **History record shape**: `{ id, workflowId, workflowName, executedAt (ISO), status, successCount, failedCount, logs, finalOutput }`
   under key `flowstate.executionHistory`. The Dashboard counts `status === 'success'` / `'failed'` from it.
4. `ExecutionResults.jsx` and `ExecutionHistory.jsx` are basic working versions; B may extend them.
5. Log entries: `{ step, action, status, input, output, error? }`. Statuses shown: success, failed, running, pending.
