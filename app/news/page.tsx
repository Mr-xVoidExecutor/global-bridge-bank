"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { dateOnly } from "@/lib/format";

type Block = { id: number; title: string; body: string; created_at: string };
export default function NewsPage() {
  const [items, setItems] = useState<Block[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("content_blocks").select("id,title,body,created_at").eq("type", "news").eq("published", true).order("created_at", { ascending: false }).then(({ data }) => setItems((data as Block[]) || []));
  }, []);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">News &amp; Financial Tips</h1>
      <div className="mt-5 space-y-3">
        {(items.length ? items : [{ id: 0, title: "News coming soon", body: "News posts can be added from the admin panel.", created_at: new Date().toISOString() }]).map((n) => (
          <div key={n.id} className="card p-4 cursor-pointer" onClick={() => setOpen(open === n.id ? null : n.id)}>
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">{n.title}</h4>
              <span className="text-xs" style={{ color: "var(--mu)" }}>{dateOnly(n.created_at)}</span>
            </div>
            {open === n.id && <p className="mt-2 text-sm" style={{ color: "var(--mu)" }}>{n.body}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
