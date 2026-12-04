import { Clapperboard, GraduationCap, Users, ShoppingCart, Link2, Megaphone, LayoutTemplate, ArrowRight, Zap } from 'lucide-react';
import { TEMPLATES } from '../templates.js';
import { getActionMeta, getTriggerMeta } from '../constants.js';

const ICONS = {
  clapperboard: Clapperboard,
  graduation: GraduationCap,
  users: Users,
  cart: ShoppingCart,
  link: Link2,
  megaphone: Megaphone,
};

export default function TemplateGallery({ onUse }) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Templates</h1>
        <p className="mt-1 text-muted">
          One-click starters. Pick one and it opens in the builder with sample input filled in, ready to run.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {TEMPLATES.map((t) => {
          const Icon = ICONS[t.icon] ?? LayoutTemplate;
          return (
            <li key={t.id} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-flow-soft text-flow">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold leading-tight">{t.name}</h2>
                  <span className="mt-1 inline-block rounded-full bg-paper px-2 py-0.5 text-xs font-semibold text-muted">
                    {t.audience}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-sm">{t.description}</p>

              <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Zap size={13} aria-hidden="true" /> {getTriggerMeta(t.trigger)?.label}
              </p>
              <ol className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Steps">
                {t.actions.map((a, i) => (
                  <li key={i} className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-semibold">
                    {i + 1}. {getActionMeta(a.type)?.label ?? a.type}
                  </li>
                ))}
              </ol>

              <div className="mt-auto pt-4">
                <button className="btn-primary w-full" onClick={() => onUse(t)} aria-label={`Use template ${t.name}`}>
                  Use template <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
