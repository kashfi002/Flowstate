// ==========================================================
// STUB for Developer B: execution history storage.
// Developer A's UI only uses these three functions. B may
// replace this file, keeping the same exports and record shape:
// { id, workflowId, workflowName, executedAt (ISO string), status,
//   successCount, failedCount, logs, finalOutput }
// ==========================================================
import { STORAGE_KEYS } from '../constants.js';

export function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addExecutionRecord(workflow, result) {
  const logs = result.logs || [];
  const record = {
    id: `run_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    workflowId: workflow.id,
    workflowName: workflow.name,
    executedAt: new Date().toISOString(),
    status: result.status,
    successCount: logs.filter((l) => l.status === 'success').length,
    failedCount: logs.filter((l) => l.status === 'failed').length,
    logs,
    finalOutput: result.finalOutput ?? null,
  };
  const next = [record, ...loadHistory()].slice(0, 200);
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
  } catch {
    /* storage full or blocked; history is best-effort */
  }
  return next;
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEYS.history);
  } catch {
    /* ignore */
  }
  return [];
}
