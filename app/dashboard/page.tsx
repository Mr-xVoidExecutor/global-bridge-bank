"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { tk, dt, fmtAcc } from "@/lib/format";
import { Icon } from "@/components/icons";
import { MENU } from "@/lib/menu";
import type { Tx } from "@/lib/types";

export default function DashboardHome() {
  const { accounts } = useAuth();
  const [rows, setRows] = useState<Tx[]>([]);

  useEffect(() => {
    if (!accounts.length) return;
    supabase.from("transactions").select("*").in("account_id", accounts.map((a) => a.id))
      .order("created_at", { ascending: false }).limit(5)
      .then(({ data }) => setRows((data as Tx[]) || []));
  }, [accounts]);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {accounts.map((a, i) => (
          <div key={a.id} className={`ac-card ${i % 2 ? "cu" : ""}`}>
            <div className="flex items-center justify-between text-sm">
              <span>{a.type === "savings" ? "Savings" : "Current"} account</span>
              <span className="pill" style={{ background: "rgba(255,255,255,.95)" }}>{a.status === "active" ? "Active" : "Frozen"}</span>
            </div>
            <div className="no">{fmtAcc(a.acc_no)}</div>
            <b>{tk(a.balance)}</b>
          </div>
        ))}
        {!accounts.length && <div className="card p-4 text-sm">No accounts found.</div>}
      </div>

      {MENU.map((sec) => (
        <section key={sec.title} className="card p-4" aria-label={sec.title}>
          <h2 className="mb-3 text-base font-bold">{sec.title}</h2>
          <div className="menu-grid">
            {sec.items.map((it) => {
              const style = { ["--tone" as string]: sec.tone } as React.CSSProperties;
              const body = (<><span className="mi" style={style}><Icon name={it.icon} size={22} /></span><span>{it.label}</span>{it.soon && <em className="soon">Soon</em>}</>);
              return it.soon
                ? <div key={it.href} className="mt" aria-disabled="true">{body}</div>
                : <Link key={it.href} href={it.href} className="mt">{body}</Link>;
            })}
          </div>
        </section>
      ))}

      <div className="card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Recent transactions</h2>
          <Link href="/dashboard/statement" className="text-sm" style={{ color: "var(--pr)" }}>View all</Link>
        </div>
        <div className="mt-2">
          {rows.map((t) => {
            const credit = Number(t.amount) > 0;
            return (
              <div key={t.id} className="tx">
                <span className={`b ${credit ? "cr" : "dr"}`}><Icon name={credit ? "swap" : "send"} size={18} /></span>
                <div className="m"><b>{t.descr || t.kind}</b><span>{dt(t.created_at)} · {t.status}</span></div>
                <span className={`am ${credit ? "cr" : "dr"}`}>{credit ? "+" : "−"}{tk(Math.abs(Number(t.amount))).replace("BDT ", "")}</span>
              </div>
            );
          })}
          {!rows.length && <div className="text-sm" style={{ color: "var(--mu)" }}>No transactions yet.</div>}
        </div>
      </div>
    </div>
  );
}
