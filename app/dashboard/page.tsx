"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { tk, dt, fmtAcc } from "@/lib/format";
import type { Tx } from "@/lib/types";

export default function DashboardOverview() {
  const { accounts } = useAuth();
  const [rows, setRows] = useState<Tx[]>([]);

  useEffect(() => {
    if (!accounts.length) return;
    supabase
      .from("transactions")
      .select("*")
      .in("account_id", accounts.map((a) => a.id))
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => setRows((data as Tx[]) || []));
  }, [accounts]);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {accounts.map((a) => (
          <div key={a.id} className="card p-4">
            <div className="flex items-center justify-between">
              <span className="tag">{a.type === "savings" ? "Savings" : "Current"}</span>
              <span className="text-xs" style={{ color: "var(--mu)" }}>{a.status === "active" ? "Active" : "Frozen"}</span>
            </div>
            <div className="mt-3 text-sm" style={{ color: "var(--mu)" }}>Account No: {fmtAcc(a.acc_no)}</div>
            <div className="mt-1 text-2xl font-bold">{tk(a.balance)}</div>
          </div>
        ))}
        {!accounts.length && <div className="card p-4 text-sm">No accounts found.</div>}
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Recent transactions</h4>
          <Link href="/dashboard/statement" className="text-sm" style={{ color: "var(--pr)" }}>View all</Link>
        </div>
        <div className="mt-3 grid gap-2">
          {rows.map((t) => (
            <div key={t.id} className="flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <div className="truncate font-medium">{t.descr || t.kind}</div>
                <div className="text-xs" style={{ color: "var(--mu)" }}>{dt(t.created_at)} · {t.status}</div>
              </div>
              <div className="shrink-0 font-semibold">{tk(t.amount)}</div>
            </div>
          ))}
          {!rows.length && <div className="text-sm" style={{ color: "var(--mu)" }}>No transactions yet.</div>}
        </div>
      </div>
    </div>
  );
}
