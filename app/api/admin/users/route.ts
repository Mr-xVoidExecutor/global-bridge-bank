import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Server is missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY." }, { status: 500 });
  const sb = createClient(url, serviceKey);

  const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const { data: u } = await sb.auth.getUser(token);
  if (!u?.user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const { data: me } = await sb.from("profiles").select("role").eq("id", u.user.id).single();
  if (!me || (me.role !== "admin" && me.role !== "officer")) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

  const body = await req.json();

  if (body.action === "create") {
    if (me.role !== "admin") return NextResponse.json({ error: "Only an administrator can open new accounts." }, { status: 403 });
    if (!/^\d{6}$/.test(String(body.password || ""))) return NextResponse.json({ error: "The PIN must be exactly 6 digits." }, { status: 400 });
    const email = String(body.email || "").trim() || `member-${crypto.randomUUID().slice(0, 8)}@members.globalbridgebank.com`;
    const { data, error } = await sb.auth.admin.createUser({
      email, password: String(body.password), email_confirm: true, user_metadata: { full_name: body.full_name || "" },
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    const uid = data.user.id;
    await sb.from("profiles").update({ phone: body.phone || null }).eq("id", uid);
    const { data: acc } = await sb.from("accounts").select("id,balance,acc_no").eq("user_id", uid).eq("type", "savings").single();
    if (acc) {
      await sb.from("accounts").update({ type: body.acc_type === "current" ? "current" : "savings" }).eq("id", acc.id);
      const deposit = Math.max(0, Number(body.deposit) || 0);
      if (deposit > 0) {
        await sb.from("accounts").update({ balance: deposit }).eq("id", acc.id);
        await sb.from("transactions").insert({ account_id: acc.id, kind: "Deposit", descr: "Initial deposit", amount: deposit, balance_after: deposit });
      }
    }
    return NextResponse.json({ id: uid, acc_no: acc?.acc_no || null });
  }

  if (body.action === "set_pin") {
    if (me.role !== "admin") return NextResponse.json({ error: "Only an administrator can reset a PIN." }, { status: 403 });
    if (!/^\d{6}$/.test(String(body.pin || ""))) return NextResponse.json({ error: "The PIN must be exactly 6 digits." }, { status: 400 });
    const { data: target } = await sb.from("profiles").select("role").eq("id", body.id).single();
    if (!target || target.role !== "user") return NextResponse.json({ error: "PIN reset is only for account holders." }, { status: 400 });
    const { error } = await sb.auth.admin.updateUserById(body.id, { password: String(body.pin) });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "delete") {
    if (me.role !== "admin") return NextResponse.json({ error: "Only an administrator can delete accounts." }, { status: 403 });
    if (body.id === u.user.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
    const { error } = await sb.auth.admin.deleteUser(body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
