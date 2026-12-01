"use client";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", body: "" });
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.body) { setMsg({ t: "err", text: "Please provide your name, email and message." }); return; }
    setBusy(true);
    const { error } = await supabase.rpc("submit_contact_message", { p_name: form.name, p_email: form.email, p_subject: form.subject, p_body: form.body });
    setBusy(false);
    if (error) setMsg({ t: "err", text: error.message });
    else { setMsg({ t: "ok", text: "Thank you, your message has been sent." }); setForm({ name: "", email: "", subject: "", body: "" }); }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold">Contact Us</h1>
      <form onSubmit={submit} className="card mt-5 p-5">
        <label className="label">Name</label>
        <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label className="label">Email</label>
        <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label className="label">Subject</label>
        <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <label className="label">Message</label>
        <textarea className="input" rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
        <button className="btn mt-4" disabled={busy || !supabaseReady}>{busy ? "Sending..." : "Send"}</button>
      </form>
    </div>
  );
}
