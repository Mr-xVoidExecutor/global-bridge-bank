"use client";
import { supabase } from "@/lib/supabaseClient";
import { dt } from "@/lib/format";

function download(filename: string, head: string, rows: string[]) {
  const blob = new Blob([head + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}

export default function ReportsPage() {
  async function exportCustomers() {
    const { data } = await supabase.from("profiles").select("full_name,email,phone,kyc_status,created_at,accounts(acc_no,type,balance,status)").eq("role", "user");
    const rows: string[] = [];
    (data || []).forEach((p: any) => (p.accounts || []).forEach((a: any) => rows.push([p.full_name, p.email, p.phone || "", p.kyc_status, a.acc_no, a.type, a.balance, a.status, dt(p.created_at)].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))));
    download("customers.csv", "Name,Email,Phone,KYC,Account No,Type,Balance,Status,Joined\n", rows);
  }
  async function exportTransactions() {
    const { data } = await supabase.from("transactions").select("*,accounts(acc_no,profiles(full_name))").order("created_at", { ascending: false }).limit(2000);
    const rows = (data || []).map((t: any) => [dt(t.created_at), t.accounts?.profiles?.full_name || "", t.accounts?.acc_no || "", t.kind, t.descr, t.amount, t.balance_after, t.status].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    download("transactions.csv", "Date,Customer,Account,Type,Description,Amount,Balance,Status\n", rows);
  }
  return (
    <div className="card p-4">
      <h4 className="font-semibold">Reports</h4>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn sm" onClick={exportCustomers}>Export Customers (CSV)</button>
        <button className="btn sm" onClick={exportTransactions}>Export Transactions (CSV)</button>
      </div>
    </div>
  );
}
