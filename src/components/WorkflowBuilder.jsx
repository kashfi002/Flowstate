import { useState } from 'react';
import { ArrowLeft, Save, Play, Plus, Zap, Check, Loader2 } from 'lucide-react';
import { ACTION_TYPES, TRIGGERS, SAMPLE_RECORDS } from '../constants.js';
import { createAction, validateWorkflowName } from '../utils/storage.js';
import { runWorkflow } from '../engine/workflowEngine.js';
import ActionEditor from './ActionEditor.jsx';
import SampleInput from './SampleInput.jsx';
import ExecutionResults from './ExecutionResults.jsx';

const signature = (w) =>
  JSON.stringify({ n: w.name, d: w.description || '', e: w.enabled !== false, t: w.trigger, a: w.actions });

export default function WorkflowBuilder({ initial, initialSample, workflows, onSave, onRunComplete, onBack }) {
  const [draft, setDraft] = useState(initial);
  const [nameError, setNameError] = useState('');
  const [sample, setSample] = useState(initialSample ?? { title: '', description: '' });
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const saved = workflows.find((w) => w.id === draft.id);
  const dirty = !saved || signature(saved) !== signature(draft);
  const isNew = !saved;

  const update = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    setJustSaved(false);
  };

  const updateAction = (id, next) =>
    update({ actions: draft.actions.map((a) => (a.id === id ? next : a)) });
  const removeAction = (id) => update({ actions: draft.actions.filter((a) => a.id !== id) });
  const moveAction = (index, dir) => {
    const to = index + dir;
    if (to < 0 || to >= draft.actions.length) return;
    const next = [...draft.actions];
    [next[index], next[to]] = [next[to], next[index]];
    update({ actions: next });
  };

  const checkName = () => {
    const err = validateWorkflowName(draft.name, workflows, draft.id);
    setNameError(err);
    return !err;
  };

  const handleSave = () => {
    if (!checkName()) return;
    const clean = { ...draft, name: draft.name.trim() };
    setDraft(clean);
    onSave(clean);
    setJustSaved(true);
  };

  const handleRun = async () => {
    if (!checkName()) return;
    const clean = { ...draft, name: draft.name.trim() };
    setRunning(true);
    let res;
    try {
      // Developer B's contract: runWorkflow(workflow, input) -> result.
      // Works whether it returns the result directly or a Promise.
      res = await Promise.resolve(
        runWorkflow(clean, { title: sample.title, description: sample.description })
      );
    } catch (err) {
      res = {
        status: 'failed',
        errors: [`The workflow engine crashed: ${err.message}`],
        logs: [],
        finalOutput: null,
      };
    }
    setResult(res);
    setRunning(false);
    // Only record runs where at least one step was attempted.
    if (res?.logs?.length) onRunComplete(clean, res);
  };

  const triggerMeta = TRIGGERS.find((t) => t.id === draft.trigger);

  return (
    <div className="mx-auto max-w-6xl">
      <button className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> My workflows
      </button>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">{isNew ? 'New workflow' : 'Edit workflow'}</h1>
          {dirty ? (
            <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-semibold text-warn">Unsaved changes</span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-semibold text-ok">
              <Check size={13} aria-hidden="true" /> Saved
            </span>
          )}
        </div>
        <button className="btn-primary" onClick={handleSave} disabled={!dirty && !isNew}>
          <Save size={18} aria-hidden="true" /> Save workflow
        </button>
      </div>
      {justSaved && <p role="status" className="sr-only">Workflow saved</p>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* ---------- Left: build the flow ---------- */}
        <div>
          <div className="mb-6">
            <label htmlFor="wf-name" className="mb-1 block text-sm font-semibold">Workflow name</label>
            <input
              id="wf-name"
              className={`field ${nameError ? 'field-error' : ''}`}
              value={draft.name}
              placeholder="Note to task"
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'wf-name-error' : undefined}
              onChange={(e) => {
                update({ name: e.target.value });
                if (nameError) setNameError('');
              }}
              onBlur={() => draft.name && checkName()}
            />
            {nameError && <p id="wf-name-error" role="alert" className="mt-1 text-sm text-bad">{nameError}</p>}

            <label htmlFor="wf-desc" className="mb-1 mt-4 block text-sm font-semibold">Description</label>
            <textarea
              id="wf-desc"
              rows={2}
              className="field resize-y"
              value={draft.description ?? ''}
              placeholder="What does this workflow do?"
              onChange={(e) => update({ description: e.target.value })}
            />

            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                className="h-4 w-4 accent-flow"
                checked={draft.enabled !== false}
                onChange={(e) => update({ enabled: e.target.checked })}
              />
              Enabled
              <span className="font-normal text-muted">(disabled workflows can't be run)</span>
            </label>
          </div>

          <ol className="relative">
            {/* Trigger node */}
            <li className="relative pb-6 pl-12">
              <span className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-flow text-white">
                <Zap size={17} aria-hidden="true" />
              </span>
              <span className="absolute left-[17px] top-9 bottom-0 w-px bg-line" aria-hidden="true" />
              <fieldset className="card p-4">
                <legend className="sr-only">Trigger</legend>
                <p className="mb-2 font-display font-bold">Trigger</p>
                <div className="space-y-2">
                  {TRIGGERS.map((t) => (
                    <label
                      key={t.id}
                      className={`flex items-start gap-3 rounded-md border p-3 ${
                        draft.trigger === t.id ? 'border-flow bg-flow-soft' : 'border-line'
                      } ${t.available ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                    >
                      <input
                        type="radio"
                        name="trigger"
                        className="mt-1 accent-flow"
                        checked={draft.trigger === t.id}
                        disabled={!t.available}
                        onChange={() => update({ trigger: t.id })}
                      />
                      <span>
                        <span className="block text-sm font-semibold">
                          {t.label}
                          {!t.available && <span className="ml-2 font-normal text-muted">Coming soon</span>}
                        </span>
                        <span className="block text-sm text-muted">{t.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>

            {/* Action nodes */}
            {draft.actions.map((action, i) => (
              <li key={action.id} className="relative pb-6 pl-12">
                <span className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-flow bg-white font-display text-sm font-bold text-flow">
                  {i + 1}
                </span>
                <span className="absolute left-[17px] top-9 bottom-0 w-px bg-line" aria-hidden="true" />
                <ActionEditor
                  action={action}
                  index={i}
                  total={draft.actions.length}
                  onChange={(next) => updateAction(action.id, next)}
                  onMove={(dir) => moveAction(i, dir)}
                  onRemove={() => removeAction(action.id)}
                />
              </li>
            ))}

            {/* Add action node */}
            <li className="relative pl-12">
              <span className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-line bg-white text-muted">
                <Plus size={17} aria-hidden="true" />
              </span>
              <div className="rounded-lg border border-dashed border-line p-4">
                <p className="font-display font-bold">
                  {draft.actions.length === 0 ? 'Add your first action' : 'Add another action'}
                </p>
                {draft.actions.length === 0 && (
                  <p className="mt-1 text-sm text-muted">A workflow needs at least one action to run.</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {ACTION_TYPES.map((a) => (
                    <button
                      key={a.type}
                      className="btn-secondary !min-h-[36px] !px-3"
                      onClick={() => update({ actions: [...draft.actions, createAction(a.type)] })}
                    >
                      <Plus size={14} aria-hidden="true" /> {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          </ol>
        </div>

        {/* ---------- Right: try it ---------- */}
        <div className="space-y-6">
          <section className="card p-5" aria-labelledby="try-heading">
            <h2 id="try-heading" className="text-xl font-bold">Try it with sample input</h2>
            <p className="mb-4 mt-1 text-sm text-muted">
              {triggerMeta?.id === 'manual' && 'The manual trigger starts when you press Run workflow.'}
              {triggerMeta?.id === 'newRecord' && 'Pick a sample record to simulate a new record arriving, then press Run workflow.'}
              {!['manual', 'newRecord'].includes(triggerMeta?.id) && 'Select a trigger to run this workflow.'}
            </p>
            {draft.trigger === 'newRecord' && (
              <div className="mb-4">
                <label htmlFor="sample-record" className="mb-1 block text-sm font-semibold">New sample record</label>
                <select
                  id="sample-record"
                  className="field"
                  defaultValue=""
                  onChange={(e) => {
                    const rec = SAMPLE_RECORDS.find((r) => r.id === e.target.value);
                    if (rec) setSample({ title: rec.title, description: rec.description });
                  }}
                >
                  <option value="">Choose a record to fill the fields below</option>
                  {SAMPLE_RECORDS.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>
            )}
            <SampleInput value={sample} onChange={setSample} />
            <button className="btn-primary mt-5 w-full sm:w-auto" onClick={handleRun} disabled={running}>
              {running ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              Run workflow
            </button>
            {dirty && (
              <p className="mt-2 text-xs text-muted">Runs use your current edits, even before you save.</p>
            )}
          </section>

          <ExecutionResults result={result} />
        </div>
      </div>
    </div>
  );
}
