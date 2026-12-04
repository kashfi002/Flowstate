import { useState } from 'react';
import { Trash2, ListChecks, CalendarClock, Plus, Search } from 'lucide-react';
import { createManualTask } from '../utils/taskStorage.js';
import { formatDateTime } from '../utils/format.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'To do' },
  { id: 'done', label: 'Done' },
];

export default function TaskList({ tasks, onToggle, onDelete, onClearDone, onAdd }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ title: '', description: '', dueAt: '' });
  const [formError, setFormError] = useState('');

  const addTask = (e) => {
    e.preventDefault();
    const r = createManualTask(form);
    if (r.error) return setFormError(r.error);
    onAdd(r.task);
    setForm({ title: '', description: '', dueAt: '' });
    setFormError('');
  };
  const openCount = tasks.filter((t) => !t.done).length;
  const doneCount = tasks.length - openCount;
  const q = query.trim().toLowerCase();
  const shown = tasks
    .filter((t) => (filter === 'all' ? true : filter === 'done' ? t.done : !t.done))
    .filter((t) => !q || `${t.title} ${t.description} ${t.workflowName}`.toLowerCase().includes(q));

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">My tasks</h1>
          <p className="mt-1 text-muted">{openCount} to do · {doneCount} done</p>
        </div>
        {doneCount > 0 && (
          <button className="btn-secondary" onClick={onClearDone}>
            <Trash2 size={16} aria-hidden="true" /> Clear completed
          </button>
        )}
      </div>

      <form onSubmit={addTask} className="card mb-6 space-y-3 p-4" aria-label="Add a task">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="new-task-title" className="sr-only">Task title</label>
            <input
              id="new-task-title"
              className={`field ${formError ? 'field-error' : ''}`}
              placeholder="Add a task..."
              value={form.title}
              onChange={(e) => { setForm({ ...form, title: e.target.value }); setFormError(''); }}
            />
          </div>
          <div>
            <label htmlFor="new-task-due" className="sr-only">Due date and time</label>
            <input
              id="new-task-due"
              type="datetime-local"
              className="field"
              value={form.dueAt}
              onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary"><Plus size={16} aria-hidden="true" /> Add</button>
        </div>
        {formError && <p role="alert" className="text-sm text-bad">{formError}</p>}
      </form>

      {tasks.length === 0 ? (
        <div className="card flex flex-col items-center p-10 text-center">
          <ListChecks size={32} className="text-muted" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold">No tasks yet</h2>
          <p className="mt-1 max-w-md text-muted">
            Add one above, or run a workflow that has a <span className="font-semibold">Create task</span> step
            and the task will show up here.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <label htmlFor="task-search" className="sr-only">Search tasks</label>
            <input id="task-search" className="field pl-9" placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div role="group" aria-label="Filter tasks" className="flex gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                  filter === f.id
                    ? 'border-flow bg-flow text-white'
                    : 'border-line bg-white text-muted hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          </div>

          {shown.length === 0 ? (
            <p className="card p-6 text-center text-muted">Nothing in this view.</p>
          ) : (
            <ul className="space-y-3">
              {shown.map((t) => (
                <li key={t.id} className="card flex items-start gap-3 p-4">
                  <input
                    type="checkbox"
                    id={`task-${t.id}`}
                    checked={t.done}
                    onChange={() => onToggle(t.id)}
                    className="mt-1 h-5 w-5 shrink-0 accent-flow"
                  />
                  <label htmlFor={`task-${t.id}`} className="min-w-0 flex-1 cursor-pointer">
                    <span className={`block break-words font-semibold ${t.done ? 'text-muted line-through' : ''}`}>
                      {t.title}
                    </span>
                    {t.description && (
                      <span className={`mt-0.5 block break-words text-sm ${t.done ? 'text-muted line-through' : 'text-muted'}`}>
                        {t.description}
                      </span>
                    )}
                    {t.dueAt && (
                      <span
                        className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          !t.done && new Date(t.dueAt) < new Date() ? 'bg-bad-soft text-bad' : 'bg-flow-soft text-flow-dark'
                        }`}
                      >
                        <CalendarClock size={13} aria-hidden="true" />
                        {!t.done && new Date(t.dueAt) < new Date() ? 'Overdue · ' : 'Due '}
                        {formatDateTime(t.dueAt)}
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-muted">
                      {t.workflowName ? `From ${t.workflowName} · ` : ''}
                      {t.done && t.completedAt
                        ? `Done ${formatDateTime(t.completedAt)}`
                        : `Created ${formatDateTime(t.createdAt)}`}
                    </span>
                  </label>
                  <button
                    onClick={() => onDelete(t.id)}
                    aria-label={`Delete task ${t.title}`}
                    className="rounded-md p-2 text-muted hover:bg-bad-soft hover:text-bad"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
