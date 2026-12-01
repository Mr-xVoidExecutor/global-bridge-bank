"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";

type Block = { id: number; title: string; body: string; extra: any };
export default function BranchesPage() {
  const [items, setItems] = useState<Block[]>([]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("content_blocks").select("id,title,body,extra").eq("type", "branch").eq("published", true).order("sort").then(({ data }) => setItems((data as Block[]) || []));
  }, []);
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold">Branches &amp; ATMs</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {(items.length ? items : [{ id: 0, title: "Main Branch", body: "Gulshan-2, Dhaka", extra: {} }]).map((b) => (
          <div key={b.id} className="card p-4">
            <h4 className="font-semibold">{b.title}</h4>
            <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{b.body}</p>
            <a className="mt-2 inline-block text-sm underline" style={{ color: "var(--pr)" }}
               href={`https://www.google.com/maps/search/${encodeURIComponent(b.title + " " + b.body)}`} target="_blank" rel="noreferrer">View on map</a>
          </div>
        ))}
      </div>
    </div>
  );
}
