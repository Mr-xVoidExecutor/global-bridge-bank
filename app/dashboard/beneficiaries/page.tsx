"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import type { Beneficiary } from "@/lib/types";

export default function BeneficiariesPage() {
  const [list, setList] = useState<Beneficiary[]>([]);
  const [form, setForm] = useState({ country: COUNTRIES[0].name, method: COUNTRIES[0].methods[0], name: "", number: "", bank_name: "" });
  const [msg, setMsg] = useState<string | null>(null);

  async function load() { const { data } = await supabase.from("beneficiaries").select("*").order("created_at", { ascending: false }); setList((data as Beneficiary[]) || []); }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.number) { setMsg("Please provide a name and a number."); return; }
    const { error } = await supabase.rpc("add_beneficiary", { p_country: form.country, p_method: form.method, p_name: form.name, p_number: form.number, p_bank: form.bank_name });
    if (error) setMsg(error.message); else { setForm({ ...form, name: "", number: "", bank_name: "" }); setMsg(null); load(); }
  }
  async function remove(id: string) { await supabase.rpc("delete_beneficiary", { p_id: id }); load(); }
  const country = COUNTRIES.find((c) => c.name === form.country) || COUNTRIES[0];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={add} className="card p-4">
        <h4 className="font-semibold">Add a New Recipient</h4>
        <label className="label">Country</label>
        <select className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value, method: (COUNTRIES.find((c) => c.name === e.target.value) || COUNTRIES[0]).methods[0] })}>
          {COUNTRIES.map((c) => (<option key={c.name}>{c.name}</option>))}
        </select>
        <label className="label">Method</label>
        <select className="input" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
          {country.methods.map((m) => (<option key={m}>{m}</option>))}
        </select>
        <label className="label">Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label className="label">Number</label><input className="input" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
        <label className="label">Bank name (optional)</label><input className="input" value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} />
        {msg && <div className="mt-2 text-sm" style={{ color: "var(--er)" }}>{msg}</div>}
        <button className="btn sm mt-3">Add</button>
      </form>
      <div className="card p-4">
        <h4 className="font-semibold">Saved Recipients</h4>
        <div className="mt-2 space-y-2">
          {list.length ? list.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-lg p-2" style={{ background: "var(--bg)" }}>
              <div className="text-sm"><b>{b.name}</b><br />{b.country} &middot; {b.method} &middot; {b.number}</div>
              <button className="btn danger sm" onClick={() => remove(b.id)}>Remove</button>
            </div>
          )) : <p className="text-sm" style={{ color: "var(--mu)" }}>No recipients saved.</p>}
        </div>
      </div>
    </div>
  );
}
