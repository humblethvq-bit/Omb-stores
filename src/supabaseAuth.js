const URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const SESSION_KEY = "omb_admin_session_v1";

function configReady() {
  return Boolean(URL && KEY);
}
function headers(token) {
  return { apikey: KEY, Authorization: `Bearer ${token || KEY}`, "Content-Type": "application/json" };
}
function getSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); }
  catch { return null; }
}
function saveSession(session) {
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}
async function signIn(email, password) {
  if (!configReady()) throw new Error("Supabase is not configured. Add the project URL and anon key to your environment.");
  const res = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
    method: "POST", headers: headers(), body: JSON.stringify({ email, password })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error_description || data.msg || data.message || "Sign-in failed.");
  const session = { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user, expires_at: Date.now() + (data.expires_in || 3600) * 1000 };
  saveSession(session);
  return session;
}
async function refreshSession(session) {
  if (!session?.refresh_token || !configReady()) return session;
  if (session.expires_at && session.expires_at > Date.now() + 60000) return session;
  const res = await fetch(`${URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST", headers: headers(), body: JSON.stringify({ refresh_token: session.refresh_token })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { saveSession(null); return null; }
  const updated = { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user || session.user, expires_at: Date.now() + (data.expires_in || 3600) * 1000 };
  saveSession(updated);
  return updated;
}
async function isAdmin(session) {
  session = await refreshSession(session);
  if (!session?.access_token || !session?.user?.id) return false;
  const res = await fetch(`${URL}/rest/v1/admin_users?select=user_id&user_id=eq.${encodeURIComponent(session.user.id)}`, {
    headers: headers(session.access_token)
  });
  if (!res.ok) return false;
  const rows = await res.json().catch(() => []);
  return Array.isArray(rows) && rows.some(row => row.user_id === session.user.id);
}
async function signOut(session) {
  if (session?.access_token && configReady()) {
    await fetch(`${URL}/auth/v1/logout`, { method: "POST", headers: headers(session.access_token) }).catch(() => {});
  }
  saveSession(null);
}
export { configReady, getSession, signIn, isAdmin, signOut, refreshSession };
