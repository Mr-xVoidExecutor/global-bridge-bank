"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf, tk } from "@/lib/format";

type Rate = { currency: string; rate: number };
type Block = { id: number; title: string; body: string };

const features = [
  { icon: "🌍", title: "Global reach", body: "Send money to 15+ countries, to a bank account or a mobile wallet." },
  { icon: "💡", title: "Transparent fees", body: "See the exact cost before you send. No hidden charges." },
  { icon: "🔒", title: "Secure sign-in", body: "Two-step verification protects every customer login." },
  { icon: "📱", title: "Always available", body: "Online banking 24/7 from your phone or computer." },
];

const steps = [
  { title: "Open an account", body: "Visit a branch or contact us. Our staff opens your account." },
  { title: "Complete KYC", body: "Submit your ID and selfie from your dashboard for review." },
  { title: "Send money abroad", body: "Pick a country, check the fee and send in a few taps." },
];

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
      <section className="hero py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <span className="pill">● Trusted international banking</span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Send money to any country in the world, directly from your own account
            </h1>
            <p className="mt-4 max-w-xl text-base sm:text-lg" style={{ color: "#C8DCDD" }}>
              To a bank account or a mobile wallet, wherever you like. See the cost upfront — no hidden charges.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login" className="btn gold">Customer Login</Link>
              <Link href="#rates" className="btn outline" style={{ borderColor: "#fff", color: "#fff" }}>View today&apos;s rates</Link>
            </div>
          </div>
          <div className="card p-5 sm:p-6" style={{ color: "var(--ink)" }}>
            <h3 className="mb-2 text-lg font-bold">Transfer cost calculator</h3>
            <label className="label">Amount to send (BDT)</label>
            <input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
            <label className="label">Destination country</label>
            <select className="input" value={idx} onChange={(e) => setIdx(+e.target.value)}>
              {COUNTRIES.map((c, i) => (<option key={c.name} value={i}>{c.name} ({c.currency})</option>))}
            </select>
            <div className="mt-3 rounded-xl p-3 text-sm" style={{ background: "var(--bg)" }}>
              Fee: <b style={{ color: "var(--pr)" }}>{tk(fee)}</b><br />
              Recipient receives: <b style={{ color: "var(--pr)" }}>{nf(get)} {country.currency}</b>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-0 overflow-hidden card sm:grid-cols-4">
          {[["15+", "countries reached directly"], ["24/7", "online banking"], ["1%", "fee, minimum BDT 100"], ["2-step", "login verification"]].map((s, i) => (
            <div key={i} className="border-b p-5 sm:border-b-0 sm:border-r last:border-0" style={{ borderColor: "var(--ln)" }}>
              <b className="block text-2xl font-extrabold" style={{ color: "var(--pr)" }}>{s[0]}</b>{s[1]}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="section-title">Why choose Global Bridge Bank</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card hover p-5">
              <span className="icon-box">{f.icon}</span>
              <h4 className="mt-3 font-semibold">{f.title}</h4>
              <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="section-title">Our Services</h2>
        <p className="mt-1" style={{ color: "var(--mu)" }}>Everything from everyday banking to international transfers, in one place.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(services.length ? services : [{ id: 0, title: "Services coming soon", body: "Add services here from the admin panel." }]).map((s) => (
            <div key={s.id} className="card hover p-5"><h4 className="font-semibold">{s.title}</h4><p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{s.body}</p></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="section-title">How it works</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="card p-5">
              <span className="step-num">{i + 1}</span>
              <h4 className="mt-3 font-semibold">{s.title}</h4>
              <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="rates" className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="section-title">Today&apos;s Exchange Rates</h2>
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

      <section className="mx-auto max-w-6xl px-4 pb-6 pt-4">
        <div className="cta-band flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h3 className="text-xl font-extrabold sm:text-2xl">Ready to send money abroad?</h3>
            <p className="mt-1" style={{ color: "#C8DCDD" }}>Sign in to your account and make your first transfer.</p>
          </div>
          <Link href="/login" className="btn gold">Customer Login</Link>
        </div>
      </section>
    </div>
  );
}
