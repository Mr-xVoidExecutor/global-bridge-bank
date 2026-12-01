"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";

// Typing a username (e.g. mohammadlimon007) adds this domain to form the sign-in email.
const ADMIN_DOMAIN = "globalbridgebank.com";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!supabaseReady) { setMsg("Admin sign-in is not configured yet."); return; }
    const name = username.trim();
    const loginEmail = name.includes("@") ? name : `${name.toLowerCase()}@${ADMIN_DOMAIN}`;
    setBusy(true);
    const { data: locked } = await supabase.rpc("check_login_lock", { p_email: loginEmail });
    if (locked) { setBusy(false); setMsg("Too many failed attempts. Try again in 15 minutes."); return; }
    const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password });
    if (error || !data.user) {
      await supabase.rpc("record_failed_login", { p_email: loginEmail });
      setBusy(false); setMsg("Invalid username or password."); return;
    }
    const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
    if (profileError || !profile || !["admin", "officer"].includes(profile.role)) {
      await supabase.auth.signOut();
      setBusy(false); setMsg("This account does not have admin access."); return;
    }
    sessionStorage.removeItem("auth_flow");
    setBusy(false);
    router.push("/admin/dashboard");
  }

  return (
    <div className="adm-login">
      <section className="adm-login-art">
        <div className="flex items-center gap-3">
          <span className="adm-brand-mark" style={{ width: 42, height: 42 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /></svg>
          </span>
          <div><div className="font-bold">Bridge Admin</div><div style={{ fontSize: ".65rem", letterSpacing: ".2em", color: "#F59E0B", fontWeight: 700 }}>CONTROL CONSOLE</div></div>
        </div>
        <h1>Bank operations,<br />in one secure console.</h1>
        <p>Manage customers, approve transactions, review loans and control site content. Staff access only.</p>
        <div className="adm-login-points">
          <div><i>✓</i><span>Customer &amp; account management</span></div>
          <div><i>✓</i><span>Transaction and loan approvals</span></div>
          <div><i>✓</i><span>Full audit trail of every action</span></div>
        </div>
      </section>

      <section className="adm-login-form">
        <form onSubmit={submit} className="adm-login-card">
          <span className="adm-badge">Restricted area</span>
          <h2 className="mt-3">Staff sign in</h2>
          <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>Authorized bank staff only. Customer accounts cannot sign in here.</p>

          <label className="label mt-5">Username</label>
          <input className="input" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" required value={username} onChange={(e) => setUsername(e.target.value)} />

          <label className="label mt-3">Password</label>
          <div className="flex gap-2">
            <input className="input" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="btn outline sm shrink-0" onClick={() => setShow((v) => !v)}>{show ? "Hide" : "Show"}</button>
          </div>

          {msg && <div role="alert" className="mt-3 rounded-lg p-2.5 text-sm" style={{ background: "#FEF2F2", color: "var(--er)", border: "1px solid #FECACA" }}>{msg}</div>}
          <button className="btn mt-5 w-full" disabled={busy}>{busy ? "Verifying..." : "Sign in to console"}</button>
          <p className="mt-4 text-center text-xs" style={{ color: "var(--mu)" }}>All sign-in attempts are monitored.</p>
        </form>
      </section>
    </div>
  );
}
