"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf, tk } from "@/lib/format";

type Rate = { currency: string; rate: number };
type Block = { id: number; title: string; body: string };

export default function Home() {
  const [rates, setRates] = useState<Rate[]>([]);
  const [services, setServices] = useState<Block[]>([]);
  const [amount, setAmount] = useState(50000);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("rates").select("*").then(({ data }) => setRates((data as Rate[]) || []));
    supabase.from("content_blocks").select("id,title,body").eq("type", "service").eq("published", true).order("sort").then(({ data }) => setServices((data as Block[]) || []));
  }, []);

  const country = COUNTRIES[idx];
  const rate = rates.find((r) => r.currency === country.currency)?.rate || 0;
  const fee = Math.max(100, amount * 0.01);
  const net = Math.max(0, amount - fee);
  const get = rate ? net / rate : 0;

  return (
    <div>
      <section style={{ background: "var(--pr2)", color: "#fff" }} className="py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Send money to any country in the world, directly from your own account
            </h1>
            <p className="mt-4 max-w-xl" style={{ color: "#C8DCDD" }}>
              To a bank account or a mobile wallet, wherever you like. See the cost upfront — no hidden charges.
            </p>
            <div className="mt-6 flex gap-3">
              <Link href="/login" className="btn" style={{ background: "var(--ac)", color: "#1a1200" }}>Access your account</Link>
              <Link href="#rates" className="btn outline" style={{ borderColor: "#fff", color: "#fff" }}>View today's rates</Link>
            </div>
          </div>
          <div className="card p-5" style={{ color: "var(--ink)" }}>
            <h3 className="mb-2 text-lg font-semibold">Transfer cost calculator</h3>
            <label className="label">Amount to send (BDT)</label>
            <input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
            <label className="label">Destination country</label>
            <select className="input" value={idx} onChange={(e) => setIdx(+e.target.value)}>
              {COUNTRIES.map((c, i) => (<option key={c.name} value={i}>{c.name} ({c.currency})</option>))}
            </select>
            <div className="mt-3 rounded-lg p-3 text-sm" style={{ background: "var(--bg)" }}>
              Fee: <b style={{ color: "var(--pr)" }}>{tk(fee)}</b><br />
              Recipient receives: <b style={{ color: "var(--pr)" }}>{nf(get)} {country.currency}</b>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-0 overflow-hidden rounded-xl border card sm:grid-cols-4">
          {[["15+", "countries reached directly"], ["24/7", "online banking"], ["1%", "fee, minimum BDT 100"], ["2-step", "login verification"]].map((s, i) => (
            <div key={i} className="border-b p-5 sm:border-b-0 sm:border-r last:border-0" style={{ borderColor: "var(--ln)" }}>
              <b className="block text-2xl" style={{ color: "var(--pr)" }}>{s[0]}</b>{s[1]}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-2xl font-bold">Our Services</h2>
        <p className="mt-1" style={{ color: "var(--mu)" }}>Everything from everyday banking to international transfers, in one place.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(services.length ? services : [{ id: 0, title: "Services coming soon", body: "Add services here from the admin panel." }]).map((s) => (
            <div key={s.id} className="card p-4"><h4 className="font-semibold">{s.title}</h4><p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{s.body}</p></div>
          ))}
        </div>
      </section>

      <section id="rates" className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-2xl font-bold">Today's Exchange Rates</h2>
        <p className="mt-1" style={{ color: "var(--mu)" }}>Value of 1 unit of foreign currency in BDT.</p>
        <div className="card mt-4 overflow-x-auto p-2">
          <table>
            <thead><tr><th>Country</th><th>Currency</th><th>Rate (BDT)</th><th>Receiving methods</th></tr></thead>
            <tbody>
              {COUNTRIES.map((c) => (
                <tr key={c.name}><td>{c.name}</td><td>{c.currency}</td><td>{nf(rates.find((r) => r.currency === c.currency)?.rate || 0)}</td><td>{c.methods.join(", ")}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
