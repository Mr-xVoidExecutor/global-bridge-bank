"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { tk, dt } from "@/lib/format";

type Row = { id: number; kind: string; amount: number; term_months: number; purpose: string; status: string; created_at: string; profiles: { full_name: string } };

export default function AdminLoansPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState("pending");
  const [notes, setNotes] = useState<Record<number, string>>({});

  async function load() {
    let q = supabase.from("loans").select("*,profiles(full_name)").order("created_at", { ascending: false });
    if (status !== "all") q = q.eq("status", status);
    const { data } = await q; setRows((data as any) || []);
  }
  useEffect(() => { load(); }, [status]);

  async function review(id: number, ok: boolean) {
    const { error } = await supabase.rpc("admin_review_loan", { p_loan: id, p_ok: ok, p_note: notes[id] || "" });
    if (!error) load(); else alert(error.message);
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold">Loan &amp; FDR Applications</h4>
        <select className="input" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All</option>
        </select>
      </div>
      <div className="mt-3 space-y-2">
        {rows.length ? rows.map((l) => (
          <div key={l.id} className="rounded-lg p-3" style={{ background: "var(--bg)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><b>{l.profiles?.full_name}</b> &middot; {l.kind === "fdr" ? "FDR" : "Loan"} &middot; {tk(l.amount)} &middot; {l.term_months} mo &middot; <span className="tag">{l.status}</span></div>
              {l.status === "pending" && (
                <div className="flex items-center gap-2">
                  <input className="input" style={{ width: 180 }} placeholder="Note (optional)" value={notes[l.id] || ""} onChange={(e) => setNotes({ ...notes, [l.id]: e.target.value })} />
                  <button className="btn sm" onClick={() => review(l.id, true)}>Approve</button>
                  <button className="btn danger sm" onClick={() => review(l.id, false)}>Reject</button>
                </div>
              )}
            </div>
            {l.purpose && <div className="mt-1 text-sm" style={{ color: "var(--mu)" }}>Purpose: {l.purpose}</div>}
            <div className="text-xs" style={{ color: "var(--mu)" }}>{dt(l.created_at)}</div>
          </div>
        )) : <p className="text-sm" style={{ color: "var(--mu)" }}>No applications.</p>}
      </div>
    </div>
  );
}
