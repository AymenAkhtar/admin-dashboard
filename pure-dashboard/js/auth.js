// ============================================================
// auth.js — Authentication using localStorage
// ============================================================
const AUTH_KEYS = {
  loggedIn: 'ap_loggedIn',
  user:     'ap_user',
  users:    'ap_auth_users',
};

// Seed default admin on first load
(function seedAdmin() {
  const list = JSON.parse(localStorage.getItem(AUTH_KEYS.users) || '[]');
  if (!list.length) {
    list.push({ name: 'Admin User', email: 'admin@example.com', password: 'admin123' });
    localStorage.setItem(AUTH_KEYS.users, JSON.stringify(list));
  }
})();

function isLoggedIn() {
  return localStorage.getItem(AUTH_KEYS.loggedIn) === 'true';
}

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEYS.user)) || { name: 'Admin', email: '' }; }
  catch { return { name: 'Admin', email: '' }; }
}

function requireAuth() {
  if (!isLoggedIn()) window.location.replace('login.html');
}

function redirectIfLoggedIn() {
  if (isLoggedIn()) window.location.replace('dashboard.html');
}

function doLogin(email, password) {
  const list = JSON.parse(localStorage.getItem(AUTH_KEYS.users) || '[]');
  const match = list.find(u => u.email === email && u.password === password);
  if (match) {
    localStorage.setItem(AUTH_KEYS.loggedIn, 'true');
    localStorage.setItem(AUTH_KEYS.user, JSON.stringify({ name: match.name, email: match.email }));
    return { ok: true };
  }
  return { ok: false, msg: 'Invalid email or password. Please try again.' };
}

function doSignup(name, email, password) {
  const list = JSON.parse(localStorage.getItem(AUTH_KEYS.users) || '[]');
  if (list.find(u => u.email === email)) return { ok: false, msg: 'This email is already registered.' };
  list.push({ name, email, password });
  localStorage.setItem(AUTH_KEYS.users, JSON.stringify(list));
  return { ok: true };
}

function doLogout() {
  localStorage.removeItem(AUTH_KEYS.loggedIn);
  localStorage.removeItem(AUTH_KEYS.user);
  window.location.replace('login.html');
}

function updateCurrentUser(data) {
  const u = getCurrentUser();
  const updated = { ...u, ...data };
  localStorage.setItem(AUTH_KEYS.user, JSON.stringify(updated));
  const list = JSON.parse(localStorage.getItem(AUTH_KEYS.users) || '[]');
  const idx = list.findIndex(x => x.email === u.email);
  if (idx > -1) { list[idx] = { ...list[idx], ...data }; localStorage.setItem(AUTH_KEYS.users, JSON.stringify(list)); }
}

function changePassword(email, currentPw, newPw) {
  const list = JSON.parse(localStorage.getItem(AUTH_KEYS.users) || '[]');
  const idx = list.findIndex(u => u.email === email && u.password === currentPw);
  if (idx === -1) return { ok: false, msg: 'Current password is incorrect.' };
  list[idx].password = newPw;
  localStorage.setItem(AUTH_KEYS.users, JSON.stringify(list));
  return { ok: true };
}
