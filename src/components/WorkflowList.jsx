import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { getActionMeta, getTriggerMeta } from '../constants.js';
import { formatDate } from '../utils/format.js';

export default function WorkflowList({ workflows, onCreate, onEdit, onDelete }) {
  const [pendingDelete, setPendingDelete] = useState(null);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">My workflows</h1>
          <p className="mt-1 text-muted">{workflows.length} saved</p>
        </div>
        <button className="btn-primary" onClick={onCreate}>
          <Plus size={18} aria-hidden="true" /> Create new workflow
        </button>
      </div>

      {workflows.length === 0 ? (
        <div className="card px-6 py-10 text-center">
          <p className="font-display text-lg font-bold">Nothing saved yet</p>
          <p className="mt-1 text-muted">Workflows you save will show up here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {workflows.map((w) => (
            <li key={w.id} className="card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold">{w.name}</p>
                <p className="text-sm text-muted">
                  {getTriggerMeta(w.trigger)?.label ?? 'No trigger'} · Updated{' '}
                  {formatDate(w.updatedAt || w.createdAt)}
                </p>
                <p className="mt-1 text-sm">
                  {w.actions.length === 0
                    ? <span className="text-muted">No actions yet</span>
                    : w.actions.map((a) => getActionMeta(a.type)?.label ?? a.type).join('  →  ')}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary" onClick={() => onEdit(w.id)}>
                  <Pencil size={16} aria-hidden="true" /> Edit
                </button>
                <button
                  className="btn-secondary text-bad"
                  onClick={() => setPendingDelete(w)}
                  aria-label={`Delete ${w.name}`}
                >
                  <Trash2 size={16} aria-hidden="true" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pendingDelete && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-ink/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="card w-full max-w-sm p-6">
            <h2 id="delete-title" className="text-xl font-bold">Delete this workflow?</h2>
            <p className="mt-2 text-muted">
              "{pendingDelete.name}" will be removed permanently. Past runs stay in Execution History.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setPendingDelete(null)}>Keep workflow</button>
              <button
                className="btn-danger"
                onClick={() => {
                  onDelete(pendingDelete.id);
                  setPendingDelete(null);
                }}
              >
                Delete workflow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
