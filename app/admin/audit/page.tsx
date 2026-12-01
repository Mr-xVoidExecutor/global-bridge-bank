"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { dt } from "@/lib/format";

type Row = { id: number; actor: string; action: string; target: string; details: any; created_at: string };

export default function AuditPage() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => { supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(300).then(({ data }) => setRows((data as any) || [])); }, []);
  return (
    <div className="card p-4">
      <h4 className="font-semibold">Audit Log</h4>
      <div className="mt-2 overflow-x-auto">
        <table>
          <thead><tr><th>Date</th><th>Actor</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
          <tbody>
            {rows.length ? rows.map((r) => (
              <tr key={r.id}><td>{dt(r.created_at)}</td><td>{r.actor}</td><td>{r.action}</td><td>{r.target}</td>
                <td style={{ whiteSpace: "normal", minWidth: 220 }}>{JSON.stringify(r.details)}</td></tr>
            )) : (<tr><td colSpan={5}>No entries.</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
