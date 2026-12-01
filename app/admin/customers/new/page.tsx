"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { adminApi } from "@/lib/api";
import { tk, fmtAcc } from "@/lib/format";

const empty = { full_name: "", email: "", phone: "", password: "", acc_type: "savings", deposit: "0", acc_no_mode: "auto", acc_no: "" };

export default function NewAccountPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ acc_no: string; pin: string; name: string } | null>(null);

  useEffect(() => { if (profile && profile.role !== "admin") router.replace("/admin/customers"); }, [profile, router]);

  const set = (k: keyof typeof empty, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const randomPin = () => set("password", String(Math.floor(100000 + Math.random() * 900000)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!form.full_name.trim()) return setErr("Please enter the customer's full name.");
    if (!/^\d{6}$/.test(form.password)) return setErr("The PIN must be exactly 6 digits.");
    if (form.acc_no_mode === "manual" && !/^\d{6,20}$/.test(form.acc_no)) return setErr("Account number must be 6 to 20 digits.");
    setBusy(true);
    try {
      const res = await adminApi({ action: "create", ...form });
      setDone({ acc_no: res.acc_no, pin: form.password, name: form.full_name });
      setForm(empty);
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="adm-pagehead">
        <div><h2>Open a new account</h2><p>Create the customer, set a login PIN and choose how the account number is assigned.</p></div>
        <Link href="/admin/customers" className="btn outline sm">Back to customers</Link>
      </div>

      {done && (
        <div className="card mb-4 p-4" style={{ borderColor: "#86EFAC", background: "#F0FDF4" }}>
          <div className="font-bold" style={{ color: "var(--ok)" }}>Account opened for {done.name}</div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-white p-3"><div className="label" style={{ margin: 0 }}>Account number</div><div className="text-xl font-extrabold tracking-wider">{fmtAcc(done.acc_no)}</div><div className="text-xs" style={{ color: "var(--mu)" }}>Customer logs in with digits only: {done.acc_no}</div></div>
            <div className="rounded-lg bg-white p-3"><div className="label" style={{ margin: 0 }}>Login PIN</div><div className="text-xl font-extrabold tracking-wider">{done.pin}</div></div>
          </div>
          <p className="mt-2 text-xs" style={{ color: "var(--mu)" }}>Give these to the account holder. The PIN cannot be viewed again later (it can be reset).</p>
          <div className="mt-3 flex gap-2"><button className="btn sm" onClick={() => setDone(null)}>Open another</button><Link href="/admin/customers" className="btn outline sm">View customers</Link></div>
        </div>
      )}
      {err && <div role="alert" className="card mb-4 p-3 text-sm" style={{ color: "var(--er)", borderColor: "#FECACA", background: "#FEF2F2" }}>{err}</div>}

      {!done && (
        <form onSubmit={submit} className="card p-4 sm:p-6">
          <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--pr)" }}>1 · Customer details</div>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div><label className="label">Full name *</label><input className="input" value={form.full_name} onChange={(e) => set("full_name", e.target.value)} required /></div>
            <div><label className="label">Phone</label><input className="input" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Email (optional)</label><input className="input" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
          </div>

          <div className="mt-6 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--pr)" }}>2 · Account number</div>
          <div className="adm-seg mt-2" role="group" aria-label="Account number mode">
            <button type="button" data-on={form.acc_no_mode === "auto"} onClick={() => set("acc_no_mode", "auto")}>Auto generate</button>
            <button type="button" data-on={form.acc_no_mode === "manual"} onClick={() => set("acc_no_mode", "manual")}>Enter manually</button>
          </div>
          {form.acc_no_mode === "manual" ? (
            <div className="mt-2">
              <label className="label">Account number (6–20 digits)</label>
              <input className="input" inputMode="numeric" maxLength={20} value={form.acc_no} onChange={(e) => set("acc_no", e.target.value.replace(/\D/g, ""))} placeholder="e.g. 2012345678" />
            </div>
          ) : (
            <p className="mt-2 text-sm" style={{ color: "var(--mu)" }}>A unique 13-digit number is generated automatically: Branch (3) + Product (2: 10 Savings, 20 Current) + Serial (7) + Check digit (1), for example 101-10-1000001-8.</p>
          )}

          <div className="mt-6 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--pr)" }}>3 · Access &amp; funding</div>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Login PIN (6 digits) *</label>
              <div className="flex gap-2">
                <input className="input" inputMode="numeric" maxLength={6} value={form.password} onChange={(e) => set("password", e.target.value.replace(/\D/g, ""))} required />
                <button type="button" className="btn outline sm shrink-0" onClick={randomPin}>Generate</button>
              </div>
            </div>
            <div>
              <label className="label">Account type</label>
              <select className="input" value={form.acc_type} onChange={(e) => set("acc_type", e.target.value)}><option value="savings">Savings</option><option value="current">Current</option></select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Initial deposit (BDT)</label>
              <input className="input" type="number" min={0} value={form.deposit} onChange={(e) => set("deposit", e.target.value)} />
              <div className="mt-1 text-xs" style={{ color: "var(--mu)" }}>Opening balance: {tk(form.deposit || 0)}</div>
            </div>
          </div>

          <button className="btn mt-6 w-full sm:w-auto" disabled={busy}>{busy ? "Opening account..." : "Open account"}</button>
        </form>
      )}
    </div>
  );
}
