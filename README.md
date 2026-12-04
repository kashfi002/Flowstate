# FlowState - The Workflow Builder

Automate the boring stuff. Connect a trigger to one or more actions, run the workflow on sample
input, and inspect every step. Built for the Glitch the Forkship 5-hour hackathon (Problem 15).

React + Vite + Tailwind CSS + Lucide React. Everything runs in the browser and is saved in LocalStorage. No backend.

## Run it
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # engine, history and import tests
npm run build
```

## 60-second demo
1. Open the app and click **Add example workflow** (Dashboard). It creates *Note to Task*:
   Uppercase -> Add prefix `[IMPORTANT] ` -> Create task.
2. Type a note title and description (for example "Complete project report" / "Finish the report before Sunday"), click **Run workflow**.
3. Show the step-by-step log: each step's status, input and output, then the final output with the created task.
4. Break it on purpose: clear the prefix text and run again. Step 2 fails with a readable error and step 3 does not run.
5. Open **Execution History** to see both runs, including the sample input.

## Brief checklist
| Brief requirement | Where |
| --- | --- |
| Create a workflow with a name **and description** | Builder (`WorkflowBuilder.jsx`) |
| Choose a trigger from a small set | **Manual trigger**, **New sample record** (built-in demo records) |
| One or more actions: format text, create task, show notification | Uppercase, Lowercase, Add prefix, Add suffix, Show notification, Create task |
| Run against sample input | Sample input form; sample records for the record trigger |
| Step-by-step results and errors | `ExecutionResults.jsx`, history in `ExecutionHistory.jsx` |
| Create and save a workflow | LocalStorage key `flowstate.workflows` |
| Invalid configuration shown clearly | Pre-run errors and per-step failures (see below) |
| Stretch: export/import JSON | **Export all**, per-workflow export, **Import JSON** on My Workflows |
| Stretch: node canvas, conditional branches | Not built (form-based UI by design) |

## Data model
```js
Workflow { id, name, description, trigger, enabled, actions: [{ id, type, config }], createdAt, updatedAt }
Run      { id, workflowId, workflowName, executedAt, status, input, logs, finalOutput, ... }
```
`trigger` is `'manual'` or `'newRecord'`. `enabled: false` blocks running. Steps are stored in the
workflow's ordered `actions` array (the order is the array order).

## Error handling
- Before running (no logs, nothing executes): empty or duplicate name, disabled workflow, missing or unavailable trigger, no actions, missing note title.
- Per step (step marked Failed, later steps do not run): unsupported action type, invalid config (empty or spaces-only prefix, suffix or notification message), runtime error.

## Project layout
```
src/components/  Sidebar, Dashboard, WorkflowList, WorkflowBuilder, ActionEditor,
                 SampleInput, ExecutionResults, ExecutionHistory
src/engine/      workflowEngine.js, actionHandlers.js, validator.js
src/utils/       storage.js (workflows, import/export), historyStorage.js, format.js
src/constants.js shared contract: storage keys, triggers, action types, sample records
tests/           engine.test.mjs
```

## Simulated and unfinished features (honest list)
- **Simulated:** *Create task* and *Show notification* only produce objects in the step output. No task is stored anywhere and no real notification is sent. The "New sample record" trigger uses built-in demo records; nothing listens for real records.
- **Not implemented:** Scheduled and Form submission triggers (shown as "Coming soon"), drag-and-drop canvas, conditional branches, accounts, backend or cloud sync.
- Run history is kept per browser (max 200 runs).

## Safety and privacy
Execution is sandboxed to the five built-in demo actions above. The app never evaluates user-supplied code,
makes no network requests, and uses no credentials or external integrations. Imported JSON is treated as plain data:
only known fields are copied, ids are regenerated, and action settings must be text.

## AI assistance disclosure
This project was developed with assistance from Claude (Anthropic) for code generation and review.
Edit this section if your event rules require different wording.
