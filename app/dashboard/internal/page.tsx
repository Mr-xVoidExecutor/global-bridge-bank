"use client";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { tk } from "@/lib/format";

export default function InternalTransferPage() {
  const { accounts, refresh } = useAuth();
  const [from, setFrom] = useState(accounts[0]?.id || "");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!to || !(amount > 0)) { setMsg({ t: "err", text: "Please provide the recipient account number and a valid amount." }); return; }
    setBusy(true);
    const { error } = await supabase.rpc("internal_transfer", { p_from: from, p_to_acc_no: to.trim(), p_amount: amount, p_note: note });
    setBusy(false);
    if (error) setMsg({ t: "err", text: error.message });
    else { setMsg({ t: "ok", text: "Transfer completed." }); setAmount(0); setTo(""); setNote(""); refresh(); }
  }

  if (accounts.length < 2) return <div className="card p-4 text-sm" style={{ color: "var(--mu)" }}>You need a second account of your own to transfer between accounts. Contact the bank to open another account.</div>;

  return (
    <form onSubmit={submit} className="card max-w-md p-4">
      <h4 className="font-semibold">Transfer Between My Own Accounts</h4>
      <label className="label">From account</label>
      <select className="input" value={from} onChange={(e) => setFrom(e.target.value)}>
        {accounts.map((a) => (<option key={a.id} value={a.id}>{a.type === "savings" ? "Savings" : "Current"} &middot; {a.acc_no} &middot; {tk(a.balance)}</option>))}
      </select>
      <label className="label">To account number</label>
      <select className="input" value={to} onChange={(e) => setTo(e.target.value)}>
        <option value="">Select</option>
        {accounts.filter((a) => a.id !== from).map((a) => (<option key={a.id} value={a.acc_no}>{a.type === "savings" ? "Savings" : "Current"} &middot; {a.acc_no}</option>))}
      </select>
      <label className="label">Amount (BDT)</label><input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
      <label className="label">Note (optional)</label><input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
      {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
      <button className="btn mt-4" disabled={busy}>Transfer</button>
    </form>
  );
}
