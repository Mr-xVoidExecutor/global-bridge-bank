"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { tk, dt } from "@/lib/format";

type Row = { id: number; kind: string; descr: string; amount: number; balance_after: number; status: string; created_at: string; accounts: { acc_no: string; profiles: { full_name: string } } };

export default function TransactionsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState("pending");

  async function load() {
    let q = supabase.from("transactions").select("*,accounts(acc_no,profiles(full_name))").order("created_at", { ascending: false }).limit(300);
    if (status !== "all") q = q.eq("status", status);
    const { data } = await q; setRows((data as any) || []);
  }
  useEffect(() => { load(); }, [status]);

  async function review(id: number, ok: boolean) {
    const { error } = await supabase.rpc("admin_review_tx", { p_tx: id, p_ok: ok });
    if (!error) load(); else alert(error.message);
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold">Transactions</h4>
        <select className="input" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">Pending</option><option value="completed">Completed</option><option value="rejected">Rejected</option><option value="all">All</option>
        </select>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table>
          <thead><tr><th>Date</th><th>Customer</th><th>Account</th><th>Type</th><th>Description</th><th>Amount</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map((t) => (
              <tr key={t.id}>
                <td>{dt(t.created_at)}</td><td>{t.accounts?.profiles?.full_name}</td><td>{t.accounts?.acc_no}</td><td>{t.kind}</td>
                <td style={{ whiteSpace: "normal", minWidth: 220 }}>{t.descr}</td>
                <td className={t.amount >= 0 ? "cr" : "dr"}>{t.amount >= 0 ? "+" : "-"}{tk(Math.abs(t.amount))}</td>
                <td><span className="tag">{t.status}</span></td>
                <td>{t.status === "pending" && (<><button className="btn sm" onClick={() => review(t.id, true)}>Approve</button> <button className="btn danger sm" onClick={() => review(t.id, false)}>Reject</button></>)}</td>
              </tr>
            )) : (<tr><td colSpan={8}>No transactions.</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
