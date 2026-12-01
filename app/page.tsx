"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { COUNTRIES } from "@/lib/countries";
import { nf, tk, dateOnly } from "@/lib/format";
import { LearnMore, ListRow } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { SITE } from "@/lib/site";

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

const whys = [
  { icon: "🌍", title: "Global reach", body: "Send money to bank accounts and mobile wallets in many countries." },
  { icon: "💡", title: "Transparent fees", body: "See the exact fee and the amount your recipient gets before you send." },
  { icon: "🔒", title: "Secure sign-in", body: "Account number and PIN sign-in with automatic lock after repeated failed attempts." },
  { icon: "🪪", title: "Simple KYC", body: "Submit your ID and selfie online from your dashboard." },
  { icon: "💳", title: "Card control", body: "Block or unblock your cards yourself, any time." },
  { icon: "📄", title: "Clear statements", body: "Filter your transactions, download CSV or print a statement." },
];

const products = [
  { title: "Savings Account", body: "A safe place to keep your money, with online access to your balance and history." },
  { title: "Current Account", body: "For everyday payments and business needs, managed from your phone or computer." },
  { title: "Fixed Deposit (FDR)", body: "Apply for a fixed deposit online and follow the status of your application." },
  { title: "Loans", body: "Apply for a loan from your dashboard and track the decision." },
  { title: "Cards", body: "View your cards and control them with a single tap." },
  { title: "International Transfers", body: "Send money abroad to bank accounts and mobile wallets." },
];

const steps = [
  { title: "Open an account", body: "Visit a branch or contact us. Our staff opens your account." },
  { title: "Complete KYC", body: "Submit your ID and selfie from the dashboard for review." },
  { title: "Add a beneficiary", body: "Save your recipient's bank or wallet details once." },
  { title: "Send and track", body: "Check the fee, send, and follow the status in your statement." },
];

const securityPoints = [
  "Sign in with your account number and secret PIN",
  "Automatic lock after repeated failed sign-in attempts",
  "Identity (KYC) review before international transfers",
  "Account freeze controls for our staff",
  "Staff actions are recorded in an audit log",
  "Block and unblock your cards yourself",
];

