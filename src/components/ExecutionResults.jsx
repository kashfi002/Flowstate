// Renders the result object defined in SRS 4.3.
// Developer B may extend this component; the props stay the same.
import { CheckCircle2, XCircle, Clock, Loader2, Bell, CalendarClock } from 'lucide-react';
import { formatDateTime } from '../utils/format.js';
import { getActionMeta } from '../constants.js';

const STATUS = {
  success: { label: 'Success', icon: CheckCircle2, cls: 'text-ok bg-ok-soft' },
  failed: { label: 'Failed', icon: XCircle, cls: 'text-bad bg-bad-soft' },
  running: { label: 'Running', icon: Loader2, cls: 'text-warn bg-warn-soft' },
  pending: { label: 'Pending', icon: Clock, cls: 'text-muted bg-paper' },
};

export function StatusBadge({ status }) {
  const s = STATUS[status] ?? STATUS.pending;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}>
      <Icon size={13} aria-hidden="true" /> {s.label}
    </span>
  );
}

function DataBlock({ label, data }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="mb-1 text-xs font-semibold text-muted">{label}</p>
      <pre className="overflow-x-auto rounded-md bg-paper p-2 font-mono text-xs leading-relaxed">
        {data ? JSON.stringify(data, null, 2) : 'None'}
      </pre>
    </div>
  );
}

export default function ExecutionResults({ result, showInput = false }) {
  if (!result) return null;
  const errors = result.errors ?? [];
  const logs = result.logs ?? [];

  return (
    <section aria-label="Execution results" className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="text-lg font-bold">Run result</h3>
        <StatusBadge status={result.status} />
      </div>

      {result.summary && logs.length > 0 && (
        <p className="text-sm text-muted">
          {result.summary.succeeded} of {result.summary.total} steps succeeded
          {result.summary.failed > 0 && `, ${result.summary.failed} failed`}
          {result.summary.notRun > 0 && `, ${result.summary.notRun} not run`}
          {typeof result.durationMs === 'number' && ` · ${result.durationMs} ms`}
        </p>
      )}

      {showInput && result.input && (
        <div className="card p-4">
          <DataBlock label="Sample input" data={result.input} />
        </div>
      )}

      {errors.length > 0 && (
        <div role="alert" className="rounded-md border border-bad bg-bad-soft p-4 text-bad">
          <p className="font-semibold">This workflow didn't run. Fix the following:</p>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {logs.length > 0 && (
        <ol className="space-y-3">
          {logs.map((log) => (
            <li key={log.step} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">
                  <span className="text-muted">Step {log.step} · </span>
                  {getActionMeta(log.action)?.label ?? log.action}
                </p>
                <StatusBadge status={log.status} />
              </div>
              {log.error && (
                <p role="alert" className="mt-2 rounded-md bg-bad-soft px-3 py-2 text-sm text-bad">
                  {log.error}
                </p>
              )}
              {log.status === 'success' && log.output?.notification && (
                <p className="mt-2 flex items-start gap-2 rounded-md bg-flow-soft px-3 py-2 text-sm text-flow-dark">
                  <Bell size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span><span className="font-semibold">Notification: </span>{log.output.notification.message}</span>
                </p>
              )}
              {log.status === 'success' && log.action === 'setReminder' && log.output?.reminder?.dueAt && (
                <p className="mt-2 flex items-start gap-2 rounded-md bg-flow-soft px-3 py-2 text-sm text-flow-dark">
                  <CalendarClock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span><span className="font-semibold">Reminder set for: </span>{formatDateTime(log.output.reminder.dueAt)}</span>
                </p>
              )}
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <DataBlock label="Input" data={log.input} />
                <DataBlock label="Output" data={log.output} />
              </div>
            </li>
          ))}
        </ol>
      )}

      {result.status === 'failed' && result.summary?.notRun > 0 && logs.length > 0 && (
        <p className="rounded-md border border-line bg-paper px-3 py-2 text-sm text-muted">
          Execution stopped at the failed step. The {result.summary.notRun} later{' '}
          {result.summary.notRun === 1 ? 'step was' : 'steps were'} not run.
        </p>
      )}

      {result.status === 'success' && result.finalOutput && (
        <div className="rounded-lg border border-ok bg-ok-soft p-4">
          <p className="mb-2 font-display font-bold text-ok">Final output</p>
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
            {JSON.stringify(result.finalOutput, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
}
