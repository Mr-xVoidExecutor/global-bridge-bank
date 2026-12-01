"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useTheme } from "@/lib/theme";

export default function SettingsPage() {
  const { dark, toggle } = useTheme();
  const [pin, setPin] = useState(""); const [pin2, setPin2] = useState("");
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);

  async function changePin(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) { setMsg({ t: "err", text: "PIN must be exactly 6 digits." }); return; }
    if (pin !== pin2) { setMsg({ t: "err", text: "The two PINs do not match." }); return; }
    const { error } = await supabase.auth.updateUser({ password: pin });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "PIN changed." });
    setPin(""); setPin2("");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={changePin} className="card p-4">
        <h4 className="font-semibold">Change PIN</h4>
        <label className="label">New PIN (6 digits)</label>
        <input className="input" type="password" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
        <label className="label">Confirm PIN</label>
        <input className="input" type="password" inputMode="numeric" maxLength={6} value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ""))} />
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
        <button className="btn mt-4">Update PIN</button>
      </form>
      <div className="card p-4">
        <h4 className="font-semibold">Display</h4>
        <div className="mt-3 flex items-center justify-between"><span>Dark mode</span><button className="btn sm" onClick={toggle}>{dark ? "Switch to light" : "Switch to dark"}</button></div>
      </div>
    </div>
  );
}
