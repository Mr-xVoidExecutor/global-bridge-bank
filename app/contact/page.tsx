"use client";
import { useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/lib/site";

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
    <div>
      <PageHero title="Contact Us" subtitle="Send us a message and we will get back to you." />
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-[1.3fr_.7fr]">
        <form onSubmit={submit} className="card p-5 sm:p-6">
          <label className="label">Name</label>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label className="label">Email</label>
          <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <label className="label">Subject</label>
          <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <label className="label">Message</label>
          <textarea className="input" rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
          <button className="btn mt-4" disabled={busy || !supabaseReady}>{busy ? "Sending..." : "Send message"}</button>
        </form>
        <div className="grid content-start gap-4">
          <div className="card p-5"><h4 className="font-bold">Helpline</h4><p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{SITE.phone}</p></div>
          <div className="card p-5"><h4 className="font-bold">Email</h4><p className="mt-1 break-all text-sm" style={{ color: "var(--mu)" }}>{SITE.email}</p></div>
          <div className="card p-5">
            <h4 className="font-bold">Address</h4>
            <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{SITE.address}</p>
            {SITE.hours && <p className="mt-2 text-sm" style={{ color: "var(--mu)" }}>{SITE.hours}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
