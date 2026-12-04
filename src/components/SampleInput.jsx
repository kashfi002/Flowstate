export default function SampleInput({ value, onChange }) {
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="sample-title" className="mb-1 block text-sm font-semibold">Note title</label>
        <input
          id="sample-title"
          className="field"
          value={value.title}
          placeholder="Complete project report"
          onChange={(e) => onChange({ ...value, title: e.target.value })}
        />
      </div>
      <div>
        <label htmlFor="sample-desc" className="mb-1 block text-sm font-semibold">Description</label>
        <textarea
          id="sample-desc"
          rows={3}
          className="field resize-y"
          value={value.description}
          placeholder="Finish the report before Sunday"
          onChange={(e) => onChange({ ...value, description: e.target.value })}
        />
      </div>
    </div>
  );
}
