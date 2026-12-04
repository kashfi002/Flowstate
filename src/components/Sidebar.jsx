import { LayoutDashboard, Workflow, PlusCircle, LayoutTemplate, History, ListChecks, Zap } from 'lucide-react';

const ITEMS = [
  { id: 'dashboard', label: 'Dashboard', short: 'Dashboard', icon: LayoutDashboard },
  { id: 'workflows', label: 'My Workflows', short: 'Workflows', icon: Workflow },
  { id: 'create', label: 'Create Workflow', short: 'Create', icon: PlusCircle },
  { id: 'templates', label: 'Templates', short: 'Templates', icon: LayoutTemplate },
  { id: 'tasks', label: 'My Tasks', short: 'Tasks', icon: ListChecks },
  { id: 'history', label: 'Execution History', short: 'History', icon: History },
];

export default function Sidebar({ active, onNavigate }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col bg-ink px-4 py-6 text-white md:flex">
        <div className="mb-8 flex items-center gap-2 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-flow">
            <Zap size={18} aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-bold">FlowState</span>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              aria-current={active === id ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-left text-[15px] font-medium transition-colors ${
                active === id
                  ? 'bg-white/10 text-white'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom bar */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-ink md:hidden"
      >
        {ITEMS.map(({ id, label, short, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            aria-label={label}
            aria-current={active === id ? 'page' : undefined}
            className={`flex flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-medium ${
              active === id ? 'text-white' : 'text-slate-400'
            }`}
          >
            <Icon size={20} aria-hidden="true" />
            <span className="leading-tight">{short}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
