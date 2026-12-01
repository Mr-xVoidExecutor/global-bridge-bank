import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !serviceKey || !anonKey) {
    return NextResponse.json({ error: "Sign-in is temporarily unavailable." }, { status: 500 });
  }

  let body: any = {};
  try { body = await req.json(); } catch {}
  const accNo = String(body.accNo || "").replace(/\D/g, "");
  const pin = String(body.pin || "");
  const generic = { error: "Incorrect account number or PIN." };
  if (accNo.length < 6 || accNo.length > 20 || !pin) return NextResponse.json(generic, { status: 401 });

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const lockKey = `acc:${accNo}`;

  const { data: locked } = await admin.rpc("check_login_lock", { p_email: lockKey });
  if (locked) {
    return NextResponse.json({ error: "Too many failed attempts. Please try again in 15 minutes." }, { status: 429 });
  }

  const fail = async () => {
    await admin.rpc("record_failed_login", { p_email: lockKey });
    return NextResponse.json(generic, { status: 401 });
  };

  const { data: acc } = await admin.from("accounts").select("user_id").eq("acc_no", accNo).maybeSingle();
  if (!acc) return fail();

  const { data: prof } = await admin.from("profiles").select("email,role").eq("id", acc.user_id).maybeSingle();
  if (!prof || prof.role !== "user" || !prof.email) return fail();

  const anon = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await anon.auth.signInWithPassword({ email: prof.email, password: pin });
  if (error || !data.session) return fail();

  return NextResponse.json({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });
}
