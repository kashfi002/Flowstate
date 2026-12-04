// Basic history view so the navigation item works end to end.
// Developer B owns history; this can be replaced or extended.
import { useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { formatDateTime } from '../utils/format.js';
import ExecutionResults, { StatusBadge } from './ExecutionResults.jsx';

export default function ExecutionHistory({ history, onClear }) {
  const [openId, setOpenId] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [filter, setFilter] = useState('all'); // all | success | failed
  const shown = filter === 'all' ? history : history.filter((h) => h.status === filter);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Execution history</h1>
          <p className="mt-1 text-muted">{history.length} recorded {history.length === 1 ? 'run' : 'runs'}</p>
        </div>
        {history.length > 0 &&
          (confirming ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted">Clear all history?</span>
              <button className="btn-secondary" onClick={() => setConfirming(false)}>Cancel</button>
              <button className="btn-danger" onClick={() => { onClear(); setConfirming(false); }}>
                Clear history
              </button>
            </div>
          ) : (
            <button className="btn-secondary" onClick={() => setConfirming(true)}>
              <Trash2 size={16} aria-hidden="true" /> Clear history
            </button>
          ))}
      </div>

      {history.length > 0 && (
        <div className="mb-4 flex gap-2" role="group" aria-label="Filter runs by status">
          {['all', 'success', 'failed'].map((f) => (
            <button
              key={f}
              className={filter === f ? 'btn-primary !min-h-[36px] !px-3' : 'btn-secondary !min-h-[36px] !px-3'}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f === 'success' ? 'Succeeded' : 'Failed'}
            </button>
          ))}
        </div>
      )}

      {history.length === 0 ? (
        <div className="card px-6 py-10 text-center">
          <p className="font-display text-lg font-bold">No runs yet</p>
          <p className="mt-1 text-muted">Run a workflow and its step-by-step log will be listed here.</p>
        </div>
      ) : shown.length === 0 ? (
        <div className="card px-6 py-8 text-center text-muted">No runs match this filter.</div>
      ) : (
        <ul className="space-y-3">
          {shown.map((h) => {
            const open = openId === h.id;
            return (
              <li key={h.id} className="card">
                <button
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left"
                  onClick={() => setOpenId(open ? null : h.id)}
                  aria-expanded={open}
                >
                  <span>
                    <span className="block font-semibold">{h.workflowName}</span>
                    <span className="block text-sm text-muted">
                      {formatDateTime(h.executedAt)} · {h.successCount} succeeded, {h.failedCount} failed
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <StatusBadge status={h.status} />
                    <ChevronDown size={18} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </span>
                </button>
                {open && (
                  <div className="border-t border-line px-5 py-4">
                    <ExecutionResults showInput result={{
                        input: h.input,
                        status: h.status, logs: h.logs, finalOutput: h.finalOutput,
                        summary: { total: h.successCount + h.failedCount + (h.notRunCount ?? 0), succeeded: h.successCount, failed: h.failedCount, notRun: h.notRunCount ?? 0 },
                        durationMs: h.durationMs,
                      }} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
