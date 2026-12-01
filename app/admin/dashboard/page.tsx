"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/auth";
import { tk, nf, dt } from "@/lib/format";

type Pending = { id: number; kind: string; amount: number; created_at: string; accounts: { acc_no: string } | null };

export default function AdminDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ customers: 0, deposits: 0, pendingTx: 0, pendingLoans: 0, pendingKyc: 0, newMsgs: 0 });
  const [pending, setPending] = useState<Pending[]>([]);

  useEffect(() => {
    (async () => {
      const [profiles, accounts, tx, loans, msgs, latest] = await Promise.all([
        supabase.from("profiles").select("id,kyc_status").eq("role", "user"),
        supabase.from("accounts").select("balance"),
        supabase.from("transactions").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("loans").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("messages").select("id", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("transactions").select("id,kind,amount,created_at,accounts(acc_no)").eq("status", "pending").order("created_at", { ascending: false }).limit(5),
      ]);
      const deposits = (accounts.data || []).reduce((s, a: any) => s + Number(a.balance), 0);
      const pendingKyc = (profiles.data || []).filter((p: any) => p.kyc_status === "pending").length;
      setStats({ customers: profiles.data?.length || 0, deposits, pendingTx: tx.count || 0, pendingLoans: loans.count || 0, pendingKyc, newMsgs: msgs.count || 0 });
      setPending((latest.data as any) || []);
    })();
  }, []);

  const cards = [
    ["Total customers", nf(stats.customers), "/admin/customers", "#0F766E"],
    ["Total deposits", tk(stats.deposits), "/admin/reports", "#2563EB"],
    ["Pending transactions", nf(stats.pendingTx), "/admin/transactions", "#D97706"],
    ["Loan / FDR requests", nf(stats.pendingLoans), "/admin/loans", "#7C3AED"],
    ["Pending KYC reviews", nf(stats.pendingKyc), "/admin/customers", "#DB2777"],
    ["New messages", nf(stats.newMsgs), "/admin/messages", "#0891B2"],
  ] as const;

  return (
    <div className="space-y-5">
      <div className="adm-pagehead">
        <div><h2>Welcome back{profile?.full_name ? `, ${profile.full_name}` : ""}</h2><p>Here is what needs your attention today.</p></div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value, href, bar]) => (
          <Link key={label} href={href} className="card hover adm-stat" style={{ ["--bar" as any]: bar }}>
            <small>{label}</small><b>{value}</b>
          </Link>
        ))}
      </div>

      <div>
        <div className="label">Quick actions</div>
        <div className="mt-1 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {profile?.role === "admin" && <Link href="/admin/customers/new" className="adm-quick">＋ Open new account</Link>}
          <Link href="/admin/transactions" className="adm-quick">✓ Review transactions</Link>
          <Link href="/admin/loans" className="adm-quick">▤ Review loans</Link>
          <Link href="/admin/reports" className="adm-quick">⇩ Download reports</Link>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between"><h4>Pending transactions</h4><Link href="/admin/transactions" className="text-sm font-semibold" style={{ color: "var(--pr)" }}>View all</Link></div>
        <div className="mt-3 overflow-x-auto">
          <table>
            <thead><tr><th>Date</th><th>Account</th><th>Type</th><th>Amount</th></tr></thead>
            <tbody>
              {pending.length ? pending.map((t) => (
                <tr key={t.id}><td>{dt(t.created_at)}</td><td>{t.accounts?.acc_no}</td><td>{t.kind}</td><td className={t.amount >= 0 ? "cr" : "dr"}>{tk(Math.abs(t.amount))}</td></tr>
              )) : <tr><td colSpan={4}>Nothing pending. All clear.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
