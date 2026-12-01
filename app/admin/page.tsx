"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!supabaseReady) { setMsg("Admin sign-in is not configured yet."); return; }
    setBusy(true);
    const { data: locked } = await supabase.rpc("check_login_lock", { p_email: email.trim() });
    if (locked) { setBusy(false); setMsg("Too many failed attempts. Try again in 15 minutes."); return; }
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      await supabase.rpc("record_failed_login", { p_email: email.trim() });
      setBusy(false); setMsg("Invalid admin credentials."); return;
    }
    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("role").eq("id", data.user.id).single();
    if (profileError || !profile || !["admin", "officer"].includes(profile.role)) {
      await supabase.auth.signOut();
      setBusy(false); setMsg("This account does not have admin access."); return;
    }
    const { data: code, error: otpError } = await supabase.rpc("create_otp");
    if (otpError) {
      await supabase.auth.signOut();
      setBusy(false); setMsg("Could not start verification. Please try again."); return;
    }
    sessionStorage.setItem("otp_ok", "0");
    sessionStorage.setItem("demo_otp", (code as string) || "");
    sessionStorage.setItem("auth_flow", "admin");
    setBusy(false);
    router.push("/verify");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={submit} className="card p-6">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--pr)" }}>Restricted access</p>
        <h1 className="mt-2 text-2xl font-bold">Administrator Sign In</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>Authorized bank staff only. Customer accounts cannot sign in here.</p>
        <label className="label">Admin email</label>
        <input className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label">Password</label>
        <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {msg && <div role="alert" className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: "var(--er)" }}>{msg}</div>}
        <button className="btn mt-4 w-full" disabled={busy}>{busy ? "Checking access..." : "Continue to verification"}</button>
      </form>
    </div>
  );
}
