"use client";
import { useAuth } from "@/lib/auth";
import { tk, fmtAcc, dateOnly } from "@/lib/format";
import { Icon } from "@/components/icons";

export default function AccountsPage() {
  const { accounts } = useAuth();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {accounts.map((a) => (
        <div key={a.id} className="card p-4">
          <h2 className="flex items-center gap-2 font-semibold"><Icon name={a.type === "savings" ? "bank" : "card"} size={18} />{a.type === "savings" ? "Savings" : "Current"} account</h2>
          <div className="sum mt-3">
            <div><span>Account number</span><b>{fmtAcc(a.acc_no)}</b></div>
            <div><span>Balance</span><b>{tk(a.balance)}</b></div>
            <div><span>Currency</span><b>{a.currency}</b></div>
            <div><span>Status</span><span className={`pill ${a.status === "active" ? "ok" : "er"}`}>{a.status === "active" ? "Active" : "Frozen"}</span></div>
            <div><span>Opened</span><b>{dateOnly(a.created_at)}</b></div>
          </div>
          <h3 className="mt-3 flex items-center gap-2 text-sm font-semibold"><Icon name="gauge" size={16} />Transaction limits</h3>
          <div className="sum mt-2">
            <div><span>Daily limit</span><b>{tk(a.daily_limit)}</b></div>
            <div><span>Monthly limit</span><b>{tk(a.monthly_limit)}</b></div>
          </div>
        </div>
      ))}
      {!accounts.length && <div className="card p-4 text-sm">No accounts found.</div>}
    </div>
  );
}
