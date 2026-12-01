"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";

type Block = { id: number; title: string; body: string };
export default function ServicesPage() {
  const [items, setItems] = useState<Block[]>([]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("content_blocks").select("id,title,body").eq("type", "service").eq("published", true).order("sort").then(({ data }) => setItems((data as Block[]) || []));
  }, []);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold">Our Services</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(items.length ? items : [{ id: 0, title: "Services coming soon", body: "Services can be added here from the admin panel." }]).map((s) => (
          <div key={s.id} className="card p-4"><h4 className="font-semibold">{s.title}</h4><p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{s.body}</p></div>
        ))}
      </div>
    </div>
  );
}
