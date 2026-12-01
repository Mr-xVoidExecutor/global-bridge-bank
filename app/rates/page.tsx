"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf, tk } from "@/lib/format";

export default function RatesPage() {
  const [rates, setRates] = useState<{ currency: string; rate: number }[]>([]);
  const [fee, setFee] = useState({ percent: 1, min: 100 });
  const [amount, setAmount] = useState(10000);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("rates").select("*").then(({ data }) => setRates((data as any) || []));
    supabase.from("settings").select("value").eq("key", "fee").single().then(({ data }) => data && setFee(data.value as any));
  }, []);

  const country = COUNTRIES[idx];
  const rate = rates.find((r) => r.currency === country.currency)?.rate || 0;
  const feeAmt = Math.max(fee.min, (amount * fee.percent) / 100);
  const net = Math.max(0, amount - feeAmt);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold">Exchange Rate &amp; Fee Calculator</h1>
      <div className="card mt-5 grid gap-4 p-5 sm:grid-cols-2">
        <div>
          <label className="label">Amount to send (BDT)</label>
          <input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
          <label className="label">Destination country</label>
          <select className="input" value={idx} onChange={(e) => setIdx(+e.target.value)}>
            {COUNTRIES.map((c, i) => (<option key={c.name} value={i}>{c.name} ({c.currency})</option>))}
          </select>
        </div>
        <div className="rounded-lg p-4 text-sm" style={{ background: "var(--bg)" }}>
          <p>Fee rate: {nf(fee.percent)}% (minimum {tk(fee.min)})</p>
          <p>Fee: <b>{tk(feeAmt)}</b></p>
          <p>Recipient receives: <b>{rate ? nf(net / rate) : "—"} {country.currency}</b></p>
        </div>
      </div>
      <div className="card mt-6 overflow-x-auto p-2">
        <table>
          <thead><tr><th>Country</th><th>Currency</th><th>Rate (BDT)</th><th>Receiving methods</th></tr></thead>
          <tbody>
            {COUNTRIES.map((c) => (
              <tr key={c.name}><td>{c.name}</td><td>{c.currency}</td><td>{nf(rates.find((r) => r.currency === c.currency)?.rate || 0)}</td><td>{c.methods.join(", ")}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs" style={{ color: "var(--mu)" }}>Rates and fees can be changed from the admin panel.</p>
    </div>
  );
}
