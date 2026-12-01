"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { LogoMark } from "@/components/logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!supabaseReady) { setMsg("Sign-in is temporarily unavailable. Please try again later."); return; }
    setBusy(true);
    const { data: locked } = await supabase.rpc("check_login_lock", { p_email: email.trim() });
    if (locked) { setBusy(false); setMsg("Too many failed attempts. Please try again in 15 minutes."); return; }
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      await supabase.rpc("record_failed_login", { p_email: email.trim() });
      setBusy(false); setMsg("Incorrect email or password. Please try again."); return;
    }
    const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
    if (profileError || profile?.role !== "user") {
      await supabase.auth.signOut();
      setBusy(false); setMsg("Please use the administrator sign-in page."); return;
    }
    const { data: code, error: otpError } = await supabase.rpc("create_otp");
    if (otpError) {
      await supabase.auth.signOut();
      setBusy(false); setMsg("Could not start verification. Please try again."); return;
    }
    setBusy(false);
    sessionStorage.setItem("otp_ok", "0");
    sessionStorage.setItem("demo_otp", (code as string) || "");
    sessionStorage.setItem("auth_flow", "customer");
    router.push("/verify");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <form onSubmit={submit} className="card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <LogoMark size={44} />
          <div>
            <h1 className="text-2xl font-extrabold">Customer Login</h1>
            <p className="text-sm" style={{ color: "var(--mu)" }}>Access your bank account</p>
          </div>
        </div>
        <label className="label mt-4">Email</label>
        <input className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label">Password</label>
        <div className="flex gap-2">
          <input className="input" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="btn outline sm shrink-0" onClick={() => setShow((v) => !v)}>{show ? "Hide" : "Show"}</button>
        </div>
        {msg && <div role="alert" className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: "var(--er)" }}>{msg}</div>}
        <button className="btn mt-5 w-full" disabled={busy}>{busy ? "Verifying..." : "Sign In"}</button>
        <p className="mt-4 text-center text-xs" style={{ color: "var(--mu)" }}>Need an account? Visit a branch or contact us.</p>
      </form>
    </div>
  );
}
