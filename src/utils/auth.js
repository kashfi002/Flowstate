// Accounts for FlowState. There is no backend, so accounts live in this browser only:
// passwords are never stored, only a salted PBKDF2 hash (Web Crypto). Each account's
// workflows, runs and tasks are kept under its own storage keys (see scopedKey).
// This keeps people on a shared computer apart; it is not a replacement for a real server login.
import { AUTH_KEYS, STORAGE_KEYS } from '../constants.js';

const ITERATIONS = 150000;
const MAX_FAILS = 5;
const LOCK_MS = 30 * 1000;
const ATTEMPTS_KEY = 'flowstate.loginAttempts';

const local = () => globalThis.localStorage;
const sessionStore = () => globalThis.sessionStorage ?? globalThis.localStorage;

const readJson = (store, key, fallback) => {
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const writeJson = (store, key, value) => {
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

// ---------- hashing ----------
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex) => new Uint8Array(hex.match(/.{2}/g).map((h) => parseInt(h, 16)));

export async function hashPassword(password, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256);
  return { salt: toHex(salt), hash: toHex(bits) };
}

const safeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

// ---------- validation ----------
export const normalizeEmail = (email) => (email || '').trim().toLowerCase();
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((email || '').trim());

// Returns an error message, or '' when the password is acceptable.
export function validatePassword(pw) {
  if (typeof pw !== 'string' || pw.length < 8) return 'Use at least 8 characters.';
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return 'Include at least one letter and one number.';
  return '';
}

// 0 (empty) to 4 (strong), for the strength meter.
export function passwordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw)) score += 1;
  return Math.max(1, Math.min(4, score));
}

// ---------- users ----------
const loadUsers = () => {
  const list = readJson(local(), AUTH_KEYS.users, []);
  return Array.isArray(list) ? list.filter((u) => u && typeof u.id === 'string' && typeof u.email === 'string') : [];
};
const saveUsers = (users) => writeJson(local(), AUTH_KEYS.users, users);

// What the UI sees: never the hash or salt.
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt });

// ---------- failed-attempt lockout ----------
function lockedFor(email) {
  const rec = readJson(local(), ATTEMPTS_KEY, {})[email];
  if (rec?.until && rec.until > Date.now()) return Math.ceil((rec.until - Date.now()) / 1000);
  return 0;
}
function recordFailure(email) {
  const all = readJson(local(), ATTEMPTS_KEY, {});
  const prev = all[email] && (!all[email].until || all[email].until > Date.now()) ? all[email] : { count: 0 };
  const count = prev.count + 1;
  all[email] = count >= MAX_FAILS ? { count: 0, until: Date.now() + LOCK_MS } : { count };
  writeJson(local(), ATTEMPTS_KEY, all);
}
function clearFailures(email) {
  const all = readJson(local(), ATTEMPTS_KEY, {});
  delete all[email];
  writeJson(local(), ATTEMPTS_KEY, all);
}

// ---------- session ----------
function startSession(userId, remember) {
  endSession();
  try {
    (remember ? local() : sessionStore()).setItem(AUTH_KEYS.session, JSON.stringify({ userId }));
  } catch { /* storage blocked: the person stays signed in for this page view only */ }
}
function endSession() {
  try { local().removeItem(AUTH_KEYS.session); } catch { /* ignore */ }
  try { sessionStore().removeItem(AUTH_KEYS.session); } catch { /* ignore */ }
}

export function getSessionUser() {
  const sess = readJson(sessionStore(), AUTH_KEYS.session, null) || readJson(local(), AUTH_KEYS.session, null);
  if (!sess?.userId) return null;
  const user = loadUsers().find((u) => u.id === sess.userId);
  return user ? publicUser(user) : null;
}

// ---------- legacy data ----------
// Data saved before accounts existed sits under the plain keys. The first account created
// adopts it, so nobody loses workflows they already built.
function adoptLegacyData(userId) {
  let moved = false;
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      const raw = local().getItem(key);
      if (raw === null || raw === undefined) return;
      local().setItem(key.replace(/^flowstate\./, `flowstate.u.${userId}.`), raw);
      local().removeItem(key);
      moved = true;
    } catch { /* ignore */ }
  });
  return moved;
}

