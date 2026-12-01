"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { PageHero } from "@/components/page-hero";

type Block = { id: number; title: string; body: string };
export default function ServicesPage() {
  const [items, setItems] = useState<Block[]>([]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("content_blocks").select("id,title,body").eq("type", "service").eq("published", true).order("sort").then(({ data }) => setItems((data as Block[]) || []));
  }, []);
  return (
    <div>
      <PageHero title="Our Services" subtitle="Everyday banking and international transfers, in one place." />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(items.length ? items : [{ id: 0, title: "Services coming soon", body: "Our full list of services will appear here." }]).map((s) => (
            <div key={s.id} className="card hover p-5">
              <h4 className="font-bold">{s.title}</h4>
              <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
