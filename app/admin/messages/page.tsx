"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { dt } from "@/lib/format";

type Msg = { id: number; name: string; email: string; subject: string; body: string; status: string; created_at: string };

export default function MessagesPage() {
  const [rows, setRows] = useState<Msg[]>([]);
  async function load() { const { data } = await supabase.from("messages").select("*").order("created_at", { ascending: false }); setRows((data as any) || []); }
  useEffect(() => { load(); }, []);
  async function setStatus(id: number, status: string) { await supabase.rpc("admin_update_message", { p_id: id, p_status: status }); load(); }

  return (
    <div className="card p-4">
      <h4 className="font-semibold">Contact Messages</h4>
      <div className="mt-2 space-y-2">
        {rows.length ? rows.map((m) => (
          <div key={m.id} className="rounded-lg p-3" style={{ background: "var(--bg)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><b>{m.name}</b> &lt;{m.email}&gt; &middot; {m.subject} &middot; <span className="tag">{m.status}</span></div>
              <div className="text-xs" style={{ color: "var(--mu)" }}>{dt(m.created_at)}</div>
            </div>
            <p className="mt-2 text-sm">{m.body}</p>
            <div className="mt-2 flex gap-2">
              {m.status !== "read" && <button className="btn outline sm" onClick={() => setStatus(m.id, "read")}>Mark read</button>}
              {m.status !== "replied" && <button className="btn sm" onClick={() => setStatus(m.id, "replied")}>Mark replied</button>}
            </div>
          </div>
        )) : <p className="text-sm" style={{ color: "var(--mu)" }}>No messages.</p>}
      </div>
    </div>
  );
}
