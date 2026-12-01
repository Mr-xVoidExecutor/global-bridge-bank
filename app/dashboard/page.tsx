"use client";
import { useAuth } from "@/lib/auth";
import { tk, dt } from "@/lib/format";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Tx } from "@/lib/types";

export default function DashboardOverview() {
  const { profile, accounts } = useAuth();
  const [recent, setRecent] = useState<Tx[]>([]);

  useEffect(() => {
    if (!accounts.length) return;
    supabase.from("transactions").select("*").in("account_id", accounts.map((a) => a.id))
      .order("created_at", { ascending: false }).limit(5).then(({ data }) => setRecent((data as Tx[]) || []));
  }, [accounts]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card p-4">
        <h4 className="font-semibold">My Accounts</h4>
        <div className="mt-2 space-y-2">
          {accounts.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-lg p-2" style={{ background: "var(--bg)" }}>
              <div>
                <div className="font-medium">{a.type === "savings" ? "Savings" : "Current"} &middot; {a.acc_no}</div>
                <div className="text-xs" style={{ color: "var(--mu)" }}>SWIFT: GBITBDDH &middot; Status: {a.status === "active" ? "Active" : "Frozen"}</div>
              </div>
              <div className="font-semibold">{tk(a.balance)}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card p-4">
        <h4 className="font-semibold">Personal Information</h4>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt style={{ color: "var(--mu)" }}>Name</dt><dd>{profile?.full_name}</dd>
          <dt style={{ color: "var(--mu)" }}>Email</dt><dd>{profile?.email}</dd>
          <dt style={{ color: "var(--mu)" }}>Phone</dt><dd>{profile?.phone || "-"}</dd>
          <dt style={{ color: "var(--mu)" }}>NID</dt><dd>{profile?.nid || "-"}</dd>
          <dt style={{ color: "var(--mu)" }}>Address</dt><dd>{profile?.addr || "-"}</dd>
        </dl>
      </div>
      <div className="card p-4 lg:col-span-2">
        <h4 className="font-semibold">Recent Transactions</h4>
        <div className="mt-2 overflow-x-auto">
          <table>
            <thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {recent.length ? recent.map((t) => (
                <tr key={t.id}><td>{dt(t.created_at)}</td><td>{t.kind}</td><td style={{ whiteSpace: "normal", minWidth: 200 }}>{t.descr}</td>
                  <td className={t.amount >= 0 ? "cr" : "dr"}>{t.amount >= 0 ? "+" : "-"}{tk(Math.abs(t.amount))}</td><td><span className="tag">{t.status}</span></td></tr>
              )) : (<tr><td colSpan={5}>No transactions yet.</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
