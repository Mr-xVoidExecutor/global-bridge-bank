"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf, tk } from "@/lib/format";
import type { Beneficiary } from "@/lib/types";

export default function TransferPage() {
  const { profile, accounts, refresh } = useAuth();
  const [accId, setAccId] = useState(accounts[0]?.id || "");
  const [idx, setIdx] = useState(0);
  const [method, setMethod] = useState(COUNTRIES[0].methods[0]);
  const [name, setName] = useState(""); const [number, setNumber] = useState(""); const [bankName, setBankName] = useState("");
  const [amount, setAmount] = useState(0);
  const [rate, setRate] = useState(0);
  const [fee, setFee] = useState({ percent: 1, min: 100 });
  const [benefs, setBenefs] = useState<Beneficiary[]>([]);
  const [saveBenef, setSaveBenef] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { setAccId(accounts[0]?.id || ""); }, [accounts]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("rates").select("rate").eq("currency", COUNTRIES[idx].currency).single().then(({ data }) => setRate(data?.rate || 0));
    supabase.from("settings").select("value").eq("key", "fee").single().then(({ data }) => data && setFee(data.value as any));
    supabase.from("beneficiaries").select("*").then(({ data }) => setBenefs((data as Beneficiary[]) || []));
  }, [idx]);

  const feeAmt = Math.max(fee.min, (amount * fee.percent) / 100);
  const net = Math.max(0, amount - feeAmt);
  const getLabel = `${nf(rate ? net / rate : 0)} ${COUNTRIES[idx].currency}`;

  function pickBenef(b: Beneficiary) {
    const ci = COUNTRIES.findIndex((c) => c.name === b.country); if (ci >= 0) setIdx(ci);
    setMethod(b.method); setName(b.name); setNumber(b.number); setBankName(b.bank_name || "");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (profile?.kyc_status !== "verified") { setMsg({ t: "err", text: "Please complete KYC verification on the Profile page before sending international transfers." }); return; }
    if (!name || !number || !(amount > 0)) { setMsg({ t: "err", text: "Please provide the recipient's name, number and a valid amount." }); return; }
    setBusy(true);
    const { error } = await supabase.rpc("send_international", {
      p_account: accId, p_country: COUNTRIES[idx].name, p_method: method, p_name: name, p_number: number,
      p_bank: bankName, p_amount: amount, p_get_label: getLabel,
    });
    if (!error && saveBenef) await supabase.rpc("add_beneficiary", { p_country: COUNTRIES[idx].name, p_method: method, p_name: name, p_number: number, p_bank: bankName });
    setBusy(false);
    if (error) setMsg({ t: "err", text: error.message });
    else { setMsg({ t: "ok", text: "Request submitted, awaiting bank approval." }); setAmount(0); setName(""); setNumber(""); setBankName(""); refresh(); }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <form onSubmit={submit} className="card p-4">
        <h4 className="font-semibold">Send Money Abroad</h4>
        <p className="mt-1 text-xs" style={{ color: "var(--mu)" }}>Once submitted, funds are held until the bank approves the request; if rejected, the amount is refunded.</p>
        <label className="label">From account</label>
        <select className="input" value={accId} onChange={(e) => setAccId(e.target.value)}>
          {accounts.map((a) => (<option key={a.id} value={a.id}>{a.type === "savings" ? "Savings" : "Current"} &middot; {a.acc_no} &middot; {tk(a.balance)}</option>))}
        </select>
        <label className="label">Country</label>
        <select className="input" value={idx} onChange={(e) => { setIdx(+e.target.value); setMethod(COUNTRIES[+e.target.value].methods[0]); }}>
          {COUNTRIES.map((c, i) => (<option key={c.name} value={i}>{c.name} ({c.currency})</option>))}
        </select>
        <label className="label">Method</label>
        <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
          {COUNTRIES[idx].methods.map((m) => (<option key={m}>{m}</option>))}
        </select>
        <label className="label">Recipient name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        <label className="label">Bank account / wallet number</label><input className="input" value={number} onChange={(e) => setNumber(e.target.value)} />
        <label className="label">Bank name &amp; SWIFT (optional)</label><input className="input" value={bankName} onChange={(e) => setBankName(e.target.value)} />
        <label className="label">Amount (BDT)</label><input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
        <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={saveBenef} onChange={(e) => setSaveBenef(e.target.checked)} /> Save this recipient</label>
        <div className="mt-3 rounded-lg p-3 text-sm" style={{ background: "var(--bg)" }}>
          Fee: <b>{tk(feeAmt)}</b> &middot; Total debited: <b>{tk(amount + feeAmt)}</b><br />Recipient receives: <b>{getLabel}</b>
        </div>
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
        <button className="btn mt-4" disabled={busy}>{busy ? "Sending..." : "Submit Request"}</button>
      </form>
      <div className="card p-4">
        <h4 className="font-semibold">Saved Recipients</h4>
        <div className="mt-2 space-y-2">
          {benefs.length ? benefs.map((b) => (
            <button key={b.id} type="button" onClick={() => pickBenef(b)} className="block w-full rounded-lg p-2 text-left text-sm" style={{ background: "var(--bg)" }}>
              <b>{b.name}</b><br />{b.country} &middot; {b.method}
            </button>
          )) : <p className="text-sm" style={{ color: "var(--mu)" }}>No saved recipients yet.</p>}
        </div>
      </div>
    </div>
  );
}
