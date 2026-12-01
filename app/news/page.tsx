"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { dateOnly } from "@/lib/format";
import { PageHero } from "@/components/page-hero";

type Block = { id: number; title: string; body: string; created_at: string };
export default function NewsPage() {
  const [items, setItems] = useState<Block[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("content_blocks").select("id,title,body,created_at").eq("type", "news").eq("published", true).order("created_at", { ascending: false }).then(({ data }) => setItems((data as Block[]) || []));
  }, []);
  return (
    <div>
      <PageHero title="News & Financial Tips" subtitle="Announcements and useful money tips." />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="space-y-3">
          {(items.length ? items : [{ id: 0, title: "News coming soon", body: "Latest announcements will appear here.", created_at: new Date().toISOString() }]).map((n) => (
            <div key={n.id} className="card hover cursor-pointer p-5" onClick={() => setOpen(open === n.id ? null : n.id)}>
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-bold">{n.title}</h4>
                <span className="shrink-0 text-xs" style={{ color: "var(--mu)" }}>{dateOnly(n.created_at)}</span>
              </div>
              {open === n.id && <p className="mt-2 text-sm" style={{ color: "var(--mu)" }}>{n.body}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
