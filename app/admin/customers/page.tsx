"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/auth";
import { adminApi } from "@/lib/api";
import { tk, fmtAcc } from "@/lib/format";

type Row = { id: string; full_name: string; email: string; kyc_status: string; accounts: { acc_no: string; balance: number; status: string }[] };

export default function CustomersPage() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);

  async function load() {
    const { data } = await supabase.from("profiles").select("id,full_name,email,kyc_status,accounts(acc_no,balance,status)").eq("role", "user").order("created_at", { ascending: false });
    setRows((data as any) || []);
  }
  useEffect(() => { load(); }, []);

  async function resetPin(r: Row) {
    const pin = window.prompt(`Set a new 6-digit PIN for ${r.full_name || r.email}`);
    if (pin === null) return;
    if (!/^\d{6}$/.test(pin.trim())) { setMsg({ t: "err", text: "The PIN must be exactly 6 digits." }); return; }
    try {
      await adminApi({ action: "set_pin", id: r.id, pin: pin.trim() });
      setMsg({ t: "ok", text: `PIN updated for ${r.full_name || r.email}.` });
    } catch (e: any) { setMsg({ t: "err", text: e.message }); }
  }

  const filtered = rows.filter((r) => !q || r.full_name?.toLowerCase().includes(q.toLowerCase()) || r.email?.toLowerCase().includes(q.toLowerCase()) || r.accounts?.some((a) => a.acc_no.includes(q.replace(/\D/g, "") || "\u0000")));

  return (
    <div>
      <div className="adm-pagehead">
        <div><h2>Customers</h2><p>{rows.length} account holders in total</p></div>
        {profile?.role === "admin" && <Link href="/admin/customers/new" className="btn sm">+ Open new account</Link>}
      </div>
      {msg && <div className="card mb-3 p-3 text-sm" style={{ color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
      <div className="card p-4">
        <input className="input" placeholder="Search name, email or account number" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="mt-3 overflow-x-auto">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Accounts</th><th>Total balance</th><th>KYC</th><th></th></tr></thead>
            <tbody>
              {filtered.length ? filtered.map((r) => (
                <tr key={r.id}>
                  <td className="font-semibold">{r.full_name}</td><td>{r.email}</td>
                  <td>{(r.accounts || []).map((a) => fmtAcc(a.acc_no)).join(", ")}</td>
                  <td>{tk((r.accounts || []).reduce((s, a) => s + Number(a.balance), 0))}</td>
                  <td><span className="tag">{r.kyc_status}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <Link href={`/admin/customers/${r.id}`} className="btn sm">Manage</Link>
                      {profile?.role === "admin" && <button type="button" className="btn outline sm" onClick={() => resetPin(r)}>Reset PIN</button>}
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan={6}>No customers found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
