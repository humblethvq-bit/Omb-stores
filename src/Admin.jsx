import React, { useEffect, useState } from "react";
import { configReady, getSession, signIn, isAdmin, signOut } from "./supabaseAuth.js";

const style = {
  page: { minHeight:"100vh", background:"#0A0F27", color:"#F5F7FC", fontFamily:"Inter, sans-serif", padding:"24px 16px" },
  card: { width:"100%", maxWidth:460, margin:"8vh auto 0", padding:24, background:"#11183A", border:"1px solid #2A3566", borderRadius:18, boxSizing:"border-box" },
  input: { width:"100%", padding:"12px 14px", marginTop:7, borderRadius:10, border:"1px solid #2A3566", background:"#0A0F27", color:"#F5F7FC", boxSizing:"border-box" },
  button: { width:"100%", padding:13, marginTop:18, border:0, borderRadius:10, background:"#FFD23F", color:"#1C1400", fontWeight:700, cursor:"pointer" }
};

export default function Admin() {
  const [session, setSession] = useState(getSession());
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(Boolean(session));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    if (!session) { setChecking(false); setAuthorized(false); return; }
    setChecking(true);
    isAdmin(session).then(ok => {
      if (!alive) return;
      setAuthorized(ok);
      if (!ok) { setError("This account is not authorized for OMB admin."); }
      setChecking(false);
    }).catch(() => { if (alive) { setAuthorized(false); setChecking(false); setError("Could not verify admin access."); } });
    return () => { alive = false; };
  }, [session]);

  async function handleLogin(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const next = await signIn(email.trim(), password);
      const ok = await isAdmin(next);
      if (!ok) {
        await signOut(next);
        throw new Error("Login succeeded, but this account is not on the OMB admin allowlist.");
      }
      setSession(next); setAuthorized(true); setPassword("");
    } catch (err) { setError(err.message || "Login failed."); }
    finally { setBusy(false); }
  }
  async function handleLogout() { await signOut(session); setSession(null); setAuthorized(false); }

  return <div style={style.page}>
    <div style={{maxWidth:1000,margin:"0 auto"}}>
      <a href="#/" style={{color:"#9CA8D4",textDecoration:"none"}}>← Return to OMB Stores</a>
      <h1 style={{fontSize:28,margin:"18px 0 6px"}}>OMB Stores Admin</h1>
      <p style={{color:"#9CA8D4",marginTop:0}}>Private business management area</p>
      {!configReady() && <div style={{padding:14,marginTop:18,borderRadius:12,background:"#3A2D15",color:"#FFD88A"}}>Backend setup required: configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</div>}
      {checking ? <div style={style.card}>Checking account authorization…</div> :
        authorized ? <section style={style.card}>
          <h2>Admin access verified ✓</h2>
          <p>Signed in as {session?.user?.email}</p>
          <p style={{color:"#9CA8D4"}}>Authentication and admin authorization are connected. Product, stock, order and repair-management tools will be added in the next implementation stage.</p>
          <button style={style.button} onClick={handleLogout}>Sign out</button>
        </section> :
        <form onSubmit={handleLogin} style={style.card}>
          <h2 style={{marginTop:0}}>Admin sign in</h2>
          <label>Email<input autoComplete="username" type="email" required value={email} onChange={e=>setEmail(e.target.value)} style={style.input}/></label>
          <label style={{display:"block",marginTop:16}}>Password<input autoComplete="current-password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} style={style.input}/></label>
          {error && <p role="alert" style={{color:"#FF9BA6",marginTop:16}}>{error}</p>}
          <button disabled={busy || !configReady()} style={{...style.button,opacity:busy||!configReady()?0.6:1}}>{busy?"Signing in…":"Sign in securely"}</button>
          <p style={{fontSize:12,color:"#9CA8D4",marginTop:18}}>Admin access is checked against the database allowlist. A valid login alone is not enough.</p>
        </form>}
    </div>
  </div>;
}
