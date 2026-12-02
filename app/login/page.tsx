"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { LogoMark } from "@/components/logo";
import { SITE } from "@/lib/site";

export default function LoginPage() {
  const router = useRouter();
  const [accNo, setAccNo] = useState("");
  const [pin, setPin] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!supabaseReady) { setMsg("Sign-in is temporarily unavailable. Please try again later."); return; }
    const digits = accNo.replace(/\D/g, "");
    if (digits.length < 6) { setMsg("Please enter a valid account number."); return; }
    if (!/^\d{6}$/.test(pin)) { setMsg("Your PIN must be exactly 6 digits."); return; }
    setBusy(true);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accNo: digits, pin }),
        signal: ctrl.signal,
      }).finally(() => clearTimeout(timer));
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setMsg(json.error || "Sign-in failed. Please try again."); setBusy(false); return; }
      const { error } = await supabase.auth.setSession({ access_token: json.access_token, refresh_token: json.refresh_token });
      if (error) { setMsg("Could not start your session. Please try again."); setBusy(false); return; }
      router.push("/dashboard");
      // If the client-side navigation does not finish, fall back to a full page load.
      setTimeout(() => { if (location.pathname === "/login") location.href = "/dashboard"; }, 4000);
    } catch (err: any) {
      setMsg(err?.name === "AbortError" ? "The server took too long to respond. Please try again in a minute." : "Network error. Please check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <form onSubmit={submit} className="card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <LogoMark size={44} />
          <div>
            <h1 className="text-2xl font-extrabold">Internet Banking</h1>
            <p className="text-sm" style={{ color: "var(--mu)" }}>Sign in with your account number and PIN</p>
          </div>
        </div>

        <label className="label mt-5">Account number</label>
        <input
          className="input"
          type="text"
          inputMode="numeric"
          autoComplete="username"
          maxLength={20}
          required
          value={accNo}
          onChange={(e) => setAccNo(e.target.value)}
          placeholder="Enter your account number"
        />

        <label className="label">PIN</label>
        <div className="flex gap-2">
          <input
            className="input"
            type={show ? "text" : "password"}
            inputMode="numeric"
            autoComplete="current-password"
            maxLength={6}
            required
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit PIN"
          />
          <button type="button" className="btn outline sm shrink-0" onClick={() => setShow((v) => !v)}>{show ? "Hide" : "Show"}</button>
        </div>

        {msg && <div role="alert" className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: "var(--er)" }}>{msg}</div>}
        <button className="btn mt-5 w-full" disabled={busy}>{busy ? "Signing in..." : "Sign In"}</button>

        <div className="mt-5 rounded-xl p-3 text-xs" style={{ background: "var(--soft)", color: "var(--mu)" }}>
          Never share your PIN with anyone, including bank staff. Forgot your PIN or need an account? Visit a branch or call {SITE.phone}.
        </div>
      </form>
    </div>
  );
}
