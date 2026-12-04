import { useState } from 'react';
import { Trash2, ListChecks, CalendarClock } from 'lucide-react';
import { formatDateTime } from '../utils/format.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'To do' },
  { id: 'done', label: 'Done' },
];

export default function TaskList({ tasks, onToggle, onDelete, onClearDone }) {
  const [filter, setFilter] = useState('all');
  const openCount = tasks.filter((t) => !t.done).length;
  const doneCount = tasks.length - openCount;
  const shown = tasks.filter((t) => (filter === 'all' ? true : filter === 'done' ? t.done : !t.done));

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

      {tasks.length === 0 ? (
        <div className="card flex flex-col items-center p-10 text-center">
          <ListChecks size={32} className="text-muted" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold">No tasks yet</h2>
          <p className="mt-1 max-w-md text-muted">
            Run a workflow that has a <span className="font-semibold">Create task</span> step and the
            task will show up here.
          </p>
        </div>
      ) : (
        <>
          <div role="group" aria-label="Filter tasks" className="mb-4 flex gap-2">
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
