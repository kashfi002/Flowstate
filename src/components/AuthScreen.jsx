import { useState } from 'react';
import { Zap, Eye, EyeOff, Loader2, Workflow, ListChecks, History } from 'lucide-react';
import { signUp, logIn, passwordStrength } from '../utils/auth.js';

const STRENGTH = [
  { label: '', color: 'bg-line' },
  { label: 'Weak', color: 'bg-bad' },
  { label: 'Okay', color: 'bg-warn' },
  { label: 'Good', color: 'bg-flow' },
  { label: 'Strong', color: 'bg-ok' },
];

function PasswordField({ id, label, value, onChange, error, autoComplete, describedBy, showMeter }) {
  const [shown, setShown] = useState(false);
  const strength = passwordStrength(value);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`field pr-11 ${error ? 'field-error' : ''}`}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-ink"
        >
          {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {showMeter && value && (
        <div className="mt-2 flex items-center gap-2" aria-live="polite">
          <div className="flex flex-1 gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? STRENGTH[strength].color : 'bg-line'}`} />
            ))}
          </div>
          <span className="w-14 text-right text-xs font-semibold text-muted">{STRENGTH[strength].label}</span>
        </div>
      )}
    </div>
  );
}

export default function AuthScreen({ onAuthed }) {
  const [mode, setMode] = useState('login'); // login | signup
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', remember: true });
  const [error, setError] = useState(null); // { text, field }
  const [busy, setBusy] = useState(false);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error) setError(null);
  };
  const switchMode = (next) => { setMode(next); setError(null); };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const result = mode === 'signup'
      ? await signUp(form)
      : await logIn(form);
    setBusy(false);
    if (result.error) {
      setError({ text: result.error, field: result.field });
      return;
    }
    onAuthed(result.user, { adopted: result.adopted, isNew: mode === 'signup' });
  };

  const fieldErr = (name) => (error?.field === name ? error.text : '');

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Brand panel */}
      <section className="flex flex-col justify-between bg-ink px-6 py-8 text-white md:w-[44%] md:px-12 md:py-12">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-flow">
            <Zap size={20} aria-hidden="true" />
          </span>
          <span className="font-display text-2xl font-bold">FlowState</span>
        </div>
        <div className="my-8 md:my-0">
          <h1 className="font-display text-3xl font-bold leading-tight md:text-5xl">
            Automate the boring stuff.
          </h1>
          <p className="mt-3 max-w-md text-slate-300">
            Chain a trigger to a few actions, run it on sample input, and see every step.
            Sign in to keep your workflows, tasks and run history to yourself.
          </p>
          <ul className="mt-6 hidden space-y-3 text-sm text-slate-200 md:block">
            <li className="flex items-center gap-3"><Workflow size={18} aria-hidden="true" /> Build workflows from simple steps</li>
            <li className="flex items-center gap-3"><ListChecks size={18} aria-hidden="true" /> Turn runs into tasks with due dates</li>
            <li className="flex items-center gap-3"><History size={18} aria-hidden="true" /> Inspect every run in your history</li>
          </ul>
        </div>
        <p className="hidden text-xs text-slate-400 md:block">
          Accounts are stored in this browser only. There is no server.
        </p>
      </section>

      {/* Form panel */}
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div role="tablist" aria-label="Account" className="mb-6 grid grid-cols-2 rounded-md border border-line bg-white p-1">
            {[['login', 'Log in'], ['signup', 'Sign up']].map(([id, label]) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={mode === id}
                onClick={() => switchMode(id)}
                className={`rounded px-3 py-2 text-sm font-semibold transition-colors ${
                  mode === id ? 'bg-flow text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <h2 className="text-2xl font-bold">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="mb-6 mt-1 text-muted">
            {mode === 'login' ? 'Log in to open your workflows.' : 'It takes less than a minute.'}
          </p>

          <form onSubmit={submit} noValidate className="space-y-4">
            {error && !error.field && (
              <p role="alert" className="rounded-md border border-bad bg-bad-soft px-4 py-3 text-sm text-bad">{error.text}</p>
            )}

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="mb-1 block text-sm font-semibold">Name</label>
                <input
                  id="auth-name"
                  value={form.name}
                  onChange={(e) => set('name')(e.target.value)}
                  autoComplete="name"
                  aria-invalid={fieldErr('name') ? 'true' : undefined}
                  aria-describedby={fieldErr('name') ? 'auth-name-err' : undefined}
                  className={`field ${fieldErr('name') ? 'field-error' : ''}`}
                />
                {fieldErr('name') && <p id="auth-name-err" role="alert" className="mt-1 text-sm text-bad">{fieldErr('name')}</p>}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1 block text-sm font-semibold">Email</label>
              <input
                id="auth-email"
                type="email"
                value={form.email}
                onChange={(e) => set('email')(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={fieldErr('email') ? 'true' : undefined}
                aria-describedby={fieldErr('email') ? 'auth-email-err' : undefined}
                className={`field ${fieldErr('email') ? 'field-error' : ''}`}
              />
              {fieldErr('email') && <p id="auth-email-err" role="alert" className="mt-1 text-sm text-bad">{fieldErr('email')}</p>}
            </div>

            <div>
              <PasswordField
                id="auth-password"
                label="Password"
                value={form.password}
                onChange={set('password')}
                error={fieldErr('password')}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                describedBy={fieldErr('password') ? 'auth-password-err' : mode === 'signup' ? 'auth-password-hint' : undefined}
                showMeter={mode === 'signup'}
              />
              {fieldErr('password') && <p id="auth-password-err" role="alert" className="mt-1 text-sm text-bad">{fieldErr('password')}</p>}
              {mode === 'signup' && !fieldErr('password') && (
                <p id="auth-password-hint" className="mt-1 text-xs text-muted">At least 8 characters, with a letter and a number.</p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <PasswordField
                  id="auth-confirm"
                  label="Confirm password"
                  value={form.confirm}
                  onChange={set('confirm')}
                  error={fieldErr('confirm')}
                  autoComplete="new-password"
                  describedBy={fieldErr('confirm') ? 'auth-confirm-err' : undefined}
                />
                {fieldErr('confirm') && <p id="auth-confirm-err" role="alert" className="mt-1 text-sm text-bad">{fieldErr('confirm')}</p>}
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(e) => set('remember')(e.target.checked)}
                className="h-4 w-4 accent-flow"
              />
              Keep me signed in on this device
            </label>

            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              {mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            {mode === 'login' ? 'New to FlowState?' : 'Already have an account?'}{' '}
            <button type="button" className="font-semibold text-flow hover:underline" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
