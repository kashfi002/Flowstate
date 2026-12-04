import { Plus, ChevronRight, LayoutTemplate, Sparkles } from 'lucide-react';
import { formatDate } from '../utils/format.js';

function Stat({ label, value, tone }) {
  const color = tone === 'ok' ? 'text-ok' : tone === 'bad' ? 'text-bad' : 'text-ink';
  return (
    <div className="flex-1 px-5 py-4">
      <div className={`font-display text-4xl font-bold ${color}`}>{value}</div>
      <div className="mt-1 text-sm text-muted">{label}</div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Dashboard({ user, tasks = [], onTasks, workflows, history, onCreate, onEdit, onViewAll, onAddExample, onTemplates, onAI }) {
  const succeeded = history.filter((h) => h.status === 'success').length;
  const failed = history.filter((h) => h.status === 'failed').length;
  const openTasks = tasks.filter((t) => !t.done);
  const overdue = openTasks.filter((t) => t.dueAt && new Date(t.dueAt) < new Date()).length;
  const recent = [...workflows]
    .sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''))
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{user ? `${greeting()}, ${user.name.split(' ')[0]}` : 'Dashboard'}</h1>
          <p className="mt-1 text-muted">Build a process once, then run it whenever you need it.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onAI && (
            <button className="btn-primary" onClick={onAI}>
              <Sparkles size={16} aria-hidden="true" /> Generate with AI
            </button>
          )}
          <button className="btn-secondary" onClick={onTemplates}>
            <LayoutTemplate size={16} aria-hidden="true" /> Start from a template
          </button>
          <button className="btn-secondary" onClick={onCreate}>
            <Plus size={18} aria-hidden="true" /> Create new workflow
          </button>
        </div>
      </div>

      <section aria-label="Totals" className="card mb-8 flex flex-col divide-y divide-line sm:flex-row sm:divide-x sm:divide-y-0">
        <Stat label="Total workflows" value={workflows.length} />
        <Stat label="Successful runs" value={succeeded} tone="ok" />
        <Stat label="Failed runs" value={failed} tone={failed ? 'bad' : undefined} />
        <Stat label={overdue ? `Open tasks (${overdue} overdue)` : 'Open tasks'} value={openTasks.length} tone={overdue ? 'bad' : undefined} />
      </section>

      {openTasks.length > 0 && onTasks && (
        <button onClick={onTasks} className="mb-8 text-sm font-semibold text-flow hover:underline">
          View my {openTasks.length} open {openTasks.length === 1 ? 'task' : 'tasks'}
        </button>
      )}

      <section aria-labelledby="recent-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-heading" className="text-xl font-bold">Recent workflows</h2>
          {workflows.length > 0 && (
            <button className="text-sm font-semibold text-flow hover:underline" onClick={onViewAll}>
              View all workflows
            </button>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="card px-6 py-10 text-center">
            <p className="font-display text-lg font-bold">No workflows yet</p>
            <p className="mx-auto mt-1 max-w-sm text-muted">
              Create one to pick a trigger, chain a few actions, and try it with sample input.
            </p>
            <button className="btn-primary mt-5" onClick={onCreate}>
              <Plus size={18} aria-hidden="true" /> Create your first workflow
            </button>
            <button className="btn-secondary ml-2 mt-5" onClick={onAddExample}>
              Add example workflow
            </button>
          </div>
        ) : (
          <ul className="card divide-y divide-line">
            {recent.map((w) => (
              <li key={w.id}>
                <button
                  onClick={() => onEdit(w.id)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-paper"
                >
                  <span>
                    <span className="block font-semibold">{w.name}</span>
                    {w.description && <span className="block text-sm">{w.description}</span>}
                    <span className="block text-sm text-muted">
                      {w.actions.length} {w.actions.length === 1 ? 'action' : 'actions'} · updated{' '}
                      {formatDate(w.updatedAt || w.createdAt)}
                    </span>
                  </span>
                  <ChevronRight size={18} className="text-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
