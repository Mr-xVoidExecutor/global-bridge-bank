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
    if (me.role !== "admin") return NextResponse.json({ error: "Only an administrator can open new customers." }, { status: 403 });
    if (!body.email || !body.password || body.password.length < 6) return NextResponse.json({ error: "Provide an email and a password of at least 6 characters." }, { status: 400 });
    const { data, error } = await sb.auth.admin.createUser({
      email: body.email, password: body.password, email_confirm: true, user_metadata: { full_name: body.full_name || "" },
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    const uid = data.user.id;
    await sb.from("profiles").update({ phone: body.phone || null }).eq("id", uid);
    const { data: acc } = await sb.from("accounts").select("id,balance").eq("user_id", uid).eq("type", "savings").single();
    if (acc) {
      await sb.from("accounts").update({ type: body.acc_type === "current" ? "current" : "savings" }).eq("id", acc.id);
      const deposit = Math.max(0, Number(body.deposit) || 0);
      if (deposit > 0) {
        await sb.from("accounts").update({ balance: deposit }).eq("id", acc.id);
        await sb.from("transactions").insert({ account_id: acc.id, kind: "Deposit", descr: "Initial deposit", amount: deposit, balance_after: deposit });
      }
    }
    return NextResponse.json({ id: uid });
  }

  if (body.action === "delete") {
    if (me.role !== "admin") return NextResponse.json({ error: "Only an administrator can delete customers." }, { status: 403 });
    if (body.id === u.user.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
    const { error } = await sb.auth.admin.deleteUser(body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
