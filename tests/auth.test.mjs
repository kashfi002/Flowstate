import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal in-memory storage mocks (set before importing the modules).
const makeStore = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
};
globalThis.localStorage = makeStore();
globalThis.sessionStorage = makeStore();

const auth = await import('../src/utils/auth.js');
const { setActiveUser, scopedKey, STORAGE_KEYS } = await import('../src/constants.js');

const good = { name: 'Ada Lovelace', email: 'Ada@Example.com', password: 'engine123', confirm: 'engine123' };

test('password rules and strength', () => {
  assert.ok(auth.validatePassword('short1'));
  assert.ok(auth.validatePassword('allletters'));
  assert.ok(auth.validatePassword('12345678'));
  assert.equal(auth.validatePassword('engine123'), '');
  assert.ok(auth.passwordStrength('Tr0ub4dor&3xyz') > auth.passwordStrength('abc'));
});

test('sign up validates input', async () => {
  assert.equal((await auth.signUp({ ...good, name: ' ' })).field, 'name');
  assert.equal((await auth.signUp({ ...good, email: 'nope' })).field, 'email');
  assert.equal((await auth.signUp({ ...good, password: 'abc', confirm: 'abc' })).field, 'password');
  assert.equal((await auth.signUp({ ...good, confirm: 'different1' })).field, 'confirm');
});

test('sign up adopts old data, stores only a hash, and blocks duplicate email', async () => {
  localStorage.setItem(STORAGE_KEYS.workflows, '[{"id":"w1"}]');
  const r = await auth.signUp(good);
  assert.ok(r.user.id);
  assert.equal(r.user.email, 'ada@example.com');
  assert.equal(r.adopted, true);
  assert.equal(localStorage.getItem(STORAGE_KEYS.workflows), null);
  assert.equal(localStorage.getItem(`flowstate.u.${r.user.id}.workflows`), '[{"id":"w1"}]');
  const stored = localStorage.getItem('flowstate.users');
  assert.ok(!stored.includes('engine123'));
  assert.ok(stored.includes('"hash"'));
  assert.equal(auth.getSessionUser().id, r.user.id);
  const dup = await auth.signUp({ ...good, email: ' ADA@example.com ' });
  assert.equal(dup.field, 'email');
});

test('log in, wrong password, log out', async () => {
  auth.logOut();
  assert.equal(auth.getSessionUser(), null);
  const bad = await auth.logIn({ email: 'ada@example.com', password: 'wrong-pass1' });
  assert.match(bad.error, /incorrect/);
  const nobody = await auth.logIn({ email: 'x@example.com', password: 'whatever1' });
  assert.equal(nobody.error, bad.error); // does not reveal which emails exist
  const ok = await auth.logIn({ email: 'ADA@example.com', password: 'engine123', remember: false });
  assert.equal(ok.user.name, 'Ada Lovelace');
  assert.equal(auth.getSessionUser().id, ok.user.id);
  assert.equal(localStorage.getItem('flowstate.session'), null); // not remembered
  assert.ok(sessionStorage.getItem('flowstate.session'));
  auth.logOut();
  assert.equal(auth.getSessionUser(), null);
});

test('five wrong attempts lock the account briefly', async () => {
  for (let i = 0; i < 5; i += 1) await auth.logIn({ email: 'ada@example.com', password: 'nope-nope1' });
  const locked = await auth.logIn({ email: 'ada@example.com', password: 'engine123' });
  assert.match(locked.error, /Too many/);
});

test('second account does not adopt data and each user has separate keys', async () => {
  const r = await auth.signUp({ name: 'Bob', email: 'bob@example.com', password: 'bobpass99', confirm: 'bobpass99' });
  assert.equal(r.adopted, false);
  setActiveUser(r.user.id);
  assert.equal(scopedKey(STORAGE_KEYS.tasks), `flowstate.u.${r.user.id}.tasks`);
  setActiveUser(null);
  assert.equal(scopedKey(STORAGE_KEYS.tasks), STORAGE_KEYS.tasks);
});

test('profile, password change and account deletion', async () => {
  const u = auth.getSessionUser();
  assert.equal(auth.updateProfile(u.id, { name: '' }).field, 'name');
  assert.equal(auth.updateProfile(u.id, { name: 'Robert' }).user.name, 'Robert');
  assert.equal((await auth.changePassword(u.id, { current: 'bad', next: 'newpass123', confirm: 'newpass123' })).field, 'current');
  assert.equal((await auth.changePassword(u.id, { current: 'bobpass99', next: 'short', confirm: 'short' })).field, 'next');
  assert.ok((await auth.changePassword(u.id, { current: 'bobpass99', next: 'newpass123', confirm: 'newpass123' })).ok);
  assert.ok((await auth.logIn({ email: 'bob@example.com', password: 'newpass123' })).user);
  localStorage.setItem(`flowstate.u.${u.id}.tasks`, '[]');
  assert.equal((await auth.deleteAccount(u.id, 'wrong')).field, 'password');
  assert.ok((await auth.deleteAccount(u.id, 'newpass123')).ok);
  assert.equal(localStorage.getItem(`flowstate.u.${u.id}.tasks`), null);
  assert.equal(auth.getSessionUser(), null);
});
