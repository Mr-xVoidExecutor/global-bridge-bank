"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf, tk, dateOnly } from "@/lib/format";
import { LearnMore, ListRow } from "@/components/ui";

type Rate = { currency: string; rate: number };
type Block = { id: number; title: string; body: string };
type News = { id: number; title: string; body: string; created_at: string };

const slides = [
  { title: "Send Money Worldwide, Great Rate", sub: "Only 1% fee, min BDT 100", href: "/login" },
  { title: "Everyday Banking, Made Simple", sub: "Savings and current accounts", href: "/services" },
  { title: "Loans and Fixed Deposits", sub: "Apply online, track the status", href: "/services" },
];

const wants = [
  { label: "Send money abroad", href: "/login" },
  { label: "Check today's exchange rates", href: "/rates" },
  { label: "Find a branch", href: "/branches" },
  { label: "Apply for a loan", href: "/services" },
  { label: "Read help & FAQ", href: "/faq" },
  { label: "Contact us", href: "/contact" },
];

const fallbackRows = ["Deposit Accounts", "Send Money Abroad", "Loans & FDR", "Cards"];

function PhoneArt() {
  return (
    <svg width="104" height="176" viewBox="0 0 120 200" aria-hidden="true">
      <rect x="10" y="5" width="100" height="190" rx="18" fill="#fff" stroke="#CFD8E3" strokeWidth="2" />
      <rect x="18" y="18" width="84" height="164" rx="10" fill="#E8F5FC" />
      <circle cx="60" cy="78" r="22" fill="#0B86CC" />
      <path d="M44 88C49 72 71 72 76 88" fill="none" stroke="#E8C46A" strokeWidth="3" strokeLinecap="round" />
      <path d="M42 88H78" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="34" y="118" width="52" height="8" rx="4" fill="#BFE3F5" />
      <rect x="42" y="134" width="36" height="8" rx="4" fill="#D7EEF9" />
    </svg>
  );
}

function LaptopArt() {
  return (
    <svg width="190" height="124" viewBox="0 0 220 140" aria-hidden="true">
      <rect x="25" y="8" width="170" height="105" rx="8" fill="#fff" />
      <rect x="32" y="15" width="156" height="91" rx="4" fill="#EEF0FA" />
      <circle cx="110" cy="58" r="22" fill="#262680" />
      <path d="M94 68C99 52 121 52 126 68" fill="none" stroke="#E8C46A" strokeWidth="3" strokeLinecap="round" />
      <path d="M92 68H128" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M5 118H215L200 132H20Z" fill="#E6EBF1" />
    </svg>
  );
}

function BankArt() {
  return (
    <svg viewBox="0 0 200 170" width="190" aria-hidden="true" style={{ color: "var(--mu)", opacity: 0.16 }}>
      <path d="M100 14L188 56H12Z" fill="none" stroke="currentColor" strokeWidth="14" strokeLinejoin="round" />
      <rect x="26" y="74" width="20" height="62" rx="3" fill="currentColor" />
      <rect x="66" y="74" width="20" height="62" rx="3" fill="currentColor" />
      <rect x="114" y="74" width="20" height="62" rx="3" fill="currentColor" />
      <rect x="154" y="74" width="20" height="62" rx="3" fill="currentColor" />
      <rect x="12" y="146" width="176" height="14" rx="4" fill="currentColor" />
    </svg>
  );
}

