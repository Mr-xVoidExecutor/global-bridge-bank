"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { tk, dt } from "@/lib/format";
import type { Loan } from "@/lib/types";

export default function LoansPage() {
  const { accounts } = useAuth();
  const [kind, setKind] = useState<"loan" | "fdr">("loan");
  const [accId, setAccId] = useState(accounts[0]?.id || "");
  const [amount, setAmount] = useState(0);
  const [term, setTerm] = useState(12);
  const [purpose, setPurpose] = useState("");
  const [list, setList] = useState<Loan[]>([]);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() { const { data } = await supabase.from("loans").select("*").order("created_at", { ascending: false }); setList((data as Loan[]) || []); }
  useEffect(() => { load(); setAccId(accounts[0]?.id || ""); }, [accounts]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!(amount > 0)) { setMsg({ t: "err", text: "Please enter a valid amount." }); return; }
    setBusy(true);
    const { error } = await supabase.rpc("request_loan", { p_kind: kind, p_account: accId, p_amount: amount, p_term: term, p_purpose: purpose });
    setBusy(false);
    if (error) setMsg({ t: "err", text: error.message });
    else { setMsg({ t: "ok", text: "Application submitted." }); setAmount(0); setPurpose(""); load(); }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={submit} className="card p-4">
        <h4 className="font-semibold">Apply for a Loan or Fixed Deposit (FDR)</h4>
        <label className="label">Type</label>
        <select className="input" value={kind} onChange={(e) => setKind(e.target.value as any)}>
          <option value="loan">Personal Loan</option><option value="fdr">Fixed Deposit (FDR)</option>
        </select>
        <label className="label">Account</label>
        <select className="input" value={accId} onChange={(e) => setAccId(e.target.value)}>
          {accounts.map((a) => (<option key={a.id} value={a.id}>{a.acc_no} &middot; {tk(a.balance)}</option>))}
        </select>
        <label className="label">Amount (BDT)</label><input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
        <label className="label">Term (months)</label><input className="input" type="number" min={1} value={term} onChange={(e) => setTerm(+e.target.value || 1)} />
        <label className="label">Purpose / note</label><input className="input" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
        <button className="btn mt-4" disabled={busy}>Submit Application</button>
      </form>
      <div className="card p-4">
        <h4 className="font-semibold">Application History</h4>
        <div className="mt-2 space-y-2">
          {list.length ? list.map((l) => (
            <div key={l.id} className="rounded-lg p-2 text-sm" style={{ background: "var(--bg)" }}>
              <div className="flex justify-between"><b>{l.kind === "fdr" ? "FDR" : "Loan"} &middot; {tk(l.amount)}</b><span className="tag">{l.status}</span></div>
              <div style={{ color: "var(--mu)" }}>{l.term_months} months &middot; {dt(l.created_at)}</div>
              {l.admin_note && <div className="mt-1">Note: {l.admin_note}</div>}
            </div>
          )) : <p className="text-sm" style={{ color: "var(--mu)" }}>No applications yet.</p>}
        </div>
      </div>
    </div>
  );
}
