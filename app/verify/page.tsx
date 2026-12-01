"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { LogoMark } from "@/components/logo";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [shownCode, setShownCode] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { setShownCode(sessionStorage.getItem("demo_otp")); }, []);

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
    <div className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <form onSubmit={submit} className="card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <LogoMark size={44} />
          <div>
            <h1 className="text-2xl font-extrabold">Two-Step Verification</h1>
            <p className="text-sm" style={{ color: "var(--mu)" }}>Enter the 6-digit verification code.</p>
          </div>
        </div>
        {shownCode && (
          <div className="mt-4 rounded-xl p-3 text-sm" style={{ background: "var(--soft)" }}>
            Your verification code: <b style={{ color: "var(--pr)", letterSpacing: ".15em" }}>{shownCode}</b>
          </div>
        )}
        <label className="label mt-3">Code</label>
        <input className="input" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
        {msg && <div role="alert" className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: "var(--er)" }}>{msg}</div>}
        <button className="btn mt-5 w-full" disabled={busy}>{busy ? "Verifying..." : "Confirm"}</button>
      </form>
    </div>
  );
}
