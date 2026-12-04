import { useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Download, Upload, Copy } from 'lucide-react';
import { getActionMeta, getTriggerMeta } from '../constants.js';
import { formatDate } from '../utils/format.js';
import { exportWorkflowsJson, parseImportedWorkflows } from '../utils/storage.js';

function downloadJson(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function WorkflowList({ workflows, onCreate, onEdit, onDelete, onDuplicate, onImport, onAddExample }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const [importMsg, setImportMsg] = useState(null); // { type: 'ok' | 'error', text }
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const { workflows: imported, skipped, error } = parseImportedWorkflows(text, workflows);
      if (error) {
        setImportMsg({ type: 'error', text: error });
        return;
      }
      onImport(imported);
      const skippedNote = skipped.length ? ` ${skipped.length} skipped.` : '';
      setImportMsg({
        type: 'ok',
        text: `Imported ${imported.length} ${imported.length === 1 ? 'workflow' : 'workflows'}.${skippedNote}`,
      });
    } catch {
      setImportMsg({ type: 'error', text: 'Could not read that file.' });
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">My workflows</h1>
          <p className="mt-1 text-muted">{workflows.length} saved</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleFile} />
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
            <Upload size={16} aria-hidden="true" /> Import JSON
          </button>
          <button
            className="btn-secondary"
            disabled={workflows.length === 0}
            onClick={() => downloadJson('flowstate-workflows.json', exportWorkflowsJson(workflows))}
          >
            <Download size={16} aria-hidden="true" /> Export all
          </button>
          <button className="btn-primary" onClick={onCreate}>
            <Plus size={18} aria-hidden="true" /> Create new workflow
          </button>
        </div>
      </div>

      {importMsg && (
        <p
          role={importMsg.type === 'error' ? 'alert' : 'status'}
          className={`mb-4 rounded-md px-4 py-3 text-sm ${
            importMsg.type === 'error' ? 'border border-bad bg-bad-soft text-bad' : 'bg-ok-soft text-ok'
          }`}
        >
          {importMsg.text}
        </p>
      )}

      {workflows.length === 0 ? (
        <div className="card px-6 py-10 text-center">
          <p className="font-display text-lg font-bold">Nothing saved yet</p>
          <p className="mt-1 text-muted">Workflows you save will show up here.</p>
          <button className="btn-secondary mt-5" onClick={onAddExample}>Add example workflow</button>
        </div>
      ) : (
        <ul className="space-y-3">
          {workflows.map((w) => (
            <li key={w.id} className="card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-display text-lg font-bold">
                  <span className="truncate">{w.name}</span>
                  {w.enabled === false && (
                    <span className="rounded-full bg-paper px-2 py-0.5 font-sans text-xs font-semibold text-muted">Disabled</span>
                  )}
                </p>
                {w.description && <p className="text-sm">{w.description}</p>}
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
                  className="icon-btn !h-10 !w-10"
                  onClick={() => onDuplicate(w.id)}
                  aria-label={`Duplicate ${w.name}`}
                  title="Duplicate"
                >
                  <Copy size={16} aria-hidden="true" />
                </button>
                <button
                  className="icon-btn !h-10 !w-10"
                  onClick={() => downloadJson(`${w.name.replace(/[^\w-]+/g, '_')}.json`, exportWorkflowsJson([w]))}
                  aria-label={`Export ${w.name} as JSON`}
                  title="Export as JSON"
                >
                  <Download size={16} aria-hidden="true" />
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
