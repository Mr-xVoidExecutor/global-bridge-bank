"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/lib/site";

type Block = { id: number; title: string; body: string; extra: any };
export default function BranchesPage() {
  const [items, setItems] = useState<Block[]>([]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("content_blocks").select("id,title,body,extra").eq("type", "branch").eq("published", true).order("sort").then(({ data }) => setItems((data as Block[]) || []));
  }, []);
  return (
    <div>
      <PageHero title="Branches & ATMs" subtitle="Find us near you." />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-2">
          {(items.length ? items : [{ id: 0, title: "Head Office", body: SITE.address, extra: {} }]).map((b) => (
            <div key={b.id} className="card hover p-5">
              <h4 className="font-bold">{b.title}</h4>
              <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>{b.body}</p>
              <a className="mt-3 inline-block text-sm font-bold" style={{ color: "var(--pr)" }}
                href={`https://www.google.com/maps/search/${encodeURIComponent(b.title + " " + b.body)}`} target="_blank" rel="noreferrer">View on map →</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
