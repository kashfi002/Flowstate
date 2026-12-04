<div align="center">

# FlowState

### The no-code workflow builder that runs in your browser, shows its work, and never pretends to do more than it can.

Connect a **trigger** to a chain of **actions**, run it on sample input, and watch every step succeed or fail in plain English. Describe a workflow in a sentence and let **AI** build it for you.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-69%20passing-brightgreen)
![Backend](https://img.shields.io/badge/backend-none%20required-informational)
![License](https://img.shields.io/badge/license-add%20yours-lightgrey)

</div>

> Built for the **Glitch the Forkship** 5-hour hackathon (Problem 15: *The Workflow Builder*).

---

## Table of contents

1. [What is FlowState?](#what-is-flowstate)
2. [Why FlowState? How it compares to existing tools](#why-flowstate-how-it-compares-to-existing-tools)
3. [Feature overview](#feature-overview)
4. [Quick start](#quick-start)
5. [60-second demo](#60-second-demo)
6. [Features in depth](#features-in-depth)
   - [Workflow builder](#1-workflow-builder)
   - [Triggers](#2-triggers)
   - [Actions library](#3-actions-library)
   - [Execution engine](#4-execution-engine)
   - [Execution history](#5-execution-history)
   - [AI workflow generator](#6-ai-workflow-generator)
   - [Starter templates](#7-starter-templates)
   - [My Workflows (manage and organise)](#8-my-workflows-manage-and-organise)
   - [Tasks and reminders](#9-tasks-and-reminders)
   - [Import and export](#10-import-and-export)
   - [Accounts](#11-accounts-login-and-signup)
   - [Dashboard](#12-dashboard)
   - [Accessibility and responsive design](#13-accessibility-and-responsive-design)
7. [Architecture](#architecture)
8. [Data model](#data-model)
9. [Error handling](#error-handling)
10. [Security and privacy](#security-and-privacy)
11. [Configuration](#configuration)
12. [Testing](#testing)
13. [Project structure](#project-structure)
14. [Extending FlowState](#extending-flowstate)
15. [Honest limitations](#honest-limitations)
16. [Roadmap](#roadmap)
17. [Brief checklist](#brief-checklist)
18. [AI assistance disclosure](#ai-assistance-disclosure)

---

## What is FlowState?

FlowState is a small, fast, **form-based automation builder**. You create a workflow with a name, a description, a trigger and an ordered list of actions. You run it against a sample note, and FlowState shows you, step by step, what went in, what came out and exactly why anything failed.

It is aimed at people who want to **understand and trust** their automations: students, creators, small teams, and anyone learning how automation platforms think. There is nothing to install beyond Node, no account to create on a third-party service, and no data leaves your browser (the optional AI generator is the single, clearly documented exception).

```
  ┌──────────┐     ┌────────┐   ┌────────────┐   ┌────────────┐   ┌─────────────┐
  │ Trigger  │ ──▶ │ Trim   │──▶│ Title Case │──▶│ Add #tags  │──▶│ Create task │
  │ (manual) │     │ spaces │   │            │   │            │   │             │
  └──────────┘     └────────┘   └────────────┘   └────────────┘   └─────────────┘
        │               │             │                │                 │
        └───────────────┴─────────────┴────────────────┴─────────────────┘
                 every step logs its input, output and status
```

---

## Why FlowState? How it compares to existing tools

Tools such as **Zapier, IFTTT, Make and n8n** are excellent when you need to connect real apps at scale. FlowState does not try to replace them. It is better at a different set of things: **being understandable, private, instant to start, and honest.**

### At a glance

| | **FlowState** | Typical cloud automation platforms (Zapier, IFTTT, Make) | Self-hosted engines (n8n and similar) |
| --- | --- | --- | --- |
| **Time to first workflow** | Seconds: open the app, click *Add example workflow* | Sign up, verify, pick a plan, connect apps | Install, host, configure credentials |
| **Backend / server needed** | **None** for the core app | Vendor cloud | You run and maintain a server |
| **Where your data lives** | **Your browser only** (LocalStorage) | Vendor servers | Your server |
| **Requires third-party accounts** | **No** | Yes, for every connected app | Yes, for every connected app |
| **Per-step input and output visible** | **Always, for every run** | Often limited to task history on paid tiers | Yes, but needs more setup to read |
| **Errors written for humans** | **Yes, and each names the exact step and the fix** | Generic or technical error codes are common | Technical, developer-oriented |
| **Stops safely on first failure** | **Yes, later steps never run** | Configurable | Configurable |
| **AI builds the workflow for you** | **Yes, and it is fenced in** (see below) | Increasingly available, often gated or paid | Available via nodes |
| **AI honesty about limits** | **Built in: lists what it could not really do** | Varies | Varies |
| **Works offline (core features)** | **Yes** | No | Depends on hosting |
| **Learning curve** | Minutes | Hours | Days |
| **Cost** | **Free and open** | Free tiers with task limits, paid beyond | Free software, you pay to host |
| **Real app integrations (email, Slack, Sheets...)** | No (by design, see [limitations](#honest-limitations)) | **Thousands** | Hundreds |

> Competitor details are summarised from general public knowledge and change over time. Check each vendor's current pricing and features before relying on this table.

### Where FlowState is genuinely better

**1. Zero-friction start.**
No sign-up wall, no credit card, no connectors to authorise. `npm install && npm run dev` and you are building. Starter templates and a one-click example workflow mean a first successful run takes under a minute.

**2. Total transparency, not a black box.**
Most automation tools tell you *that* something failed. FlowState shows you *what every step received and produced*, side by side, for every run, including the failed one. You can see how `"  behind the scenes "` became `"Behind the Scenes #video #content"` one step at a time. That makes FlowState excellent for **debugging, teaching and demoing** automation logic.

**3. Errors that tell you what to do.**
Instead of `Error 400: invalid parameter`, you get messages like:

> *Add prefix prefix text contains only spaces. Enter some visible text.*
> *Set reminder time is in the past. Pick a date and time in the future.*
> *Make URL slug needs a title with at least one letter or number, but the current title has none.*

Problems are split into **pre-run errors** (nothing executes) and **step errors** (the exact step is marked *Failed*, later steps are marked *Not run*), so you always know where to look.

**4. Privacy by architecture.**
Your workflows, tasks, run history and account live in your browser. The workflow engine makes **no network requests** and never evaluates user-supplied code. There is no vendor database holding your notes, and nothing to breach.

**5. AI that is constrained, verified and honest.**
Many AI "describe it and we build it" features will happily invent integrations that do not exist. FlowState's generator is designed the opposite way:
- The prompt is **generated from the app's own action list**, so the model can only be told about steps that really exist.
- The reply is treated as **untrusted input** and rebuilt field by field. Unknown actions are dropped, config must be text, past reminder times are corrected, and a reminder is moved before *Create task* so the due date actually reaches the task.
- It returns an **`unsupported` list**: if you ask for "save the invoice attachment," it tells you plainly that FlowState cannot touch email or files, and explains what it built instead.
- Prompt-injection is explicitly handled: instructions hidden inside the user's request are ignored.
- You **review before saving**: *Save and open*, *Edit before saving* or *Regenerate*.

**6. Safe sharing and portability.**
Export one workflow or all of them as JSON, and import them anywhere. Imports are treated as **plain data only**: known fields are copied, ids are regenerated, names are de-duplicated, and every config value must be text. You can safely import a file from a stranger.

**7. Real, tested quality.**
69 automated tests cover the engine, validators, storage, import safety, accounts, tasks, templates and the AI sanitiser. The AI path is tested with a mocked network so tests never need a key.

**8. Accessible and mobile-ready.**
Semantic landmarks, labelled controls, `aria-pressed` filters, screen-reader-only labels, keyboard-friendly dialogs and a bottom navigation bar on small screens.

**9. Small enough to read.**
About 4,400 lines including tests, in plain React with no state-management framework, no ORM and no build-time magic. The execution engine is a few hundred lines you can read in one sitting, which makes FlowState a good base for learning or extending.

### Where existing tools are better (and we say so)

- If you need to **connect real services** (Gmail, Slack, Google Sheets, webhooks), use Zapier, Make or n8n. FlowState has no integrations.
- If you need workflows to **run unattended on a schedule**, or to react to real events, you need a hosted or self-hosted engine. FlowState runs when you click Run.
- If you need **teams, shared workspaces, roles or audit logs**, a cloud platform is the right choice.

FlowState is the best place to **design, understand, test and teach** a workflow. It is not (yet) a production automation runtime.

---

## Feature overview

| Area | What you get |
| --- | --- |
| **Builder** | Name + description, trigger picker, ordered actions, per-step settings, move up/down, remove, unique-name enforcement |
| **Triggers** | Manual trigger, New sample record (built-in demo records). *Scheduled* and *Form submission* are shown as "Coming soon" |
| **Actions (11)** | Uppercase, Lowercase, Add prefix, Add suffix, Trim spaces, Title Case, Make URL slug, Add hashtags, Show notification, Set reminder, Create task |
| **Engine** | Validate first, run in order, pass each output forward, log every step, stop at first failure, summary and duration |
| **Run results** | Per-step status, input, output and error; final output; success / failed / not-run counts |
| **History** | Last 200 runs per account, newest first, success/failed filter, clear with confirmation |
| **AI Generator** | Plain-English to workflow via Google Gemini, with sanitising, sample input, explanation and an honest "unsupported" list |
| **Templates** | 6 one-click starters for Creators, Students, Work and Home |
| **My Workflows** | Search, Enabled/Disabled filter, sort (recent, name, steps), on/off switch, duplicate, export, delete with confirmation |
| **Tasks** | *Create task* action feeds **My Tasks**; add tasks by hand, due dates, overdue highlighting, done checkbox, search |
| **Import / Export** | JSON export (all or single) and safe JSON import |
| **Accounts** | Sign up, log in, keep me signed in, log out, account page, change password, export data, delete account |
| **Dashboard** | Time-aware greeting, totals, open tasks (with overdue count), recent workflows |
| **Quality** | 69 tests, accessible UI, responsive layout |

---

## Quick start

### Prerequisites
- **Node.js 18 or newer** (tests use the built-in `node --test` runner)
- npm (bundled with Node)

### Install and run

```bash
git clone <your-repo-url> flowstate
cd flowstate
npm install
npm run dev          # http://localhost:5173
```

### Other commands

```bash
npm test             # run all 69 tests (no API key needed)
npm run build        # production build into dist/
npm run preview      # serve the production build (also serves the AI endpoint)
```

### Optional: enable the AI generator

```bash
cp .env.example .env
# then edit .env and set:
# GEMINI_API_KEY=your-key-here
```

Get a free key from [Google AI Studio](https://aistudio.google.com/). Restart `npm run dev` after adding it. Everything except the AI generator works without a key.

---

## 60-second demo

1. Open the app, create an account (or log in), and click **Add example workflow** on the Dashboard. It creates *Note to Task*: `Uppercase → Add prefix "[IMPORTANT] " → Create task`.
2. Enter a note title and description, for example **"Complete project report"** / **"Finish the report before Sunday"**, and click **Run workflow**.
3. Read the step-by-step log: each step's status, input and output, then the final output including the created task.
4. **Break it on purpose.** Clear the prefix text and run again. Step 2 fails with a readable error and step 3 is marked *Not run*.
5. Open **Execution History** to see both runs, including their sample input.
6. Open **AI Generator**, paste *"After a meeting note comes in, tag it #followup, remind me tomorrow morning and create a task."* and click through the generated workflow.

---

## Features in depth

### 1. Workflow builder

*`WorkflowBuilder.jsx`, `ActionEditor.jsx`, `SampleInput.jsx`*

- **Name and description.** The name is required and must be **unique** (case-insensitive, surrounding spaces ignored). The check applies to both saving and running.
- **Trigger picker.** Choose from the available triggers; unavailable ones are visible but clearly marked.
- **Ordered actions.** Add as many steps as you like. Reorder with move up/down, remove with one click. Order in the UI is the array order that the engine runs.
- **Per-step settings.** Each action renders only the fields it needs: text inputs for prefix/suffix/hashtags/message, and a date-time picker with **quick picks** (such as *Tomorrow 9 AM*, *Friday 9 PM*) for reminders.
- **Inline help.** Every action shows a one-line description, and fields include placeholders and hints (for example, hashtags: *"Separate tags with commas or spaces. The # is added for you."*).
- **Enable / disable.** A disabled workflow cannot run, and the builder tells you why.
- **Sample input form.** A note title and optional description, or a sample record when using the record trigger.

### 2. Triggers

| Trigger | Status | Behaviour |
| --- | --- | --- |
| **Manual trigger** | Available | Starts when you click **Run workflow** |
| **New sample record** | Available | Simulates a record arriving. Pick one of three built-in records (*Project report note*, *Grocery reminder*, *Meeting follow-up*) |
| **Scheduled trigger** | Coming soon | Shown but cannot be selected to run |
| **Form submission** | Coming soon | Shown but cannot be selected to run |

Trigger and action definitions live in one shared contract file, `src/constants.js`, which the UI, the engine, the validator **and the AI prompt** all read from. Add one entry there and it appears everywhere.

### 3. Actions library

| Action | What it does | Config | Example |
| --- | --- | --- | --- |
| **Uppercase** | Converts the title to uppercase | none | `buy milk` → `BUY MILK` |
| **Lowercase** | Converts the title to lowercase | none | `Buy MILK` → `buy milk` |
| **Add prefix** | Adds text before the title | `prefix` (required) | `Report` → `[IMPORTANT] Report` |
| **Add suffix** | Adds text after the title | `suffix` (required) | `Report` → `Report (draft)` |
| **Trim spaces** | Trims both ends and collapses repeated spaces | none | `"  a   b "` → `a b` |
| **Title Case** | Capitalises each word; small words (`of`, `the`, `and`...) stay lowercase except first and last | none | `lord of the rings` → `Lord of the Rings` |
| **Make URL slug** | Lowercase, accents removed, `-` between words. Fails if no letters or numbers remain | none | `Héllo, Wörld! 2026` → `hello-world-2026` |
| **Add hashtags** | Appends hashtags. Adds `#` for you, strips symbols, **skips duplicates** (safe to re-run) | `tags` (required) | `Post` + `work, urgent` → `Post #work #urgent` |
| **Show notification** | Produces a notification message. Supports `{title}` and `{description}` placeholders | `message` (required) | `New note: {title}` |
| **Set reminder** | Sets a due date and time. Must be in the future. Place it **before** *Create task* | `remindAt` (required) | `2026-12-05T09:00` |
| **Create task** | Builds a task from the title and description and saves it to **My Tasks** after a fully successful run | none | see [Tasks](#9-tasks-and-reminders) |

Design rules every handler follows:
- **Pure**: handlers never mutate their input and always preserve the description.
- **Fail loudly**: bad config throws an `Error` with a human-readable message, which becomes that step's error.
- **Idempotent where it matters**: re-running *Add hashtags* never doubles tags.

### 4. Execution engine

*`engine/workflowEngine.js`, `actionHandlers.js`, `validator.js`*

```mermaid
flowchart TD
    A[Run workflow] --> B{Pre-run validation}
    B -- errors --> X[Return errors, nothing executes]
    B -- ok --> C[Take snapshot of input]
    C --> D[Step N: look up handler]
    D --> E{Handler exists and config valid?}
    E -- yes --> F[Log success: input and output]
    F --> G{More steps?}
    G -- yes --> D
    G -- no --> H[Status: success]
    E -- no --> I[Log failed step with error]
    I --> J[Stop: remaining steps = Not run]
    J --> K[Status: failed]
    H --> L[Save task, record history]
    K --> M[Record history, no task saved]
```

**Guarantees**
1. **Validate first.** Disabled workflow, empty or duplicate name, missing/unknown/unavailable trigger, no actions, or empty note title all stop the run *before anything executes*.
2. **Strict ordering.** Steps run exactly in the order shown.
3. **Data flows forward.** Each step receives the previous step's output.
4. **Immutable logs.** Data is `structuredClone`d at every step, so a later step can never change what an earlier log shows.
5. **Fail fast and safe.** The first failure marks the step *Failed*, stops the run, and marks the rest *Not run*.
6. **Partial progress is visible.** On failure, the last good data is returned so you can see how far the run got.
7. **No side effects on failure.** A run that fails never saves a task.
8. **Summary and timing.** `{ total, succeeded, failed, notRun }` plus `durationMs`.

**Result shape**
```js
{
  status: 'success' | 'failed',
  errors: [],                                  // pre-run problems (logs empty when present)
  input: { title, description },
  logs: [{ step, action, status, input, output, error? }],
  finalOutput,
  summary: { total, succeeded, failed, notRun },
  durationMs
}
```

### 5. Execution history

*`ExecutionHistory.jsx`, `utils/historyStorage.js`*

- Every run is recorded, **including runs that failed**, with its sample input, step logs and final output.
- Newest first, **capped at 200 runs** per account.
- Filter by **All / Success / Failed**.
- Expand any run to inspect each step.
- **Clear history** asks for confirmation first.

### 6. AI workflow generator

*`AIGenerator.jsx`, `utils/aiWorkflow.js`, `server/aiWorkflow.js`*

Describe what you want in plain English (up to 800 characters). The AI chooses the trigger, picks and orders actions, fills in their settings and writes a realistic sample input.

**Example prompts (built in)**
- *"Whenever I receive an email with an invoice, save the attachment and notify me."*
- *"When I jot down a blog idea, clean up the title, make it a URL slug and add it to my tasks."*
- *"After a meeting note comes in, tag it #followup, remind me tomorrow morning and create a task."*
- *"Turn a grocery note into lowercase, add '(shopping)' at the end and notify me."*

**What you get back**
- The generated workflow, plus a short **explanation** of how it behaves.
- A list of **unsupported** parts of your request and what happens instead.
- Any **warnings** (for example, "the reminder time was in the past, so it was set to tomorrow 9 AM").
- Three choices: **Save and open**, **Edit before saving**, **Regenerate**.

**How it stays safe and truthful**

```mermaid
sequenceDiagram
    participant U as Browser (AIGenerator)
    participant S as Vite server (server/aiWorkflow.js)
    participant G as Gemini API
    U->>S: POST /api/generate-workflow { prompt, now }
    Note over S: validates length, rate-limits, reads key from .env
    S->>G: system prompt built from constants.js + user request
    G-->>S: JSON text
    S-->>U: { text }
    Note over U: parse, then rebuild field by field
    U->>U: drop unknown actions, force text config, fix reminders, reorder
    U-->>U: show reviewable workflow
```

| Safeguard | Where | What it does |
| --- | --- | --- |
| **Key never reaches the browser** | `server/aiWorkflow.js` | The key is read only by the Vite dev/preview server and is never bundled |
| **Prompt generated from real capabilities** | `buildSystemPrompt()` | Lists only available triggers and existing actions, from `constants.js` |
| **Honest limits baked into the prompt** | system prompt | Tells the model FlowState cannot reach email, files, calendars, chat, webhooks, sheets or the internet, and requires an `unsupported` list |
| **Prompt-injection resistance** | system prompt | The user text is treated as a description only; embedded instructions are ignored |
| **Untrusted output** | `buildWorkflowFromAI()` | Unknown triggers/actions dropped and reported; config must be text; required text checked; max 10 actions |
| **Reminder correctness** | `buildWorkflowFromAI()` | Missing/past times replaced with tomorrow 9 AM; reminders moved before *Create task* |
| **Tolerant parsing** | `parseModelJson()` | Handles code fences or stray text around JSON |
| **Input limits** | server | Prompt must be 5 to 800 characters; request body max 10 KB |
| **Rate limit** | server | 12 requests per minute per process (protects your key) |
| **Timeouts and friendly errors** | server | 30 s timeout; clear messages for bad key, unknown model, quota, network, blocked content |
| **Live `.env` reload** | `resolveConfig()` | Edit `.env` without restarting the server |

> The generator is intentionally upfront: asking it to "save the invoice attachment" yields a workflow that uses the closest real steps (for example, *New sample record* → *Create task* → *Show notification*) and an `unsupported` note saying attachments are not handled.

### 7. Starter templates

*`TemplateGallery.jsx`, `templates.js`, `utils/templates.js`*

One click creates a ready-to-run workflow, opens it in the builder and **pre-fills the sample input** so you can press Run immediately.

| Template | Audience | Steps |
| --- | --- | --- |
| **Creator: queue a video** | Creator | Trim → Title Case → `#video #content` → Reminder *Friday 9 PM* → Create task |
| **Student: after-lecture note** | Student | Trim → Title Case → Prefix `Review: ` → `#lecture #study` → Reminder *Tomorrow 9 AM* → Create task |
| **Meeting follow-up** | Work | Prefix `[Meeting] ` → Notification → Reminder *Tomorrow 9 AM* → Create task |
| **Grocery reminder** | Home | Trim → Title Case → `#shopping` → Create task |
| **Blog post: URL slug** | Creator | Trim → Make URL slug → Notification |
| **Social post helper** | Creator | Trim → Title Case → `#tutorial #learning #coding` → Notification |

Templates are plain data. A template's reminder is a **named quick pick** (not a fixed date), so a reminder created from a template is always in the future. The name is made unique automatically if you use the same template twice.

### 8. My Workflows (manage and organise)

*`WorkflowList.jsx`*

- **Search** by name or description.
- **Filter** by All / Enabled / Disabled.
- **Sort** by most recent, name, or number of steps.
- **On/off switch** per workflow.
- **Duplicate** creates a copy with fresh ids and a unique `(copy)` name.
- **Export** a single workflow as JSON.
- **Delete** with a confirmation dialog. Past runs stay in history.

### 9. Tasks and reminders

*`TaskList.jsx`, `utils/taskStorage.js`, `utils/reminder.js`*

- The **Create task** action saves a task to **My Tasks** only after a *fully successful* run.
- Put **Set reminder** before **Create task** and the task shows a **due date**, which turns **red when overdue**.
- **Add tasks by hand**, with an optional due date.
- Mark tasks **done** with a checkbox, and **search** tasks.
- The Dashboard shows **Open tasks** and how many are overdue.
- Reminder **quick picks** (*Tomorrow 9 AM*, *Friday 9 PM*, etc.) always resolve to a future time.

> Reminders are stored and displayed but **nothing fires an alert** at the due time. See [limitations](#honest-limitations).

### 10. Import and export

- **Export all** and **per-workflow export** produce JSON: `{ "app": "FlowState", "version": 1, "workflows": [...] }`.
- **Import JSON** accepts that format, a bare array, or a single workflow object.
- Import is **safe by design**: only known fields are copied; ids are regenerated; names are made unique; `config` values must be text; items missing a name or actions list are **skipped with a message** rather than failing the whole file. Unknown action types are kept so the engine can report them clearly at run time.
- The **Account page** can export *all* of your data (workflows, tasks, history).

### 11. Accounts (login and signup)

*`AuthScreen.jsx`, `AccountPage.jsx`, `utils/auth.js`*

- **Sign up** with name, email and password: 8+ characters with a letter and a number, a **strength meter** and show/hide toggle.
- **Log in** with a **"keep me signed in"** option; **log out** from the sidebar (or top bar on mobile).
- **Per-account data.** Each account has its own workflows, tasks and history under `flowstate.u.<id>.*` keys. The first account created **adopts** any workflows saved before accounts existed.
- **Account page**: edit your name, change your password, export your data, or delete the account (requires your password).
- **Password handling**: never stored; only a **salted PBKDF2-SHA256** hash via the Web Crypto API.
- **Brute-force protection**: five wrong attempts lock that email for 30 seconds.

> No backend means accounts exist **only in this browser**. See [limitations](#honest-limitations).

### 12. Dashboard

*`Dashboard.jsx`*

- Time-of-day greeting using your first name.
- Totals: **total workflows**, **successful runs**, **failed runs** and **open tasks** (with an overdue count).
- **Recent workflows** list for quick access.
- Shortcuts: **Add example workflow** and **Generate with AI**.

### 13. Accessibility and responsive design

- Landmark navigation (`aria-label="Main"`), labelled icon buttons, `aria-pressed` toggle filters, screen-reader-only labels for search and sort inputs, decorative icons hidden with `aria-hidden`.
- Confirmation dialogs for destructive actions (delete workflow, clear history, delete account).
- Desktop sidebar that becomes a **bottom navigation bar** on mobile, with touch-friendly target sizes.
- Tailwind CSS design tokens for consistent spacing, colour and form fields.

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[React components] --> App[App.jsx state and routing]
        App --> Engine[engine/: validator, handlers, runner]
        App --> Store[utils/: storage, history, tasks, auth]
        Store --> LS[(LocalStorage)]
        UI --> AIc[utils/aiWorkflow.js: sanitiser]
    end
    subgraph "Vite dev / preview server"
        AIs[server/aiWorkflow.js]
    end
    AIc -- POST /api/generate-workflow --> AIs
    AIs -- key from .env --> Gemini[(Gemini API)]
    Const[[src/constants.js: shared contract]] -.-> UI
    Const -.-> Engine
    Const -.-> AIs
```

**Principles**
- **One shared contract.** `constants.js` defines storage keys, triggers, action types, fields and sample records. The UI, engine, validator and AI prompt all derive from it.
- **Pure engine, impure edges.** The engine is plain functions with no DOM or storage access, so it is trivially testable. Persistence happens in the caller.
- **Per-user key scoping.** `scopedKey()` rewrites `flowstate.workflows` to `flowstate.u.<id>.workflows` once a user is active.
- **Trust nothing external.** Imports and AI output are both sanitised through the same known-fields discipline.
- **No runtime dependencies beyond React and Lucide icons.**

---

## Data model

```js
Workflow {
  id, name, description,
  trigger,                 // 'manual' | 'newRecord'
  enabled,                 // false blocks running
  actions: [{ id, type, config }],   // array order = run order
  createdAt, updatedAt
}

Run {
  id, workflowId, workflowName, executedAt, status,
  successCount, failedCount, notRunCount, durationMs,
  input, logs, finalOutput
}

Task {
  id, title, description, status, createdAt, dueAt?
}
```

**Storage keys** (LocalStorage; with an account, `flowstate.` becomes `flowstate.u.<id>.`)

| Key | Contents |
| --- | --- |
| `flowstate.workflows` | Saved workflows |
| `flowstate.executionHistory` | Run history (max 200) |
| `flowstate.tasks` | Tasks |
| `flowstate.users` | Accounts (hashed passwords only) |
| `flowstate.session` | Who is signed in |

---

## Error handling

**Before running** (nothing executes, no logs are produced)
- Empty or duplicate workflow name
- Workflow is disabled
- Missing, unknown or unavailable trigger
- No actions
- Missing note title, or a non-text description

**During a step** (that step is *Failed*, later steps are *Not run*, no task is saved)
- Unsupported action type
- Empty or whitespace-only prefix, suffix, hashtags or notification message
- Slug requested for a title with no letters or numbers
- Missing, unreadable or past reminder time
- Create task with an empty title
- Any unexpected runtime error

Every message states **what is wrong and how to fix it**.

---

## Security and privacy

- **Sandboxed execution.** Only the 11 built-in actions exist. The app **never evaluates user-supplied code** (no `eval`, no `Function`, no dynamic imports of user data).
- **No browser network calls from workflows.** The only external call in the whole project is the optional AI request, made by the **server** process.
- **API key isolation.** The Gemini key lives in `.env` (git-ignored), is read server-side, and is never bundled into client code.
- **Safe imports.** Treated as data: known fields only, regenerated ids, text-only config.
- **Hardened AI boundary.** Output rebuilt from a whitelist; prompt-injection instruction in the system prompt; request size, length and rate limits.
- **Password hygiene.** Salted PBKDF2-SHA256 via Web Crypto, never stored in plain text, lockout after repeated failures.
- **Destructive actions confirmed.** Delete workflow, clear history, delete account.

> **Important:** never commit your real `.env`. `.gitignore` already excludes it, but if you shared an archive that contained a real key, **rotate that key** in Google AI Studio.

---

## Configuration

Environment variables (read from the real environment first, then from `.env`):

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | For AI only | none | Google Gemini API key (`GOOGLE_API_KEY` also accepted) |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Model used by the generator |
| `GEMINI_BASE_URL` | No | `https://generativelanguage.googleapis.com/v1beta` | Override for proxies or testing |

The `.env` parser is deliberately forgiving: `export GEMINI_API_KEY="..."`, quoted values, comments and even a loosely written `Gemini API Key=...` line are understood.

**Deploying:** the app itself is static, so `dist/` can go to any static host. The **AI generator needs the `/api/generate-workflow` endpoint**, which only exists in `npm run dev` and `npm run preview`. For a public deployment, port `server/aiWorkflow.js` (`generateText`) to a serverless function or small backend. A static-only host will simply show a clear error on the AI page.

---

## Testing

```bash
npm test
```

**69 tests, zero external dependencies, no API key required.**

| Suite | Covers |
| --- | --- |
| `engine.test.mjs` | Validation, step ordering, data flow, failure stop, immutability, every action's edge cases, import/export safety |
| `ai.test.mjs` | `.env` parsing, prompt construction, JSON extraction, output sanitising, reminder fixing and reordering, HTTP/timeout error mapping, rate limit (network is mocked) |
| `auth.test.mjs` | Sign up, login, password rules, lockout, per-user data scoping |
| `tasks.test.mjs` | Task creation, due dates, completion, search, overdue logic |
| `templates.test.mjs` | Every template builds a valid, runnable workflow with a future reminder |

---

## Project structure

```
flowstate/
├── index.html
├── package.json
├── vite.config.js            # registers the AI endpoint plugin
├── tailwind.config.js
├── postcss.config.js
├── .env.example              # copy to .env and add your key
├── server/
│   └── aiWorkflow.js         # AI endpoint: prompt, Gemini call, rate limit, Vite plugin
├── src/
│   ├── main.jsx              # entry point
│   ├── App.jsx               # app state, routing, auth gate
│   ├── constants.js          # SHARED CONTRACT: keys, triggers, actions, sample records
│   ├── templates.js          # starter templates (plain data)
│   ├── index.css             # Tailwind layers and design tokens
│   ├── components/
│   │   ├── AuthScreen.jsx        AccountPage.jsx      Sidebar.jsx
│   │   ├── Dashboard.jsx         WorkflowList.jsx     WorkflowBuilder.jsx
│   │   ├── ActionEditor.jsx      SampleInput.jsx      ExecutionResults.jsx
│   │   ├── ExecutionHistory.jsx  TaskList.jsx         TemplateGallery.jsx
│   │   └── AIGenerator.jsx
│   ├── engine/
│   │   ├── workflowEngine.js     # runWorkflow(): the runner
│   │   ├── actionHandlers.js     # one pure function per action
│   │   └── validator.js          # pre-run checks
│   └── utils/
│       ├── auth.js  storage.js  historyStorage.js  taskStorage.js
│       ├── templates.js  reminder.js  aiWorkflow.js  format.js
└── tests/                    # node --test suites
```

---

## Extending FlowState

### Add a new action

1. **Declare it** in `src/constants.js`:
   ```js
   {
     type: 'addEmoji',
     label: 'Add emoji',
     description: 'Adds an emoji before the title.',
     fields: [{ key: 'emoji', label: 'Emoji', placeholder: '🔥' }],
   }
   ```
2. **Implement it** in `src/engine/actionHandlers.js`:
   ```js
   addEmoji: (data, config) => {
     requireTitle(data, 'Add emoji');
     const emoji = requireText(config, 'emoji', 'Add emoji', 'an emoji');
     return { ...data, title: `${emoji} ${data.title}` };
   },
   ```
3. **Add a test** in `tests/engine.test.mjs`.

That is all. The builder UI, validation, run logs, import safety **and the AI generator's prompt** pick it up automatically, because they all read `constants.js`.

### Add a new trigger
Add an entry with `available: true` to `TRIGGERS` in `constants.js`, and handle any trigger-specific input in `SampleInput.jsx`.

### Add a template
Append a plain object to `TEMPLATES` in `src/templates.js`. Use `remind: 'Tomorrow 9 AM'` rather than a fixed date.

---

## Honest limitations

FlowState prefers telling you the truth to looking more capable than it is.

- **Notifications are simulated.** *Show notification* produces an object in the step output; no real notification is sent.
- **Reminders do not fire.** A due date is stored and shown on the task, but nothing is scheduled.
- **Triggers are simulated.** *New sample record* uses built-in demo records; nothing listens for real events. *Scheduled* and *Form submission* are not implemented.
- **No integrations.** No email, files, attachments, calendars, chat apps, webhooks or spreadsheets. The AI generator says so and maps requests to the closest built-in steps.
- **No branching or canvas.** Workflows are linear and form-based (by design), with no drag-and-drop canvas or conditional branches.
- **Local-only accounts.** With no backend, accounts and data live in one browser: no sync across devices, **no password reset**, and it separates people on a shared computer rather than providing real server security.
- **History is capped** at 200 runs per account.
- **AI needs a server.** The generator works under `npm run dev` / `npm run preview`, and needs the endpoint ported for static hosting.

---

## Roadmap

- [ ] Real **Scheduled** trigger (with a service worker or backend scheduler)
- [ ] **Form submission** trigger
- [ ] **Conditional branches** (if / else) and a visual **node canvas**
- [ ] Real **notifications** (Web Notifications API) and reminder alerts
- [ ] **Webhook** and **HTTP request** actions behind an allow-list
- [ ] Cloud sync and a real backend for accounts, with password reset
- [ ] Drag-and-drop step reordering
- [ ] Serverless adapter for the AI endpoint (Vercel / Netlify / Cloudflare)
- [ ] Undo/redo in the builder, run comparison view

---

## Brief checklist

| Brief requirement | Where it lives |
| --- | --- |
| Create a workflow with a name **and description** | `WorkflowBuilder.jsx` |
| Choose a trigger from a small set | Manual trigger, New sample record |
| One or more actions (format text, create task, show notification) | 11 actions, see [Actions library](#3-actions-library) |
| Run against sample input | `SampleInput.jsx`, built-in sample records |
| Step-by-step results and errors | `ExecutionResults.jsx`, `ExecutionHistory.jsx` |
| Create and save a workflow | LocalStorage, key `flowstate.workflows` |
| Invalid configuration shown clearly | Pre-run errors and per-step failures |
| Starter templates (one click) | `TemplateGallery.jsx`, `src/templates.js` |
| Stretch: export / import JSON | **Export all**, per-workflow export, **Import JSON** |
| Stretch: AI workflow generation | `AIGenerator.jsx`, `utils/aiWorkflow.js`, `server/aiWorkflow.js` |
| Stretch: node canvas, conditional branches | Not built (form-based UI by design) |
| Bonus: accounts, tasks, reminders, dashboard | See sections 9, 11 and 12 |

---

## AI assistance disclosure

This project was developed with assistance from Claude (Anthropic) for code generation and review. Edit this section if your event rules require different wording.

---

<div align="center">

**FlowState**: design it, run it, see exactly what happened.

</div>