const fallbackFaq = [
  { id: -1, title: "How long does a transfer take?", body: "Usually a few minutes to one business day." },
  { id: -2, title: "What do I need to send money abroad?", body: "A verified account (KYC approved) and your recipient's details." },
  { id: -3, title: "How do I open an account?", body: "Visit a branch or contact us. Our staff will open the account for you." },
];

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
  const [faqs, setFaqs] = useState<Block[]>([]);
  const [amount, setAmount] = useState(50000);
  const [idx, setIdx] = useState(0);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("rates").select("*").then(({ data }) => setRates((data as Rate[]) || []));
    supabase.from("content_blocks").select("id,title,body").eq("type", "service").eq("published", true).order("sort").then(({ data }) => setServices((data as Block[]) || []));
    supabase.from("content_blocks").select("id,title,body,created_at").eq("type", "news").eq("published", true).order("created_at", { ascending: false }).limit(3).then(({ data }) => setNews((data as News[]) || []));
    supabase.from("content_blocks").select("id,title,body").eq("type", "faq").eq("published", true).order("sort").limit(5).then(({ data }) => setFaqs((data as Block[]) || []));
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
  const faqList = faqs.length ? faqs : fallbackFaq;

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
              <h3 className="text-2xl font-extrabold">{SITE.name} Mobile</h3>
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

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-4 pt-8">
        <Reveal>
          <div className="card grid overflow-hidden sm:grid-cols-4">
            {[[`${COUNTRIES.length}`, "destination countries"], ["24/7", "online banking"], ["1%", "transfer fee, minimum BDT 100"], ["PIN", "secured account sign-in"]].map((x, i) => (
              <div key={i} className="border-b p-5 sm:border-b-0 sm:border-r last:border-0" style={{ borderColor: "var(--ln)" }}>
                <b className="block text-2xl font-extrabold" style={{ color: "var(--pr)" }}>{x[0]}</b>
                <span className="text-sm" style={{ color: "var(--mu)" }}>{x[1]}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Everyday banking */}
      <section className="mx-auto max-w-6xl px-4 pt-8">
        <Reveal>
          <div className="gray-card grid gap-8 p-6 sm:p-10 md:grid-cols-2 md:items-end">
            <div>
              <BankArt />
              <h2 className="mt-6 text-3xl font-extrabold" style={{ color: "var(--pr)" }}>Everyday Banking</h2>
              <p className="mt-3 max-w-md text-sm" style={{ color: "var(--mu)" }}>
                A safe and secure place to keep your money, plus a range of services to help you send it, grow it and manage it every day.
              </p>
            </div>
            <div className="grid gap-3">
              {rows.map((r) => <ListRow key={r} href="/services">{r}</ListRow>)}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Why choose us */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal>
          <h2 className="section-title">Why choose {SITE.name}</h2>
          <p className="mt-1" style={{ color: "var(--mu)" }}>Simple, transparent and secure banking for you and your family.</p>
        </Reveal>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {whys.map((w, i) => (
            <Reveal key={w.title} delay={(i % 3) * 90}>
              <div className="card hover h-full p-5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-xl" style={{ background: "var(--soft)" }}>{w.icon}</span>
                <h4 className="mt-3 font-bold">{w.title}</h4>
                <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{w.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal>
          <h2 className="section-title">Accounts &amp; Products</h2>
          <p className="mt-1" style={{ color: "var(--mu)" }}>Everything you need, in one place.</p>
        </Reveal>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 90}>
              <Link href="/services" className="card hover block h-full p-5">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-bold">{p.title}</h4>
                  <span style={{ color: "var(--pr)" }}>→</span>
                </div>
                <p className="mt-2 text-sm" style={{ color: "var(--mu)" }}>{p.body}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal><h2 className="section-title">How to send money abroad</h2></Reveal>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((st, i) => (
            <Reveal key={st.title} delay={i * 90}>
              <div className="card h-full p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full font-bold" style={{ background: "var(--pr)", color: "var(--on)" }}>{i + 1}</span>
                <h4 className="mt-3 font-bold">{st.title}</h4>
                <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{st.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal>
          <div className="promo indigo grid gap-6 md:grid-cols-2 md:items-center" style={{ padding: "2rem" }}>
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">Your security comes first</h2>
              <p className="mt-2 text-sm" style={{ opacity: 0.9 }}>We protect your account and your money with multiple layers of checks.</p>
            </div>
            <ul className="grid gap-2.5 text-sm font-semibold">
              {securityPoints.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs" style={{ background: "rgba(255,255,255,.2)" }}>✓</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Rates */}
      <section id="rates" className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal>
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
        </Reveal>
      </section>

      {/* I want to */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal>
          <h2 className="section-title text-center">I Want to</h2>
          <div className="scroll-row mt-5 md:flex-wrap md:justify-center">
            {wants.map((w) => <Link key={w.label} href={w.href} className="chip">{w.label}</Link>)}
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4">
        <Reveal>
          <div className="flex items-end justify-between">
            <h2 className="section-title">Frequently Asked Questions</h2>
            <Link href="/faq" className="text-sm font-bold" style={{ color: "var(--pr)" }}>See all →</Link>
          </div>
          <div className="mt-5 space-y-2">
            {faqList.map((f) => (
              <details key={f.id} className="card p-4">
                <summary className="cursor-pointer font-bold">{f.title}</summary>
                <p className="mt-2 text-sm" style={{ color: "var(--mu)" }}>{f.body}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      {/* News */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal>
          <div className="flex items-end justify-between">
            <h2 className="section-title">News</h2>
            <Link href="/news" className="text-sm font-bold" style={{ color: "var(--pr)" }}>View all →</Link>
          </div>
        </Reveal>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {(news.length ? news : [{ id: 0, title: "News coming soon", body: "Latest announcements will appear here.", created_at: new Date().toISOString() }]).map((n, i) => (
            <Reveal key={n.id} delay={i * 90}>
              <Link href="/news" className="news-card block h-full">
                <div className="news-top">{dateOnly(n.created_at)}</div>
                <div className="p-4">
                  <h4 className="font-extrabold">{n.title}</h4>
                  <p className="mt-1 text-sm" style={{ color: "var(--mu)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{n.body}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <Reveal>
          <h2 className="section-title">We are here to help</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="card p-5">
              <h4 className="font-bold">Call us</h4>
              <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{SITE.phone ? `Helpline: ${SITE.phone}` : "Call our helpline."}{SITE.hours ? ` · ${SITE.hours}` : ""}</p>
            </div>
            <div className="card p-5">
              <h4 className="font-bold">Email us</h4>
              <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{SITE.email || "Send us a message."}</p>
            </div>
            <div className="card p-5">
              <h4 className="font-bold">Visit us</h4>
              <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{SITE.address}</p>
              <Link href="/branches" className="mt-2 inline-block text-sm font-bold" style={{ color: "var(--pr)" }}>Find a branch →</Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-6 pt-14">
        <Reveal>
          <div className="promo indigo flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center" style={{ padding: "2rem" }}>
            <div>
              <h3 className="text-xl font-extrabold sm:text-2xl">Ready to get started?</h3>
              <p className="mt-1 text-sm" style={{ opacity: 0.9 }}>Sign in to Internet Banking, or contact us to open an account.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/login" className="btn gold">Internet Banking Login</Link>
              <Link href="/contact" className="btn outline" style={{ borderColor: "#fff", color: "#fff" }}>Contact us</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
