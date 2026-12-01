"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseReady } from "@/lib/supabaseClient";

type Block = { id: number; title: string; body: string };
export default function FaqPage() {
  const [items, setItems] = useState<Block[]>([]);
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.from("content_blocks").select("id,title,body").eq("type", "faq").eq("published", true).order("sort").then(({ data }) => setItems((data as Block[]) || []));
  }, []);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Frequently Asked Questions</h1>
      <div className="mt-5 space-y-2">
        {(items.length ? items : [{ id: 0, title: "How long does a transfer take?", body: "Usually a few minutes to one business day." }]).map((f) => (
          <details key={f.id} className="card p-4"><summary className="cursor-pointer font-semibold">{f.title}</summary><p className="mt-2 text-sm" style={{ color: "var(--mu)" }}>{f.body}</p></details>
        ))}
      </div>
    </div>
  );
}
