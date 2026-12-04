import { useState } from 'react';
import { Download, LogOut, Trash2, Check } from 'lucide-react';
import { updateProfile, changePassword, deleteAccount, passwordStrength } from '../utils/auth.js';
import { formatDate } from '../utils/format.js';
import { exportWorkflowsJson } from '../utils/storage.js';

function downloadJson(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function Msg({ msg }) {
  if (!msg) return null;
  const bad = msg.type === 'error';
  return (
    <p role={bad ? 'alert' : 'status'} className={`rounded-md px-3 py-2 text-sm ${bad ? 'border border-bad bg-bad-soft text-bad' : 'bg-ok-soft text-ok'}`}>
      {msg.text}
    </p>
  );
}

export default function AccountPage({ user, workflows, history, tasks, onUserChange, onLogout, onDeleted }) {
  const [name, setName] = useState(user.name);
  const [profileMsg, setProfileMsg] = useState(null);

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [delPw, setDelPw] = useState('');
  const [delMsg, setDelMsg] = useState(null);
  const [delBusy, setDelBusy] = useState(false);

  const saveProfile = (e) => {
    e.preventDefault();
    const r = updateProfile(user.id, { name });
    if (r.error) return setProfileMsg({ type: 'error', text: r.error });
    onUserChange(r.user);
    setProfileMsg({ type: 'ok', text: 'Name updated.' });
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwBusy(true);
    const r = await changePassword(user.id, pw);
    setPwBusy(false);
    if (r.error) return setPwMsg({ type: 'error', text: r.error });
    setPw({ current: '', next: '', confirm: '' });
    setPwMsg({ type: 'ok', text: 'Password changed.' });
  };

  const exportEverything = () => {
    downloadJson('flowstate-my-data.json', JSON.stringify({
      app: 'FlowState', version: 1, exportedAt: new Date().toISOString(),
      account: { name: user.name, email: user.email },
      workflows: JSON.parse(exportWorkflowsJson(workflows)).workflows,
      tasks,
      history,
    }, null, 2));
  };

  const doDelete = async (e) => {
    e.preventDefault();
    setDelBusy(true);
    const r = await deleteAccount(user.id, delPw);
    setDelBusy(false);
    if (r.error) return setDelMsg({ type: 'error', text: r.error });
    onDeleted();
  };

  const strength = passwordStrength(pw.next);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Account</h1>
        <p className="mt-1 text-muted">{user.email} · Member since {formatDate(user.createdAt)}</p>
      </div>

      <section className="card grid grid-cols-3 divide-x divide-line text-center" aria-label="Your data">
        {[['Workflows', workflows.length], ['Tasks', tasks.length], ['Runs', history.length]].map(([l, v]) => (
          <div key={l} className="px-3 py-4">
            <div className="font-display text-3xl font-bold">{v}</div>
            <div className="text-sm text-muted">{l}</div>
          </div>
        ))}
      </section>

      <form onSubmit={saveProfile} className="card space-y-3 p-5">
        <h2 className="text-lg font-bold">Profile</h2>
        <div>
          <label htmlFor="acc-name" className="mb-1 block text-sm font-semibold">Name</label>
          <input id="acc-name" className="field" value={name} onChange={(e) => { setName(e.target.value); setProfileMsg(null); }} autoComplete="name" />
        </div>
        <Msg msg={profileMsg} />
        <button className="btn-primary" type="submit" disabled={name.trim() === user.name}>
          <Check size={16} aria-hidden="true" /> Save name
        </button>
      </form>

      <form onSubmit={savePassword} className="card space-y-3 p-5">
        <h2 className="text-lg font-bold">Change password</h2>
        <div>
          <label htmlFor="pw-current" className="mb-1 block text-sm font-semibold">Current password</label>
          <input id="pw-current" type="password" className="field" autoComplete="current-password" value={pw.current}
            onChange={(e) => { setPw({ ...pw, current: e.target.value }); setPwMsg(null); }} />
        </div>
        <div>
          <label htmlFor="pw-next" className="mb-1 block text-sm font-semibold">New password</label>
          <input id="pw-next" type="password" className="field" autoComplete="new-password" value={pw.next}
            onChange={(e) => { setPw({ ...pw, next: e.target.value }); setPwMsg(null); }} />
          {pw.next && (
            <div className="mt-2 flex gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? (strength < 2 ? 'bg-bad' : strength < 3 ? 'bg-warn' : strength < 4 ? 'bg-flow' : 'bg-ok') : 'bg-line'}`} />
              ))}
            </div>
          )}
          <p className="mt-1 text-xs text-muted">At least 8 characters, with a letter and a number.</p>
        </div>
        <div>
          <label htmlFor="pw-confirm" className="mb-1 block text-sm font-semibold">Confirm new password</label>
          <input id="pw-confirm" type="password" className="field" autoComplete="new-password" value={pw.confirm}
            onChange={(e) => { setPw({ ...pw, confirm: e.target.value }); setPwMsg(null); }} />
        </div>
        <Msg msg={pwMsg} />
        <button className="btn-primary" type="submit" disabled={pwBusy || !pw.current || !pw.next}>Update password</button>
      </form>

      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-bold">Your data</h2>
        <p className="text-sm text-muted">Download your workflows, tasks and run history as one JSON file.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={exportEverything}>
            <Download size={16} aria-hidden="true" /> Export my data
          </button>
          <button className="btn-secondary" onClick={onLogout}>
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </div>
      </section>

      <section className="card space-y-3 border-bad/40 p-5">
        <h2 className="text-lg font-bold text-bad">Delete account</h2>
        <p className="text-sm text-muted">
          Removes this account and all of its workflows, tasks and run history from this browser. This cannot be undone.
        </p>
        {!confirmDelete ? (
          <button className="btn-secondary text-bad" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={16} aria-hidden="true" /> Delete my account
          </button>
        ) : (
          <form onSubmit={doDelete} className="space-y-3">
            <div>
              <label htmlFor="del-pw" className="mb-1 block text-sm font-semibold">Enter your password to confirm</label>
              <input id="del-pw" type="password" className="field" autoComplete="current-password" value={delPw}
                onChange={(e) => { setDelPw(e.target.value); setDelMsg(null); }} />
            </div>
            <Msg msg={delMsg} />
            <div className="flex gap-2">
              <button type="button" className="btn-secondary" onClick={() => { setConfirmDelete(false); setDelPw(''); setDelMsg(null); }}>Cancel</button>
              <button type="submit" className="btn-danger" disabled={delBusy || !delPw}>Delete permanently</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
