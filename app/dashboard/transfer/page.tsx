"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf, tk, fmtAcc } from "@/lib/format";
import { Icon } from "@/components/icons";
import { PickSelect, type Opt } from "@/components/pick-select";
import type { Beneficiary } from "@/lib/types";

type Mode = "bank" | "wallet";
const MODE_LABEL: Record<Mode, string> = { bank: "Bank account", wallet: "Mobile wallet" };

export default function TransferPage() {
  const { profile, accounts, refresh } = useAuth();
  const [accId, setAccId] = useState(accounts[0]?.id || "");
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<Mode>("bank");
  const [provider, setProvider] = useState("");
  const [name, setName] = useState(""); const [number, setNumber] = useState(""); const [extra, setExtra] = useState("");
  const [amount, setAmount] = useState(0);
  const [rate, setRate] = useState(0);
  const [fee, setFee] = useState({ percent: 1, min: 100 });
  const [benefs, setBenefs] = useState<Beneficiary[]>([]);
  const [saveBenef, setSaveBenef] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const country = COUNTRIES[idx];
  useEffect(() => { setAccId(accounts[0]?.id || ""); }, [accounts]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("rates").select("rate").eq("currency", country.currency).single().then(({ data }) => setRate(data?.rate || 0));
  }, [country.currency]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("settings").select("value").eq("key", "fee").single().then(({ data }) => data && setFee(data.value as any));
    supabase.from("beneficiaries").select("*").then(({ data }) => setBenefs((data as Beneficiary[]) || []));
  }, []);

  const feeAmt = Math.max(fee.min, (amount * fee.percent) / 100);
  const net = Math.max(0, amount - feeAmt);
  const getLabel = `${nf(rate ? net / rate : 0)} ${country.currency}`;

  const countryOpts: Opt[] = COUNTRIES.map((c, i) => ({ key: String(i), label: c.name, code: c.code, color: "#0A4FA8", noImg: true }));
  const providerOpts: Opt[] = (mode === "wallet" ? country.wallets : country.banks).map((p) => ({ key: p.name, label: p.name, color: p.color }));

  function pickCountry(k: string) { setIdx(+k); setProvider(""); }
  function pickMode(m: Mode) { setMode(m); setProvider(""); }
  function pickBenef(b: Beneficiary) {
    const ci = COUNTRIES.findIndex((c) => c.name === b.country); if (ci >= 0) setIdx(ci);
    const m: Mode = b.method === MODE_LABEL.wallet ? "wallet" : "bank";
    setMode(m); setProvider((b.bank_name || "").split(" · ")[0]); setName(b.name); setNumber(b.number); setExtra("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (profile?.kyc_status !== "verified") { setMsg({ t: "err", text: "Please complete KYC verification on the Profile page before sending international transfers." }); return; }
    if (!provider) { setMsg({ t: "err", text: `Please choose a ${mode === "wallet" ? "mobile wallet" : "bank"}.` }); return; }
    if (!name || !number || !(amount > 0)) { setMsg({ t: "err", text: "Please provide the recipient's name, number and a valid amount." }); return; }
    const bankField = extra ? `${provider} · ${extra}` : provider;
    setBusy(true);
    const { error } = await supabase.rpc("send_international", {
      p_account: accId, p_country: country.name, p_method: MODE_LABEL[mode], p_name: name, p_number: number,
      p_bank: bankField, p_amount: amount, p_get_label: getLabel,
    });
    if (!error && saveBenef) await supabase.rpc("add_beneficiary", { p_country: country.name, p_method: MODE_LABEL[mode], p_name: name, p_number: number, p_bank: bankField });
    setBusy(false);
    if (error) setMsg({ t: "err", text: error.message });
    else { setMsg({ t: "ok", text: "Request submitted, awaiting bank approval." }); setAmount(0); setName(""); setNumber(""); setExtra(""); setProvider(""); refresh(); }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <form onSubmit={submit} className="card p-4">
        <h2 className="flex items-center gap-2 font-semibold"><Icon name="send" size={18} />Send money abroad</h2>
        <p className="mt-1 text-xs" style={{ color: "var(--mu)" }}>Once submitted, funds are held until the bank approves the request; if rejected, the amount is refunded.</p>

        <label className="label">From account</label>
        <select className="input" value={accId} onChange={(e) => setAccId(e.target.value)}>
          {accounts.map((a) => (<option key={a.id} value={a.id}>{a.type === "savings" ? "Savings" : "Current"} &middot; {fmtAcc(a.acc_no)} &middot; {tk(a.balance)}</option>))}
        </select>

        <div className="mt-2"><PickSelect label="Country" value={String(idx)} options={countryOpts} onChange={pickCountry} /></div>

        <label className="label">Send to</label>
        <div className="seg">
          {(["bank", "wallet"] as Mode[]).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => pickMode(m)}>
              <Icon name={m === "bank" ? "bank" : "wallet"} size={18} />{MODE_LABEL[m]}
            </button>
          ))}
        </div>

        <div className="mt-2">
          <PickSelect label={mode === "wallet" ? `Mobile wallet in ${country.name}` : `Bank in ${country.name}`}
                      value={provider} options={providerOpts} onChange={setProvider}
                      placeholder={mode === "wallet" ? "Choose a mobile wallet" : "Choose a bank"} />
        </div>

        <label className="label">Recipient name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        <label className="label">{mode === "wallet" ? "Wallet number (mobile)" : "Account number / IBAN"}</label>
        <input className="input" inputMode={mode === "wallet" ? "tel" : undefined} value={number} onChange={(e) => setNumber(e.target.value)} />
        {mode === "bank" && (<><label className="label">Branch or SWIFT (optional)</label><input className="input" value={extra} onChange={(e) => setExtra(e.target.value)} /></>)}
        <label className="label">Amount (BDT)</label><input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
        <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={saveBenef} onChange={(e) => setSaveBenef(e.target.checked)} /> Save this recipient</label>
        <div className="mt-3 rounded-lg p-3 text-sm" style={{ background: "var(--bg)" }}>
          Fee: <b>{tk(feeAmt)}</b> &middot; Total debited: <b>{tk(amount + feeAmt)}</b><br />Recipient receives: <b>{getLabel}</b>
        </div>
        {msg && <div className="mt-3 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
        <button className="btn mt-4" disabled={busy}>{busy ? "Sending..." : "Submit Request"}</button>
      </form>

      <div className="card p-4">
        <h3 className="flex items-center gap-2 font-semibold"><Icon name="users" size={18} />Saved recipients</h3>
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
