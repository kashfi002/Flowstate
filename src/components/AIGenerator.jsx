import { useRef, useState } from 'react';
import { Sparkles, Loader2, Zap, AlertTriangle, ArrowRight, Pencil, RefreshCw, Info } from 'lucide-react';
import { generateWorkflow, EXAMPLE_PROMPTS, MAX_PROMPT } from '../utils/aiWorkflow.js';
import { getActionMeta, getTriggerMeta, ACTION_TYPES } from '../constants.js';

// Human-readable summary of one step's settings, e.g. Prefix text: "[INVOICE] "
function configLines(action) {
  const meta = getActionMeta(action.type);
  return (meta?.fields ?? [])
    .filter((f) => action.config?.[f.key])
    .map((f) => {
      const value = f.input === 'datetime-local' ? new Date(action.config[f.key]).toLocaleString() : `"${action.config[f.key]}"`;
      return `${f.label}: ${value}`;
    });
}

export default function AIGenerator({ workflows, onSave, onEditFirst }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const latest = useRef(0);

  const generate = async () => {
    const id = ++latest.current;
    setLoading(true);
    setError('');
    const out = await generateWorkflow(prompt, workflows);
    if (id !== latest.current) return; // a newer request replaced this one
    setLoading(false);
    if (out.ok) setResult(out);
    else { setResult(null); setError(out.error); }
  };

  const onKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !loading && prompt.trim()) generate();
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-3xl font-bold">
          <Sparkles size={26} className="text-flow" aria-hidden="true" /> AI Workflow Generator
        </h1>
        <p className="mt-1 text-muted">
          Describe what you want in plain English. FlowState picks the trigger, chooses and orders the actions, and fills in their settings.
        </p>
      </div>

      <section className="card p-5" aria-label="Describe your workflow">
        <label htmlFor="ai-prompt" className="mb-1.5 block text-sm font-semibold">What should the workflow do?</label>
        <textarea
          id="ai-prompt"
          className="field min-h-[110px] resize-y"
          value={prompt}
          maxLength={MAX_PROMPT}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Whenever I receive an email with an invoice, save the attachment and notify me."
          disabled={loading}
        />
        <div className="mt-1 flex items-center justify-between text-xs text-muted">
          <span>Ctrl/Cmd + Enter to generate</span>
          <span>{prompt.length}/{MAX_PROMPT}</span>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Try an example</p>
          <ul className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((p) => (
              <li key={p}>
                <button
                  type="button"
                  className="rounded-full border border-line bg-white px-3 py-1 text-left text-xs font-semibold hover:bg-paper disabled:opacity-50"
                  onClick={() => setPrompt(p)}
                  disabled={loading}
                >
                  {p.length > 62 ? `${p.slice(0, 60)}…` : p}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button className="btn-primary" onClick={generate} disabled={loading || prompt.trim().length < 5}>
            {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
            {loading ? 'Generating…' : result ? 'Generate again' : 'Generate workflow'}
          </button>
          <span className="text-xs text-muted" role="status">{loading ? 'Asking the AI to design your workflow…' : ''}</span>
        </div>
      </section>

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-md border border-bad bg-bad-soft px-4 py-3 text-sm text-bad">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      {result && !loading && (
        <section className="card mt-6 p-5" aria-label="Generated workflow">
          <p className="text-xs font-semibold uppercase tracking-wide text-flow">Generated workflow</p>
          <h2 className="mt-1 text-2xl font-bold">{result.workflow.name}</h2>
          {result.workflow.description && <p className="mt-1 text-sm">{result.workflow.description}</p>}
          {result.explanation && <p className="mt-2 text-sm text-muted">{result.explanation}</p>}

          <div className="mt-4 flex items-center gap-2 rounded-md bg-flow-soft px-3 py-2 text-sm font-semibold text-flow-dark">
            <Zap size={15} aria-hidden="true" />
            Trigger: {getTriggerMeta(result.workflow.trigger)?.label}
          </div>

          <ol className="mt-3 space-y-2" aria-label="Steps">
            {result.workflow.actions.map((a, i) => {
              const lines = configLines(a);
              return (
                <li key={a.id} className="flex gap-3 rounded-md border border-line px-3 py-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{getActionMeta(a.type)?.label ?? a.type}</p>
                    {lines.map((l) => <p key={l} className="break-words text-xs text-muted">{l}</p>)}
                  </div>
                </li>
              );
            })}
          </ol>

          {result.unsupported.length > 0 && (
            <div className="mt-4 rounded-md border border-line bg-warn-soft px-4 py-3 text-sm text-warn" role="note">
              <p className="flex items-center gap-1.5 font-semibold"><Info size={15} aria-hidden="true" /> What FlowState can&apos;t do for real</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {result.unsupported.map((u) => <li key={u}>{u}</li>)}
              </ul>
            </div>
          )}

          {result.warnings.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-muted">
              {result.warnings.map((w) => <li key={w}>{w}</li>)}
            </ul>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => onSave(result)}>
              Save and open <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button className="btn-secondary" onClick={() => onEditFirst(result)}>
              <Pencil size={15} aria-hidden="true" /> Edit before saving
            </button>
            <button className="btn-secondary" onClick={generate}>
              <RefreshCw size={15} aria-hidden="true" /> Regenerate
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">
            Opens in the builder with sample input ready, so you can press Run straight away.
          </p>
        </section>
      )}

      <details className="mt-6 text-sm text-muted">
        <summary className="cursor-pointer font-semibold">What can the generator use?</summary>
        <p className="mt-2">
          Triggers: Manual and New sample record. Actions: {ACTION_TYPES.map((a) => a.label).join(', ')}.
          FlowState does not connect to email, files, calendars or other apps, so requests that need those are
          mapped to the closest built-in steps and the gaps are listed for you.
        </p>
      </details>
    </div>
  );
}
