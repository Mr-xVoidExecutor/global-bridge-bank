"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { LogoMark } from "@/components/logo";

// ইউজারনেম লিখলে (যেমন: admin) এই ডোমেইন যুক্ত হয়ে ইমেইল হয়।
// Supabase-এ অ্যাডমিন ইউজার বানানোর সময় একই ডোমেইন ব্যবহার করবেন।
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
    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("role").eq("id", data.user.id).single();
    if (profileError || !profile || !["admin", "officer"].includes(profile.role)) {
      await supabase.auth.signOut();
      setBusy(false); setMsg("This account does not have admin access."); return;
    }
    sessionStorage.removeItem("auth_flow");
    setBusy(false);
    router.push("/admin/dashboard");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={submit} className="card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <LogoMark size={44} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--pr)" }}>Restricted access</p>
            <h1 className="text-2xl font-bold">Administrator Sign In</h1>
          </div>
        </div>
        <p className="mt-3 text-sm" style={{ color: "var(--mu)" }}>Authorized bank staff only. Customer accounts cannot sign in here.</p>
        <label className="label">Username</label>
        <input className="input" type="text" autoComplete="username" autoCapitalize="none" required value={username} onChange={(e) => setUsername(e.target.value)} />
        <label className="label">Password</label>
        <div className="flex gap-2">
          <input className="input" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="btn outline sm shrink-0" onClick={() => setShow((v) => !v)}>{show ? "Hide" : "Show"}</button>
        </div>
        {msg && <div role="alert" className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: "var(--er)" }}>{msg}</div>}
        <button className="btn mt-5 w-full" disabled={busy}>{busy ? "Checking access..." : "Sign In"}</button>
      </form>
    </div>
  );
}
