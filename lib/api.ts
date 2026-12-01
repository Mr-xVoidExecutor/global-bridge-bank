import { supabase } from "./supabaseClient";

export async function adminApi(body: Record<string, unknown>) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const res = await fetch("/api/admin/users", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json: any = {};
  try { json = text ? JSON.parse(text) : {}; } catch { json = { error: `Server error (${res.status}). Check Vercel logs.` }; }
  if (!res.ok) throw new Error(json.error || `Something went wrong (${res.status}).`);
  return json;
}
