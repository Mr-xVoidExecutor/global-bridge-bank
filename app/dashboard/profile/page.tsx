"use client";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

function toDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(file); });
}

export default function ProfilePage() {
  const { profile, refresh } = useAuth();
  const [phone, setPhone] = useState(profile?.phone || "");
  const [addr, setAddr] = useState(profile?.addr || "");
  const [nid, setNid] = useState(profile?.nid || "");
  const [dob, setDob] = useState(profile?.dob || "");
  const [photo, setPhoto] = useState<string | null>(null);
  const [nidDoc, setNidDoc] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc("update_my_profile", { p_phone: phone, p_addr: addr, p_photo: photo });
    setBusy(false);
    if (error) setMsg({ t: "err", text: error.message });
    else { setMsg({ t: "ok", text: "Your information has been saved." }); setPhoto(null); refresh(); }
  }
  async function submitKyc(e: React.FormEvent) {
    e.preventDefault();
    if (!nid || !dob || !nidDoc || !selfie) { setMsg({ t: "err", text: "Please provide NID, date of birth, NID photo and a selfie." }); return; }
    setBusy(true);
    const { error } = await supabase.rpc("submit_kyc", { p_nid: nid, p_dob: dob, p_nid_doc: nidDoc, p_selfie: selfie });
    setBusy(false);
    if (error) setMsg({ t: "err", text: error.message });
    else { setMsg({ t: "ok", text: "KYC submitted. An admin will review it." }); refresh(); }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={saveProfile} className="card p-4">
        <h4 className="font-semibold">Contact Information</h4>
        <label className="label">Phone</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <label className="label">Address</label><input className="input" value={addr} onChange={(e) => setAddr(e.target.value)} />
        <label className="label">Profile photo</label>
        <input className="input" type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await toDataUrl(e.target.files[0]))} />
        <button className="btn sm mt-3" disabled={busy}>Save</button>
      </form>
      <form onSubmit={submitKyc} className="card p-4">
        <h4 className="font-semibold">Identity Verification (KYC)</h4>
        <p className="mt-1 text-xs" style={{ color: "var(--mu)" }}>KYC verification is required before sending international transfers. Current status: {profile?.kyc_status}</p>
        {profile?.kyc_note && <p className="mt-1 text-xs" style={{ color: "var(--er)" }}>Note: {profile.kyc_note}</p>}
        <label className="label">NID number</label><input className="input" value={nid} onChange={(e) => setNid(e.target.value)} />
        <label className="label">Date of birth</label><input className="input" placeholder="e.g. 15 March 1990" value={dob} onChange={(e) => setDob(e.target.value)} />
        <label className="label">NID photo</label>
        <input className="input" type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setNidDoc(await toDataUrl(e.target.files[0]))} />
        <label className="label">Selfie photo</label>
        <input className="input" type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setSelfie(await toDataUrl(e.target.files[0]))} />
        <button className="btn sm mt-3" disabled={busy}>Submit KYC</button>
      </form>
      {msg && <div className="lg:col-span-2 rounded-lg p-2 text-sm" style={{ background: "var(--bg)", color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
    </div>
  );
}
