"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { nf } from "@/lib/format";

export default function AdminRatesPage() {
  const [rates, setRates] = useState<{ currency: string; rate: number }[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [fee, setFee] = useState({ percent: "1", min: "100" });
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const [r, s] = await Promise.all([supabase.from("rates").select("*").order("currency"), supabase.from("settings").select("value").eq("key", "fee").single()]);
    setRates((r.data as any) || []);
    if (s.data) setFee({ percent: String(s.data.value.percent), min: String(s.data.value.min) });
  }
  useEffect(() => { load(); }, []);

  async function saveRate(currency: string) {
    const v = Number(edits[currency]); if (!(v > 0)) return;
    const { error } = await supabase.rpc("admin_set_rate", { p_currency: currency, p_rate: v });
    if (error) setMsg(error.message); else { setMsg(null); load(); }
  }
  async function saveFee() {
    const { error } = await supabase.rpc("admin_set_fee", { p_percent: Number(fee.percent), p_min: Number(fee.min) });
    setMsg(error ? error.message : null);
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h4 className="font-semibold">Transfer Fee</h4>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <div><label className="label">Fee percent (%)</label><input className="input" style={{ width: 140 }} type="number" value={fee.percent} onChange={(e) => setFee({ ...fee, percent: e.target.value })} /></div>
          <div><label className="label">Minimum fee (BDT)</label><input className="input" style={{ width: 160 }} type="number" value={fee.min} onChange={(e) => setFee({ ...fee, min: e.target.value })} /></div>
          <button className="btn sm" onClick={saveFee}>Save</button>
        </div>
      </div>
      <div className="card p-4">
        <h4 className="font-semibold">Exchange Rates (1 unit = BDT)</h4>
        {msg && <div className="mt-2 text-sm" style={{ color: "var(--er)" }}>{msg}</div>}
        <div className="mt-2 overflow-x-auto">
          <table>
            <thead><tr><th>Currency</th><th>Current rate</th><th>New rate</th><th></th></tr></thead>
            <tbody>
              {rates.map((r) => (
                <tr key={r.currency}><td>{r.currency}</td><td>{nf(r.rate)}</td>
                  <td><input className="input" style={{ width: 120 }} type="number" placeholder={String(r.rate)} value={edits[r.currency] || ""} onChange={(e) => setEdits({ ...edits, [r.currency]: e.target.value })} /></td>
                  <td><button className="btn sm" onClick={() => saveRate(r.currency)}>Update</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
