import { useState } from 'react';
import { X } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './components/Dashboard.jsx';
import WorkflowList from './components/WorkflowList.jsx';
import WorkflowBuilder from './components/WorkflowBuilder.jsx';
import ExecutionHistory from './components/ExecutionHistory.jsx';
import TaskList from './components/TaskList.jsx';
import TemplateGallery from './components/TemplateGallery.jsx';
import AccountPage from './components/AccountPage.jsx';
import AIGenerator from './components/AIGenerator.jsx';
import {
  loadWorkflows, saveWorkflows, upsertWorkflow, removeWorkflow, duplicateWorkflow, createEmptyWorkflow, createExampleWorkflow,
} from './utils/storage.js';
import { createWorkflowFromTemplate } from './utils/templates.js';
import { loadTasks, saveTasks, tasksFromResult, addTasks, toggleTask, removeTask, clearCompletedTasks } from './utils/taskStorage.js';
import { loadHistory, addExecutionRecord, clearHistory } from './utils/historyStorage.js';

export default function App({ user, welcome, onDismissWelcome, onUserChange, onLogout }) {
  const [workflows, setWorkflows] = useState(loadWorkflows);
  const [history, setHistory] = useState(loadHistory);
  const [tasks, setTasks] = useState(loadTasks);
  const [view, setView] = useState('dashboard'); // dashboard | workflows | builder | history | tasks | templates | ai | account
  const [draft, setDraft] = useState(null); // workflow handed to the builder
  const [draftSample, setDraftSample] = useState(null); // optional sample input for the builder (from a template)
  const [storageFailed, setStorageFailed] = useState(false);

  const persistTasks = (next) => {
    setTasks(next);
    if (!saveTasks(next)) setStorageFailed(true);
  };

  // A finished run adds the tasks its Create task steps produced.
  const handleRunComplete = (wf, result) => {
    setHistory(addExecutionRecord(wf, result));
    const created = tasksFromResult(wf, result);
    if (created.length) persistTasks(addTasks(tasks, created));
  };

  const persist = (next) => {
    setWorkflows(next);
    setStorageFailed(!saveWorkflows(next));
  };

  const openNew = () => { setDraft(createEmptyWorkflow()); setDraftSample(null); setView('builder'); };
  const openEdit = (id) => {
    const wf = workflows.find((w) => w.id === id);
    if (!wf) return;
    setDraft(structuredClone(wf));
    setDraftSample(null);
    setView('builder');
  };

  const addExample = () => {
    const wf = createExampleWorkflow(workflows);
    persist(upsertWorkflow(workflows, wf));
    setDraft(structuredClone(wf));
    setDraftSample(null);
    setView('builder');
  };

  // One click: build the workflow from the template, save it, open it with sample input ready.
  const useTemplate = (template) => {
    const wf = createWorkflowFromTemplate(template, workflows);
    persist(upsertWorkflow(workflows, wf));
    setDraft(structuredClone(wf));
    setDraftSample({ ...template.sample });
    setView('builder');
  };

  // AI Workflow Generator: `result` is { workflow, sample } from utils/aiWorkflow.js.
  // Save and open persists it first; Edit before saving hands it to the builder as an unsaved draft.
  const openGenerated = (result, saveFirst) => {
    if (saveFirst) persist(upsertWorkflow(workflows, result.workflow));
    setDraft(structuredClone(result.workflow));
    setDraftSample({ ...result.sample });
    setView('builder');
  };

  const handleDuplicate = (id) => {
    const copy = duplicateWorkflow(workflows, id);
    if (copy) persist(upsertWorkflow(workflows, copy));
  };

  const importWorkflows = (imported) => {
    let next = workflows;
    imported.forEach((w) => { next = upsertWorkflow(next, w); });
    persist(next);
  };

  const handleNavigate = (id) => {
    if (id === 'create') openNew();
    else setView(id);
  };

  const isNewDraft = view === 'builder' && draft && !workflows.some((w) => w.id === draft.id);
  const activeNav = view === 'builder' ? (isNewDraft ? 'create' : 'workflows') : view;

  return (
    <div className="flex min-h-screen">
      <Sidebar active={activeNav} onNavigate={handleNavigate} user={user} onLogout={onLogout} />
      <main className="min-w-0 flex-1 px-4 pb-28 pt-20 sm:px-8 md:pb-10 md:pt-10">
        {storageFailed && (
          <div role="alert" className="mx-auto mb-4 max-w-4xl rounded-md border border-bad bg-bad-soft px-4 py-3 text-sm text-bad">
            Your browser blocked saving. Workflows will be lost when you close this tab. Check that
            storage is allowed for this site (private browsing can block it).
          </div>
        )}

        {welcome && (
          <div role="status" className="mx-auto mb-4 flex max-w-4xl items-start justify-between gap-3 rounded-md bg-flow-soft px-4 py-3 text-sm text-flow-dark">
            <p>
              Welcome to FlowState, {user.name.split(' ')[0]}!
              {welcome.adopted && ' The workflows you had saved in this browser were moved into your new account.'}
            </p>
            <button onClick={onDismissWelcome} aria-label="Dismiss" className="shrink-0 rounded p-0.5 hover:bg-white/60">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {view === 'dashboard' && (
          <Dashboard
            user={user}
            tasks={tasks}
            onTasks={() => setView('tasks')}
            workflows={workflows}
            history={history}
            onCreate={openNew}
            onEdit={openEdit}
            onViewAll={() => setView('workflows')}
            onAddExample={addExample}
            onTemplates={() => setView('templates')}
            onAI={() => setView('ai')}
          />
        )}

        {view === 'workflows' && (
          <WorkflowList
            workflows={workflows}
            onCreate={openNew}
            onEdit={openEdit}
            onDelete={(id) => persist(removeWorkflow(workflows, id))}
            onDuplicate={handleDuplicate}
            onImport={importWorkflows}
            onAddExample={addExample}
            onToggleEnabled={(id) => {
              const wf = workflows.find((w) => w.id === id);
              if (wf) persist(upsertWorkflow(workflows, { ...wf, enabled: wf.enabled === false }));
            }}
          />
        )}

        {view === 'builder' && draft && (
          <WorkflowBuilder
            key={draft.id}
            initial={draft}
            initialSample={draftSample}
            workflows={workflows}
            onSave={(wf) => persist(upsertWorkflow(workflows, wf))}
            onRunComplete={handleRunComplete}
            onBack={() => setView('workflows')}
          />
        )}

        {view === 'templates' && <TemplateGallery onUse={useTemplate} />}

        {view === 'ai' && (
          <AIGenerator
            workflows={workflows}
            onSave={(r) => openGenerated(r, true)}
            onEditFirst={(r) => openGenerated(r, false)}
          />
        )}

        {view === 'tasks' && (
          <TaskList
            tasks={tasks}
            onToggle={(id) => persistTasks(toggleTask(tasks, id))}
            onDelete={(id) => persistTasks(removeTask(tasks, id))}
            onClearDone={() => persistTasks(clearCompletedTasks(tasks))}
            onAdd={(task) => persistTasks(addTasks(tasks, [task]))}
          />
        )}

        {view === 'account' && (
          <AccountPage
            user={user}
            workflows={workflows}
            history={history}
            tasks={tasks}
            onUserChange={onUserChange}
            onLogout={onLogout}
            onDeleted={onLogout}
          />
        )}

        {view === 'history' && (
          <ExecutionHistory history={history} onClear={() => setHistory(clearHistory())} />
        )}
      </main>
    </div>
  );
}
