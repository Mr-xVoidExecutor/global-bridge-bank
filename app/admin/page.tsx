"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { tk, nf } from "@/lib/format";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ customers: 0, deposits: 0, pendingTx: 0, pendingLoans: 0, pendingKyc: 0, newMsgs: 0 });

  useEffect(() => {
    (async () => {
      const [profiles, accounts, tx, loans, msgs] = await Promise.all([
        supabase.from("profiles").select("id,kyc_status").eq("role", "user"),
        supabase.from("accounts").select("balance"),
        supabase.from("transactions").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("loans").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("messages").select("id", { count: "exact", head: true }).eq("status", "new"),
      ]);
      const deposits = (accounts.data || []).reduce((s, a: any) => s + Number(a.balance), 0);
      const pendingKyc = (profiles.data || []).filter((p: any) => p.kyc_status === "pending").length;
      setStats({
        customers: profiles.data?.length || 0, deposits, pendingTx: tx.count || 0, pendingLoans: loans.count || 0,
        pendingKyc, newMsgs: msgs.count || 0,
      });
    })();
  }, []);

  const cards = [
    ["Total customers", nf(stats.customers), "/admin/customers"],
    ["Total deposits", tk(stats.deposits), "/admin/reports"],
    ["Pending transactions", nf(stats.pendingTx), "/admin/transactions"],
    ["Pending loan/FDR applications", nf(stats.pendingLoans), "/admin/loans"],
    ["Pending KYC reviews", nf(stats.pendingKyc), "/admin/customers"],
    ["New contact messages", nf(stats.newMsgs), "/admin/messages"],
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map(([label, value, href]) => (
        <Link key={label} href={href} className="card p-4 hover:opacity-90">
          <div className="text-sm" style={{ color: "var(--mu)" }}>{label}</div>
          <div className="mt-1 text-2xl font-bold" style={{ color: "var(--pr)" }}>{value}</div>
        </Link>
      ))}
    </div>
  );
}
