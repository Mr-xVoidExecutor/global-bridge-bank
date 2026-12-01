"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/auth";
import { adminApi } from "@/lib/api";
import { tk } from "@/lib/format";

type Row = { id: string; full_name: string; email: string; kyc_status: string; accounts: { acc_no: string; balance: number; status: string }[] };

export default function CustomersPage() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ full_name: "", email: "", password: "", phone: "", acc_type: "savings", deposit: "0" });
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data } = await supabase.from("profiles").select("id,full_name,email,kyc_status,accounts(acc_no,balance,status)").eq("role", "user").order("created_at", { ascending: false });
    setRows((data as any) || []);
  }
  useEffect(() => { load(); }, []);

  async function createCustomer(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    if (!/^\d{6}$/.test(form.password)) { setMsg({ t: "err", text: "The PIN must be exactly 6 digits." }); setBusy(false); return; }
    try {
      const res = await adminApi({ action: "create", full_name: form.full_name, email: form.email, password: form.password, phone: form.phone, acc_type: form.acc_type, deposit: form.deposit });
      setForm({ full_name: "", email: "", password: "", phone: "", acc_type: "savings", deposit: "0" });
      setMsg({ t: "ok", text: `Account opened. Account number: ${res.acc_no || "(see list below)"} — give the PIN to the account holder.` });
      load();
    } catch (e: any) { setMsg({ t: "err", text: e.message }); }
    setBusy(false);
  }

  async function resetPin(r: Row) {
    const pin = window.prompt(`Set a new 6-digit PIN for ${r.full_name || r.email}`);
    if (pin === null) return;
    if (!/^\d{6}$/.test(pin.trim())) { setMsg({ t: "err", text: "The PIN must be exactly 6 digits." }); return; }
    try {
      await adminApi({ action: "set_pin", id: r.id, pin: pin.trim() });
      setMsg({ t: "ok", text: `PIN updated for ${r.full_name || r.email}.` });
    } catch (e: any) { setMsg({ t: "err", text: e.message }); }
  }

  const filtered = rows.filter((r) => !q || r.full_name?.toLowerCase().includes(q.toLowerCase()) || r.email?.toLowerCase().includes(q.toLowerCase()) || r.accounts?.some((a) => a.acc_no.includes(q)));

  return (
    <div className="space-y-4">
      {msg && <div className="card p-3 text-sm" style={{ color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
      {profile?.role === "admin" && (
        <form onSubmit={createCustomer} className="card p-4">
          <h4 className="font-semibold">Open a New Account</h4>
          <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div><label className="label">Full name</label><input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
            <div><label className="label">Email (optional)</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className="label">Login PIN (6 digits)</label><input className="input" inputMode="numeric" maxLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value.replace(/\D/g, "") })} /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className="label">Account type</label>
              <select className="input" value={form.acc_type} onChange={(e) => setForm({ ...form, acc_type: e.target.value })}><option value="savings">Savings</option><option value="current">Current</option></select>
            </div>
            <div><label className="label">Initial deposit (BDT)</label><input className="input" type="number" min={0} value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} /></div>
          </div>
          <button className="btn sm mt-3" disabled={busy}>Open Account</button>
        </form>
      )}
      <div className="card p-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold">Account Holders ({filtered.length})</h4>
          <input className="input" style={{ width: 240 }} placeholder="Search name, email or account no." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="mt-3 overflow-x-auto">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Accounts</th><th>Total balance</th><th>KYC</th><th></th></tr></thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>{r.full_name}</td><td>{r.email}</td>
                  <td>{(r.accounts || []).map((a) => a.acc_no).join(", ")}</td>
                  <td>{tk((r.accounts || []).reduce((s, a) => s + Number(a.balance), 0))}</td>
                  <td><span className="tag">{r.kyc_status}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <Link href={`/admin/customers/${r.id}`} className="btn sm">Manage</Link>
                      {profile?.role === "admin" && <button type="button" className="btn outline sm" onClick={() => resetPin(r)}>Reset PIN</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
