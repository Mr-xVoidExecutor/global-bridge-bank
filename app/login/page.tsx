"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!supabaseReady) { setMsg("Setup incomplete: Supabase keys are not configured in public/config.js."); return; }
    setBusy(true);
    const { data: locked } = await supabase.rpc("check_login_lock", { p_email: email.trim() });
    if (locked) { setBusy(false); setMsg("Too many failed attempts. Please try again in 15 minutes."); return; }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      await supabase.rpc("record_failed_login", { p_email: email.trim() });
      setBusy(false); setMsg("Incorrect email or password. Please try again."); return;
    }
    const { data: code } = await supabase.rpc("create_otp");
    setBusy(false);
    sessionStorage.setItem("otp_ok", "0");
    sessionStorage.setItem("demo_otp", (code as string) || "");
    router.push("/verify");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <form onSubmit={submit} className="card p-6">
        <h1 className="text-xl font-bold">Log In</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>Accounts are opened by the bank. Enter your email and password.</p>
        <label className="label">Email</label>
        <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label">Password</label>
        <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: "var(--er)" }}>{msg}</div>}
        <button className="btn mt-4 w-full" disabled={busy}>{busy ? "Verifying..." : "Sign In"}</button>
      </form>
    </div>
  );
}