export default function Home() {
  const [rates, setRates] = useState<Rate[]>([]);
  const [services, setServices] = useState<Block[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [amount, setAmount] = useState(50000);
  const [idx, setIdx] = useState(0);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("rates").select("*").then(({ data }) => setRates((data as Rate[]) || []));
    supabase.from("content_blocks").select("id,title,body").eq("type", "service").eq("published", true).order("sort").then(({ data }) => setServices((data as Block[]) || []));
    supabase.from("content_blocks").select("id,title,body,created_at").eq("type", "news").eq("published", true).order("created_at", { ascending: false }).limit(3).then(({ data }) => setNews((data as News[]) || []));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  const country = COUNTRIES[idx];
  const rate = rates.find((r) => r.currency === country.currency)?.rate || 0;
  const fee = Math.max(100, amount * 0.01);
  const net = Math.max(0, amount - fee);
  const get = rate ? net / rate : 0;
  const s = slides[slide];
  const rows = services.length ? services.slice(0, 6).map((x) => x.title) : fallbackRows;

  return (
    <div>
      {/* Hero + calculator */}
      <section className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
        <div className="grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
          <div className="hero-card">
            <h1 className="max-w-md text-3xl font-extrabold leading-tight sm:text-5xl">{s.title}</h1>
            <p className="mt-3 text-xl font-bold sm:text-2xl" style={{ color: "var(--pr)" }}>{s.sub}</p>
            <div className="mt-6"><LearnMore href={s.href} /></div>
            <div className="dots" role="tablist" aria-label="Slides">
              {slides.map((_, i) => (
                <button key={i} className="dot" aria-label={`Slide ${i + 1}`} aria-current={i === slide} onClick={() => setSlide(i)} />
              ))}
            </div>
          </div>
          <div className="card p-5 sm:p-6">
            <h3 className="mb-2 text-lg font-extrabold">Transfer cost calculator</h3>
            <label className="label">Amount to send (BDT)</label>
            <input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(+e.target.value || 0)} />
            <label className="label">Destination country</label>
            <select className="input" value={idx} onChange={(e) => setIdx(+e.target.value)}>
              {COUNTRIES.map((c, i) => (<option key={c.name} value={i}>{c.name} ({c.currency})</option>))}
            </select>
            <div className="mt-4 rounded-2xl p-4 text-sm" style={{ background: "var(--soft)" }}>
              Fee: <b style={{ color: "var(--pr)" }}>{tk(fee)}</b><br />
              Recipient receives: <b style={{ color: "var(--pr)" }}>{nf(get)} {country.currency}</b>
            </div>
            <Link href="/login" className="btn mt-4 w-full">Send money now</Link>
          </div>
        </div>
      </section>

      {/* Promo cards */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="promo sky flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-2xl font-extrabold">Global Bridge Mobile</h3>
              <p className="mt-2 max-w-xs text-sm font-semibold" style={{ opacity: 0.92 }}>Enjoy on-the-go banking with your account, anytime and anywhere.</p>
              <div className="mt-5"><LearnMore href="/login" white /></div>
            </div>
            <div className="shrink-0" style={{ transform: "rotate(8deg)" }}><PhoneArt /></div>
          </div>
          <div className="promo indigo flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-2xl font-extrabold">Internet Banking</h3>
              <p className="mt-2 max-w-xs text-sm font-semibold" style={{ opacity: 0.92 }}>Check your balance, send money and manage your cards with ease.</p>
              <div className="mt-5"><LearnMore href="/login" white /></div>
            </div>
            <div className="hidden shrink-0 sm:block"><LaptopArt /></div>
          </div>
        </div>
      </section>

      {/* Everyday banking */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="gray-card grid gap-8 p-6 sm:p-10 md:grid-cols-2 md:items-end">
          <div>
            <BankArt />
            <h2 className="mt-6 text-3xl font-extrabold" style={{ color: "var(--pr)" }}>Everyday Banking</h2>
            <p className="mt-3 max-w-md text-sm" style={{ color: "var(--mu)" }}>
              We offer a safe and secure place to save your money and a range of services to help you send it, grow it and manage it every day.
            </p>
          </div>
          <div className="grid gap-3">
            {rows.map((r) => <ListRow key={r} href="/services">{r}</ListRow>)}
          </div>
        </div>
      </section>

      {/* I want to */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="section-title text-center">I Want to</h2>
        <div className="scroll-row mt-5 md:flex-wrap md:justify-center">
          {wants.map((w) => <Link key={w.label} href={w.href} className="chip">{w.label}</Link>)}
        </div>
      </section>

      {/* News */}
      <section className="mx-auto max-w-6xl px-4 pb-6">
        <div className="flex items-end justify-between">
          <h2 className="section-title">News</h2>
          <Link href="/news" className="text-sm font-bold" style={{ color: "var(--pr)" }}>View all →</Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {(news.length ? news : [{ id: 0, title: "News coming soon", body: "News posts can be added from the admin panel.", created_at: new Date().toISOString() }]).map((n) => (
            <Link key={n.id} href="/news" className="news-card block">
              <div className="news-top">{dateOnly(n.created_at)}</div>
              <div className="p-4">
                <h4 className="font-extrabold">{n.title}</h4>
                <p className="mt-1 text-sm" style={{ color: "var(--mu)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{n.body}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Rates */}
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
    </div>
  );
}
