// =============================================================
// PART B - Execution history storage (SRS 3.12)
// Exports used by the UI: loadHistory(), addExecutionRecord(), clearHistory()
// Record: { id, workflowId, workflowName, executedAt (ISO), status,
//           successCount, failedCount, notRunCount, durationMs, input, logs, finalOutput }
// Stored newest-first under STORAGE_KEYS.history, capped at MAX_RECORDS.
// =============================================================
import { STORAGE_KEYS, scopedKey } from '../constants.js';

const MAX_RECORDS = 200;

const isRecord = (r) =>
  r && typeof r === 'object' && typeof r.id === 'string' && typeof r.status === 'string';

export function loadHistory() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.history));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isRecord) : [];
  } catch {
    return [];
  }
}

export function addExecutionRecord(workflow, result) {
  const logs = result?.logs || [];
  const record = {
    id: `run_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    workflowId: workflow?.id ?? '',
    workflowName: workflow?.name ?? 'Untitled workflow',
    executedAt: new Date().toISOString(),
    status: result?.status ?? 'failed',
    successCount: logs.filter((l) => l.status === 'success').length,
    failedCount: logs.filter((l) => l.status === 'failed').length,
    notRunCount: result?.summary?.notRun ?? 0,
    durationMs: result?.durationMs ?? 0,
    input: result?.input ?? null,
    logs,
    finalOutput: result?.finalOutput ?? null,
  };
  const next = [record, ...loadHistory()].slice(0, MAX_RECORDS);
  try {
    localStorage.setItem(scopedKey(STORAGE_KEYS.history), JSON.stringify(next));
  } catch {
    /* storage full or blocked; history is best-effort */
  }
  return next;
}

export function clearHistory() {
  try {
    localStorage.removeItem(scopedKey(STORAGE_KEYS.history));
  } catch {
    /* ignore */
  }
  return [];
}