// ---------- public actions: each returns { user } or { error, field? } ----------
export async function signUp({ name, email, password, confirm, remember = true }) {
  const cleanName = (name || '').trim();
  const cleanEmail = normalizeEmail(email);
  if (!cleanName) return { error: 'Enter your name.', field: 'name' };
  if (cleanName.length > 60) return { error: 'Keep your name under 60 characters.', field: 'name' };
  if (!isValidEmail(cleanEmail)) return { error: 'Enter a valid email address, like you@example.com.', field: 'email' };
  const pwError = validatePassword(password);
  if (pwError) return { error: pwError, field: 'password' };
  if (confirm !== undefined && password !== confirm) return { error: 'The two passwords do not match.', field: 'confirm' };

  const users = loadUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { error: 'An account with this email already exists. Try logging in instead.', field: 'email' };
  }
  const { salt, hash } = await hashPassword(password);
  const isFirst = users.length === 0;
  const user = {
    id: `user_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    email: cleanEmail,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  if (!saveUsers([...users, user])) {
    return { error: 'Your browser blocked saving, so the account could not be created. Check that storage is allowed for this site.' };
  }
  const adopted = isFirst ? adoptLegacyData(user.id) : false;
  startSession(user.id, remember);
  return { user: publicUser(user), adopted };
}

export async function logIn({ email, password, remember = true }) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return { error: 'Enter your email.', field: 'email' };
  if (!password) return { error: 'Enter your password.', field: 'password' };
  const wait = lockedFor(cleanEmail);
  if (wait) return { error: `Too many wrong attempts. Try again in ${wait} seconds.` };

  const user = loadUsers().find((u) => u.email === cleanEmail);
  // Hash even when the email is unknown so both failures take the same time.
  const attempt = await hashPassword(password, user?.salt);
  if (!user || !safeEqual(attempt.hash, user.hash)) {
    recordFailure(cleanEmail);
    return { error: 'Email or password is incorrect.' };
  }
  clearFailures(cleanEmail);
  startSession(user.id, remember);
  return { user: publicUser(user) };
}

export const logOut = () => endSession();

export function updateProfile(userId, { name }) {
  const cleanName = (name || '').trim();
  if (!cleanName) return { error: 'Enter your name.', field: 'name' };
  if (cleanName.length > 60) return { error: 'Keep your name under 60 characters.', field: 'name' };
  const users = loadUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { error: 'Account not found.' };
  users[idx] = { ...users[idx], name: cleanName };
  if (!saveUsers(users)) return { error: 'Your browser blocked saving.' };
  return { user: publicUser(users[idx]) };
}

export async function changePassword(userId, { current, next, confirm }) {
  const users = loadUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { error: 'Account not found.' };
  const check = await hashPassword(current || '', users[idx].salt);
  if (!safeEqual(check.hash, users[idx].hash)) return { error: 'Your current password is incorrect.', field: 'current' };
  const pwError = validatePassword(next);
  if (pwError) return { error: pwError, field: 'next' };
  if (next !== confirm) return { error: 'The two new passwords do not match.', field: 'confirm' };
  const { salt, hash } = await hashPassword(next);
  users[idx] = { ...users[idx], salt, hash };
  if (!saveUsers(users)) return { error: 'Your browser blocked saving.' };
  return { ok: true };
}

// Removes the account and everything stored for it. Requires the password.
export async function deleteAccount(userId, password) {
  const users = loadUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) return { error: 'Account not found.' };
  const check = await hashPassword(password || '', user.salt);
  if (!safeEqual(check.hash, user.hash)) return { error: 'Password is incorrect.', field: 'password' };
  saveUsers(users.filter((u) => u.id !== userId));
  Object.values(STORAGE_KEYS).forEach((key) => {
    try { local().removeItem(key.replace(/^flowstate\./, `flowstate.u.${userId}.`)); } catch { /* ignore */ }
  });
  endSession();
  return { ok: true };
}
