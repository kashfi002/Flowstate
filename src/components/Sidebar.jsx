import { LayoutDashboard, Workflow, PlusCircle, LayoutTemplate, History, ListChecks, Zap, LogOut, Sparkles } from 'lucide-react';

const initials = (name) =>
  (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';

const ITEMS = [
  { id: 'dashboard', label: 'Dashboard', short: 'Dashboard', icon: LayoutDashboard },
  { id: 'workflows', label: 'My Workflows', short: 'Workflows', icon: Workflow },
  { id: 'ai', label: 'AI Generator', short: 'AI', icon: Sparkles },
  { id: 'create', label: 'Create Workflow', short: 'Create', icon: PlusCircle },
  { id: 'templates', label: 'Templates', short: 'Templates', icon: LayoutTemplate },
  { id: 'tasks', label: 'My Tasks', short: 'Tasks', icon: ListChecks },
  { id: 'history', label: 'Execution History', short: 'History', icon: History },
];

export default function Sidebar({ active, onNavigate, user, onLogout }) {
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

        {user && (
          <div className="mt-auto border-t border-white/10 pt-4">
            <button
              onClick={() => onNavigate('account')}
              aria-current={active === 'account' ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors ${
                active === 'account' ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flow text-sm font-bold" aria-hidden="true">
                {initials(user.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{user.name}</span>
                <span className="block truncate text-xs text-slate-400">{user.email}</span>
              </span>
            </button>
            <button
              onClick={onLogout}
              className="mt-1 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[15px] font-medium text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <LogOut size={18} aria-hidden="true" /> Log out
            </button>
          </div>
        )}
      </aside>

      {/* Mobile top bar */}
      {user && (
        <header className="fixed inset-x-0 top-0 z-20 flex h-12 items-center justify-between bg-ink px-4 text-white md:hidden">
          <span className="flex items-center gap-2 font-display text-lg font-bold">
            <Zap size={16} aria-hidden="true" /> FlowState
          </span>
          <span className="flex items-center gap-1">
            <button
              onClick={() => onNavigate('account')}
              aria-label="Account"
              aria-current={active === 'account' ? 'page' : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-full ${active === 'account' ? 'bg-white/20' : 'bg-flow'} text-xs font-bold`}
            >
              {initials(user.name)}
            </button>
            <button onClick={onLogout} aria-label="Log out" className="flex h-9 w-9 items-center justify-center rounded-md text-slate-300 hover:bg-white/10">
              <LogOut size={18} aria-hidden="true" />
            </button>
          </span>
        </header>
      )}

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
