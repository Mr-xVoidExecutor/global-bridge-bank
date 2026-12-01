"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/auth";
import { adminApi } from "@/lib/api";
import { tk, dt } from "@/lib/format";

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { profile: me } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [adjustAmt, setAdjustAmt] = useState<Record<string, string>>({});
  const [adjustNote, setAdjustNote] = useState<Record<string, string>>({});
  const [kycNote, setKycNote] = useState("");
  const [newAccType, setNewAccType] = useState("savings");
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);

  async function load() {
    const [p, a, l] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", id).single(),
      supabase.from("accounts").select("*").eq("user_id", id).order("created_at"),
      supabase.from("loans").select("*").eq("user_id", id).order("created_at", { ascending: false }),
    ]);
    setProfile(p.data); setAccounts(a.data || []); setLoans(l.data || []);
    if (p.data) { setName(p.data.full_name || ""); setPhone(p.data.phone || ""); }
  }
  useEffect(() => { load(); }, [id]);

  async function saveInfo() {
    const { error } = await supabase.rpc("admin_update_user", { p_user: id, p_name: name, p_phone: phone });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "Updated." }); load();
  }
  async function adjust(accId: string, sign: 1 | -1) {
    const amt = Number(adjustAmt[accId] || 0);
    if (!(amt > 0)) { setMsg({ t: "err", text: "Enter a valid amount." }); return; }
    const { error } = await supabase.rpc("admin_adjust", { p_account: accId, p_amount: sign * amt, p_note: adjustNote[accId] || "" });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "Balance updated." });
    setAdjustAmt({ ...adjustAmt, [accId]: "" }); load();
  }
  async function setStatus(accId: string, status: string) {
    const { error } = await supabase.rpc("admin_set_account_status", { p_account: accId, p_status: status });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "Account status updated." }); load();
  }
  async function openAccount() {
    const { error } = await supabase.rpc("admin_open_account", { p_user: id, p_type: newAccType });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "New account opened." }); load();
  }
  async function reviewKyc(ok: boolean) {
    const { error } = await supabase.rpc("admin_review_kyc", { p_user: id, p_ok: ok, p_note: kycNote });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "KYC reviewed." }); setKycNote(""); load();
  }
  async function reviewLoan(loanId: number, ok: boolean) {
    const { error } = await supabase.rpc("admin_review_loan", { p_loan: loanId, p_ok: ok, p_note: "" });
    setMsg(error ? { t: "err", text: error.message } : { t: "ok", text: "Application reviewed." }); load();
  }
  async function removeCustomer() {
    if (!confirm("Delete this customer and all their accounts and transactions? This cannot be undone.")) return;
    try { await adminApi({ action: "delete", id }); router.push("/admin/customers"); }
    catch (e: any) { setMsg({ t: "err", text: e.message }); }
  }

  if (!profile) return <div className="card p-4">Loading...</div>;

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <h4 className="font-semibold">Profile</h4>
          <label className="label">Full name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          <label className="label">Phone</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt style={{ color: "var(--mu)" }}>Email</dt><dd>{profile.email}</dd>
            <dt style={{ color: "var(--mu)" }}>NID</dt><dd>{profile.nid || "-"}</dd>
            <dt style={{ color: "var(--mu)" }}>DOB</dt><dd>{profile.dob || "-"}</dd>
            <dt style={{ color: "var(--mu)" }}>Address</dt><dd>{profile.addr || "-"}</dd>
          </dl>
          <div className="mt-3 flex gap-2">
            <button className="btn sm" onClick={saveInfo}>Save</button>
            {me?.role === "admin" && <button className="btn danger sm" onClick={removeCustomer}>Delete Customer</button>}
          </div>
        </div>
        <div className="card p-4">
          <h4 className="font-semibold">KYC Review — status: {profile.kyc_status}</h4>
          {profile.kyc_nid_doc && <div className="mt-2"><div className="label">NID photo</div><img src={profile.kyc_nid_doc} alt="NID" className="h-32 rounded-lg border" style={{ borderColor: "var(--ln)" }} /></div>}
          {profile.kyc_selfie && <div className="mt-2"><div className="label">Selfie</div><img src={profile.kyc_selfie} alt="Selfie" className="h-32 rounded-lg border" style={{ borderColor: "var(--ln)" }} /></div>}
          <label className="label">Review note</label><input className="input" value={kycNote} onChange={(e) => setKycNote(e.target.value)} />
          <div className="mt-2 flex gap-2">
            <button className="btn sm" onClick={() => reviewKyc(true)}>Approve</button>
            <button className="btn danger sm" onClick={() => reviewKyc(false)}>Reject</button>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Accounts</h4>
          {me?.role === "admin" && (
            <div className="flex items-center gap-2">
              <select className="input" style={{ width: "auto" }} value={newAccType} onChange={(e) => setNewAccType(e.target.value)}>
                <option value="savings">Savings</option><option value="current">Current</option>
              </select>
              <button className="btn sm" onClick={openAccount}>+ Open Account</button>
            </div>
          )}
        </div>
        <div className="mt-3 space-y-3">
          {accounts.map((a) => (
            <div key={a.id} className="rounded-lg p-3" style={{ background: "var(--bg)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><b>{a.type === "savings" ? "Savings" : "Current"} &middot; {a.acc_no}</b> &middot; {tk(a.balance)} &middot; <span className="tag">{a.status}</span></div>
                {me?.role === "admin" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input className="input" style={{ width: 120 }} type="number" placeholder="Amount" value={adjustAmt[a.id] || ""} onChange={(e) => setAdjustAmt({ ...adjustAmt, [a.id]: e.target.value })} />
                    <input className="input" style={{ width: 160 }} placeholder="Reason" value={adjustNote[a.id] || ""} onChange={(e) => setAdjustNote({ ...adjustNote, [a.id]: e.target.value })} />
                    <button className="btn sm" onClick={() => adjust(a.id, 1)}>Credit</button>
                    <button className="btn danger sm" onClick={() => adjust(a.id, -1)}>Debit</button>
                    <button className="btn outline sm" onClick={() => setStatus(a.id, a.status === "active" ? "frozen" : "active")}>{a.status === "active" ? "Freeze" : "Unfreeze"}</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-4">
        <h4 className="font-semibold">Loan &amp; FDR Applications</h4>
        <div className="mt-2 overflow-x-auto">
          <table>
            <thead><tr><th>Type</th><th>Amount</th><th>Term</th><th>Status</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {loans.length ? loans.map((l) => (
                <tr key={l.id}><td>{l.kind}</td><td>{tk(l.amount)}</td><td>{l.term_months} mo</td><td><span className="tag">{l.status}</span></td><td>{dt(l.created_at)}</td>
                  <td>{l.status === "pending" && (<><button className="btn sm" onClick={() => reviewLoan(l.id, true)}>Approve</button> <button className="btn danger sm" onClick={() => reviewLoan(l.id, false)}>Reject</button></>)}</td></tr>
              )) : (<tr><td colSpan={6}>No applications.</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
