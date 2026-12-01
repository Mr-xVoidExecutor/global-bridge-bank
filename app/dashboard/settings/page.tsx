"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useTheme } from "@/lib/theme";

export default function SettingsPage() {
  const { dark, toggle } = useTheme();
  const [pw, setPw] = useState(""); const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);

  async function changePw(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 6) { setMsg({ t: "err", text: "Password must be at least 6 characters." }); return; }
    if (pw !== pw2) { setMsg({ t: "err", text: "The two passwords do not match." }); return; }
    const { error } = await supabase.auth.updateUser({ password: pw });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "Password changed." });
    setPw(""); setPw2("");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={changePw} className="card p-4">
        <h4 className="font-semibold">Change Password</h4>
        <label className="label">New password</label><input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <label className="label">Confirm password</label><input className="input" type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
        <button className="btn mt-4">Update Password</button>
      </form>
      <div className="card p-4">
        <h4 className="font-semibold">Display</h4>
        <div className="mt-3 flex items-center justify-between"><span>Dark mode</span><button className="btn sm" onClick={toggle}>{dark ? "Switch to light" : "Switch to dark"}</button></div>
      </div>
    </div>
  );
}
