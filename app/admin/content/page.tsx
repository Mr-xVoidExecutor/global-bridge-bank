"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Block = { id: number; type: string; title: string; body: string; sort: number; published: boolean };
const TYPES = ["service", "faq", "news", "branch"];

export default function ContentPage() {
  const [type, setType] = useState("service");
  const [items, setItems] = useState<Block[]>([]);
  const [form, setForm] = useState({ id: null as number | null, title: "", body: "", sort: "0", published: true });
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const { data } = await supabase.from("content_blocks").select("*").eq("type", type).order("sort");
    setItems((data as any) || []);
  }
  useEffect(() => { load(); setForm({ id: null, title: "", body: "", sort: "0", published: true }); }, [type]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.rpc("admin_upsert_content", {
      p_id: form.id, p_type: type, p_title: form.title, p_body: form.body, p_extra: null, p_sort: Number(form.sort) || 0, p_published: form.published,
    });
    if (error) setMsg(error.message);
    else { setMsg(null); setForm({ id: null, title: "", body: "", sort: "0", published: true }); load(); }
  }
  function edit(b: Block) { setForm({ id: b.id, title: b.title, body: b.body || "", sort: String(b.sort), published: b.published }); }
  async function remove(id: number) { await supabase.rpc("admin_delete_content", { p_id: id }); load(); }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {TYPES.map((t) => (<button key={t} className="tag" style={type === t ? { background: "var(--pr)", color: "#fff" } : {}} onClick={() => setType(t)}>{t}</button>))}
      </div>
      <form onSubmit={save} className="card p-4">
        <h4 className="font-semibold">{form.id ? "Edit" : "Add"} {type}</h4>
        <label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <label className="label">Body</label><textarea className="input" rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        <div className="mt-2 flex items-center gap-4">
          <div><label className="label">Sort order</label><input className="input" style={{ width: 100 }} type="number" value={form.sort} onChange={(e) => setForm({ ...form, sort: e.target.value })} /></div>
          <label className="mt-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published</label>
        </div>
        {msg && <div className="mt-2 text-sm" style={{ color: "var(--er)" }}>{msg}</div>}
        <div className="mt-3 flex gap-2">
          <button className="btn sm">{form.id ? "Save changes" : "Add"}</button>
          {form.id && <button type="button" className="btn outline sm" onClick={() => setForm({ id: null, title: "", body: "", sort: "0", published: true })}>Cancel</button>}
        </div>
      </form>
      <div className="card p-4">
        <h4 className="font-semibold">Existing items</h4>
        <div className="mt-2 space-y-2">
          {items.length ? items.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-lg p-2" style={{ background: "var(--bg)" }}>
              <div><b>{b.title}</b> {!b.published && <span className="tag">draft</span>}</div>
              <div className="flex gap-2"><button className="btn outline sm" onClick={() => edit(b)}>Edit</button><button className="btn danger sm" onClick={() => remove(b.id)}>Delete</button></div>
            </div>
          )) : <p className="text-sm" style={{ color: "var(--mu)" }}>Nothing here yet.</p>}
        </div>
      </div>
    </div>
  );
}
