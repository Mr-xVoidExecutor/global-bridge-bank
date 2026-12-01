"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { tk, dt } from "@/lib/format";
import type { Tx } from "@/lib/types";

export default function StatementPage() {
  const { accounts } = useAuth();
  const [accId, setAccId] = useState("all");
  const [status, setStatus] = useState("all");
  const [rows, setRows] = useState<Tx[]>([]);

  useEffect(() => {
    if (!accounts.length) return;
    const ids = accId === "all" ? accounts.map((a) => a.id) : [accId];
    supabase.from("transactions").select("*").in("account_id", ids).order("created_at", { ascending: false }).then(({ data }) => setRows((data as Tx[]) || []));
  }, [accounts, accId]);

  const filtered = status === "all" ? rows : rows.filter((r) => r.status === status);

  function exportCsv() {
    const head = "Date,Type,Description,Amount,Balance,Status\n";
    const body = filtered.map((t) => [dt(t.created_at), t.kind, `"${(t.descr || "").replace(/"/g, '""')}"`, t.amount, t.balance_after, t.status].join(",")).join("\n");
    const blob = new Blob([head + body], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "statement.csv"; a.click();
  }

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">Statement</h4>
        <div className="flex gap-2">
          <select className="input" style={{ width: "auto" }} value={accId} onChange={(e) => setAccId(e.target.value)}>
            <option value="all">All accounts</option>
            {accounts.map((a) => (<option key={a.id} value={a.id}>{a.acc_no}</option>))}
          </select>
          <select className="input" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option><option value="pending">Pending</option><option value="completed">Completed</option><option value="rejected">Rejected</option>
          </select>
          <button className="btn sm" onClick={exportCsv}>Download CSV</button>
          <button className="btn outline sm" onClick={() => window.print()}>Print / PDF</button>
        </div>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table>
          <thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Amount</th><th>Balance</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.length ? filtered.map((t) => (
              <tr key={t.id}><td>{dt(t.created_at)}</td><td>{t.kind}</td><td style={{ whiteSpace: "normal", minWidth: 200 }}>{t.descr}</td>
                <td className={t.amount >= 0 ? "cr" : "dr"}>{t.amount >= 0 ? "+" : "-"}{tk(Math.abs(t.amount))}</td><td>{tk(t.balance_after)}</td><td><span className="tag">{t.status}</span></td></tr>
            )) : (<tr><td colSpan={6}>No transactions.</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
