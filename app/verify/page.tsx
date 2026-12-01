"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [demo, setDemo] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { setDemo(sessionStorage.getItem("demo_otp")); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const { data: ok, error } = await supabase.rpc("verify_otp", { p_code: code.trim() });
    setBusy(false);
    if (error || !ok) { setMsg("Incorrect or expired code."); return; }
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id;
    const { data: p } = await supabase.from("profiles").select("role").eq("id", uid).single();
    if (!p || !["user", "admin", "officer"].includes(p.role)) {
      await supabase.auth.signOut();
      setMsg("Account role could not be verified. Please sign in again.");
      return;
    }
    const adminFlow = sessionStorage.getItem("auth_flow") === "admin";
    if (adminFlow && !["admin", "officer"].includes(p.role)) {
      await supabase.auth.signOut();
      setMsg("This account is not authorized for admin access.");
      return;
    }
    if (!adminFlow && p.role !== "user") {
      await supabase.auth.signOut();
      setMsg("Please use the administrator sign-in page.");
      return;
    }
    sessionStorage.setItem("otp_ok", "1");
    sessionStorage.removeItem("auth_flow");
    router.push(p.role === "user" ? "/dashboard" : "/admin/dashboard");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <form onSubmit={submit} className="card p-6">
        <h1 className="text-xl font-bold">Two-Step Verification</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>Enter the 6-digit code sent to your email.</p>
        {demo && (
          <div className="mt-3 rounded-lg p-3 text-sm" style={{ background: "#FFF3CD", color: "#5c4400" }}>
            No email provider is configured, so in demo mode the code is shown here: <b>{demo}</b>
          </div>
        )}
        <label className="label">Code</label>
        <input className="input" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: "var(--er)" }}>{msg}</div>}
        <button className="btn mt-4 w-full" disabled={busy}>{busy ? "Verifying..." : "Confirm"}</button>
      </form>
    </div>
  );
}
