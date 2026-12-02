"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf } from "@/lib/format";
import { Icon } from "@/components/icons";
import { ProviderLogo } from "@/components/provider-logo";

export default function RatesPage() {
  const [rates, setRates] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("rates").select("*").then(({ data }) => {
      const m: Record<string, number> = {};
      (data || []).forEach((r: any) => { m[r.currency] = Number(r.rate); });
      setRates(m);
    });
  }, []);
  return (
    <div className="card p-4">
      <h2 className="flex items-center gap-2 font-semibold"><Icon name="globe" size={18} />Exchange rates</h2>
      <p className="mb-3 mt-1 text-xs" style={{ color: "var(--mu)" }}>Indicative rates against BDT. The final rate is confirmed when the bank approves your transfer.</p>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>Country</th><th>Currency</th><th style={{ textAlign: "right" }}>1 unit = BDT</th></tr></thead>
          <tbody>
            {COUNTRIES.map((c) => (
              <tr key={c.name}>
                <td><span className="inline-flex items-center gap-2"><ProviderLogo name={c.name} code={c.code} color="#0A4FA8" size={28} noImg />{c.name}</span></td>
                <td>{c.currency}</td>
                <td style={{ textAlign: "right" }}><b>{rates[c.currency] ? nf(rates[c.currency]) : "—"}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
