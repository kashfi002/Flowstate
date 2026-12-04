import { ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { ACTION_TYPES, getActionMeta } from '../constants.js';

export default function ActionEditor({ action, index, total, onChange, onMove, onRemove }) {
  const meta = getActionMeta(action.type);
  const unknown = !meta;

  const changeType = (type) => onChange({ ...action, type, config: {} });
  const changeConfig = (key, value) =>
    onChange({ ...action, config: { ...action.config, [key]: value } });

  return (
    <div className={`card p-4 ${unknown ? 'border-bad' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-display text-sm font-bold text-muted">Step {index + 1}</span>
        <select
          className="field max-w-[220px] flex-1 font-semibold"
          value={action.type}
          onChange={(e) => changeType(e.target.value)}
          aria-label={`Action type for step ${index + 1}`}
        >
          {unknown && <option value={action.type}>Unknown: {action.type}</option>}
          {ACTION_TYPES.map((a) => (
            <option key={a.type} value={a.type}>{a.label}</option>
          ))}
        </select>
        <div className="ml-auto flex gap-1.5">
          <button className="icon-btn" onClick={() => onMove(-1)} disabled={index === 0}
            aria-label={`Move step ${index + 1} up`} title="Move up">
            <ArrowUp size={16} aria-hidden="true" />
          </button>
          <button className="icon-btn" onClick={() => onMove(1)} disabled={index === total - 1}
            aria-label={`Move step ${index + 1} down`} title="Move down">
            <ArrowDown size={16} aria-hidden="true" />
          </button>
          <button className="icon-btn hover:!text-bad" onClick={onRemove}
            aria-label={`Remove step ${index + 1}`} title="Remove">
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="mt-2 text-sm text-muted">
        {unknown
          ? 'This action type is not supported. Pick a supported action or remove this step.'
          : meta.description}
      </p>

      {meta?.fields.map((f) => (
        <div key={f.key} className="mt-3">
          <label className="mb-1 block text-sm font-semibold" htmlFor={`${action.id}-${f.key}`}>
            {f.label}
          </label>
          <input
            id={`${action.id}-${f.key}`}
            className="field font-mono"
            value={action.config?.[f.key] ?? ''}
            placeholder={f.placeholder}
            onChange={(e) => changeConfig(f.key, e.target.value)}
          />
          <p className="mt-1 text-xs text-muted">Spaces are kept exactly as typed.</p>
        </div>
      ))}
    </div>
  );
}
