"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/auth";
import { adminApi } from "@/lib/api";

type Row = { id: string; full_name: string; email: string; role: string };

export default function AdminsPage() {
  const { userId } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ full_name: "", email: "", password: "", role: "officer" });
  const [msg, setMsg] = useState<{ t: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() { const { data } = await supabase.from("profiles").select("id,full_name,email,role").neq("role", "user").order("full_name"); setRows((data as any) || []); }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      await adminApi({ action: "create", full_name: form.full_name, email: form.email, password: form.password });
      const created = (await supabase.from("profiles").select("id").eq("email", form.email).single()).data;
      if (created) await supabase.rpc("admin_set_role", { p_user: created.id, p_role: form.role });
      setForm({ full_name: "", email: "", password: "", role: "officer" });
      setMsg({ t: "ok", text: "Staff account created." }); load();
    } catch (e: any) { setMsg({ t: "err", text: e.message }); }
    setBusy(false);
  }
  async function setRole(id: string, role: string) {
    if (id === userId) { setMsg({ t: "err", text: "You cannot change your own role." }); return; }
    const { error } = await supabase.rpc("admin_set_role", { p_user: id, p_role: role });
    setMsg(error ? { t: "err", text: error.message } : null); load();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="card p-4">
        <h4 className="font-semibold">Add Staff Account</h4>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className="label">Full name</label><input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label">Password</label><input className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div><label className="label">Role</label><select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="officer">Officer</option><option value="admin">Administrator</option></select></div>
        </div>
        {msg && <div className="mt-2 text-sm" style={{ color: msg.t === "err" ? "var(--er)" : "var(--ok)" }}>{msg.text}</div>}
        <button className="btn sm mt-3" disabled={busy}>Create</button>
      </form>
      <div className="card p-4">
        <h4 className="font-semibold">Staff &amp; Roles</h4>
        <div className="mt-2 overflow-x-auto">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}><td>{r.full_name}</td><td>{r.email}</td><td><span className="tag">{r.role}</span></td>
                  <td>{r.id !== userId && (<select className="input" style={{ width: "auto" }} value={r.role} onChange={(e) => setRole(r.id, e.target.value)}>
                    <option value="officer">Officer</option><option value="admin">Administrator</option><option value="user">Demote to customer</option>
                  </select>)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
