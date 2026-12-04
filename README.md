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

## AI Workflow Generator
Describe a workflow in plain English (**AI Generator** in the sidebar, or **Generate with AI** on the Dashboard) and
the AI builds it: it picks the trigger, chooses and orders the actions, fills in their settings, and writes a sample
input. You then **Save and open** it, **Edit before saving**, or **Regenerate**.

Example: *"Whenever I receive an email with an invoice, save the attachment and notify me."*

**Setup:** put your Gemini API key in `.env` as `GEMINI_API_KEY=...` (see `.env.example`; optional `GEMINI_MODEL`,
default `gemini-2.5-flash`), then run `npm run dev` or `npm run preview`.

**How it works**
- The key is read only by the Vite dev/preview server (`server/aiWorkflow.js`, `POST /api/generate-workflow`) and is never bundled into the browser code.
- The prompt is generated from `src/constants.js`, so the AI is only told about triggers and actions that exist.
- The answer is untrusted: `src/utils/aiWorkflow.js` rebuilds it field by field. Unknown triggers/actions are dropped, config must be text, required text is checked, past reminder times are replaced, and a reminder is moved before *Create task*. The result is a normal workflow the existing engine runs.
- **Honest limit:** FlowState has no email, file or attachment integration. A request like the invoice example is mapped to the closest built-in steps (for example the *New sample record* trigger plus *Create task* and *Show notification*), and the generator lists what it could not really do.
- **Needs the server:** a static host that only serves `dist/` has no `/api/generate-workflow`, so the generator shows a clear error there. Deploying it publicly needs the same endpoint on a real backend or serverless function.

## Brief checklist
| Brief requirement | Where |
| --- | --- |
| Create a workflow with a name **and description** | Builder (`WorkflowBuilder.jsx`) |
| Choose a trigger from a small set | **Manual trigger**, **New sample record** (built-in demo records) |
| One or more actions: format text, create task, show notification | Uppercase, Lowercase, Add prefix, Add suffix, Trim spaces, Title Case, Make URL slug, Add hashtags, Show notification, Set reminder, Create task |
| Run against sample input | Sample input form; sample records for the record trigger |
| Step-by-step results and errors | `ExecutionResults.jsx`, history in `ExecutionHistory.jsx` |
| Create and save a workflow | LocalStorage key `flowstate.workflows` |
| Invalid configuration shown clearly | Pre-run errors and per-step failures (see below) |
| Starter templates (one click) | **Templates** page (`TemplateGallery.jsx`, data in `src/templates.js`) |
| Stretch: export/import JSON | **Export all**, per-workflow export, **Import JSON** on My Workflows |
| Stretch: AI workflow generation from plain English | **AI Generator** (`AIGenerator.jsx`, `utils/aiWorkflow.js`, `server/aiWorkflow.js`) |
| Stretch: node canvas, conditional branches | Not built (form-based UI by design) |

## Accounts (login and signup)
- **Sign up** with name, email and password (8+ characters, a letter and a number, with a strength meter and show/hide). **Log in** with a "keep me signed in" option, **log out** from the sidebar (or the top bar on mobile).
- Each account has its own workflows, tasks and run history (`flowstate.u.<id>.*` keys). The first account created adopts any workflows already saved in the browser before accounts existed.
- **Account page**: edit name, change password, export all your data as JSON, delete the account (asks for the password).
- Passwords are never stored: only a salted PBKDF2-SHA256 hash (Web Crypto). Five wrong attempts lock that email for 30 seconds.
- **Honest limit:** there is no backend, so accounts exist only in this browser, there is no password reset, and this separates people on a shared computer rather than providing real server security.

## New in this version
- Login, signup, logout, account page (above); greeting and an **Open tasks** stat on the Dashboard.
- **My Workflows**: search, Enabled/Disabled filter, sort, and an on/off switch per workflow.
- **My Tasks**: add tasks by hand (with optional due date) and search tasks.

## Data model
```js
Workflow { id, name, description, trigger, enabled, actions: [{ id, type, config }], createdAt, updatedAt }
Run      { id, workflowId, workflowName, executedAt, status, input, logs, finalOutput, ... }
```
`trigger` is `'manual'` or `'newRecord'`. `enabled: false` blocks running. Steps are stored in the
workflow's ordered `actions` array (the order is the array order).

## Error handling
- Before running (no logs, nothing executes): empty or duplicate name, disabled workflow, missing or unavailable trigger, no actions, missing note title.
- Per step (step marked Failed, later steps do not run): unsupported action type, invalid config (empty or spaces-only prefix, suffix, hashtags or notification message; slug from a title with no letters or numbers; missing, invalid or past reminder time), runtime error.

## Project layout
```
src/components/  AuthScreen, AccountPage, Sidebar, Dashboard, WorkflowList, WorkflowBuilder, ActionEditor,
                 SampleInput, ExecutionResults, ExecutionHistory, TaskList, TemplateGallery
src/engine/      workflowEngine.js, actionHandlers.js, validator.js
src/utils/       auth.js (accounts), storage.js (workflows, import/export), templates.js, historyStorage.js, taskStorage.js, reminder.js, format.js
src/templates.js starter templates (plain data)
src/constants.js shared contract: storage keys, triggers, action types, sample records
server/          aiWorkflow.js (AI endpoint, Vite plugin)
tests/           engine, tasks, templates, auth, ai tests
```

## Simulated and unfinished features (honest list)
- **Tasks:** *Create task* saves the task to your browser's LocalStorage after a fully successful run, and it appears on the **My Tasks** page with a done checkbox. A run that fails never saves a task.
- **Text actions:** *Trim spaces* (also collapses repeated spaces), *Title Case* (small words like "of" stay lowercase, except first and last), *Make URL slug* (lowercase, accents removed, `-` between words) and *Add hashtags* (comma or space separated; `#` added for you, duplicates skipped). Make URL slug fails if the title has no letters or numbers; Add hashtags fails if no usable tag is given.
- **Templates:** six one-click starters (Creator: queue a video, Student: after-lecture note, Meeting follow-up, Grocery reminder, Blog post URL slug, Social post helper). *Use template* saves a new workflow (name made unique if needed), opens it in the builder and fills in sample input so you can press Run straight away. Reminder steps in templates get a fresh future time each time you use one.
- **Reminders:** *Set reminder* picks a future date and time (with quick picks like "Friday 9 PM"). Put it before *Create task* and the task shows that due date on My Tasks, turning red when overdue. Nothing is actually scheduled, so no alert fires at that time.
- **Simulated:** *Show notification* only produces an object in the step output; no real notification is sent. The "New sample record" trigger uses built-in demo records; nothing listens for real records.
- **Not implemented:** Scheduled and Form submission triggers (shown as "Coming soon"), drag-and-drop canvas, conditional branches, backend or cloud sync, password reset.
- Run history is kept per browser (max 200 runs).

## Safety and privacy
Execution is sandboxed to the five built-in demo actions above. The app never evaluates user-supplied code,
makes no network requests from the browser, and the workflow actions use no credentials or external integrations. The only external call is the optional AI generator, made by the dev/preview server with the key from `.env`. Imported JSON is treated as plain data:
only known fields are copied, ids are regenerated, and action settings must be text.

## AI assistance disclosure
This project was developed with assistance from Claude (Anthropic) for code generation and review.
Edit this section if your event rules require different wording.
