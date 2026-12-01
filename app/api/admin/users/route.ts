import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) return fail("Server is missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.", 500);
    const sb = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    const token = (req.headers.get("authorization") || "").replace("Bearer ", "");
    const { data: u } = await sb.auth.getUser(token);
    if (!u?.user) return fail("Please log in.", 401);
    const { data: me } = await sb.from("profiles").select("role").eq("id", u.user.id).single();
    if (!me || (me.role !== "admin" && me.role !== "officer")) return fail("Not authorized.", 403);

    const body = await req.json();

    if (body.action === "create") {
      if (me.role !== "admin") return fail("Only an administrator can open new accounts.", 403);
      const pin = String(body.password || "");
      if (!/^\d{6}$/.test(pin)) return fail("The PIN must be exactly 6 digits.");

      // Account number: manual (admin types it) or auto (system generates it).
      const manual = body.acc_no_mode === "manual";
      const manualNo = String(body.acc_no || "").replace(/\D/g, "");
      if (manual) {
        if (manualNo.length < 6 || manualNo.length > 20) return fail("Account number must be 6 to 20 digits.");
        const { data: dup } = await sb.from("accounts").select("id").eq("acc_no", manualNo).maybeSingle();
        if (dup) return fail("This account number is already in use. Choose another one.");
      }

      const email = String(body.email || "").trim().toLowerCase() || `member-${crypto.randomUUID().slice(0, 8)}@members.globalbridgebank.com`;
      const { data, error } = await sb.auth.admin.createUser({
        email, password: pin, email_confirm: true, user_metadata: { full_name: body.full_name || "" },
      });
      if (error || !data?.user) return fail(error?.message || "Could not create the user.");
      const uid = data.user.id;

      const rollback = async (msg: string) => { await sb.auth.admin.deleteUser(uid); return fail(msg, 500); };

      // The database trigger normally creates the profile + first account. Find it (or create it if missing).
      const { data: prof } = await sb.from("profiles").select("id").eq("id", uid).maybeSingle();
      if (!prof) {
        const { error: pe } = await sb.from("profiles").insert({ id: uid, full_name: body.full_name || "", email });
        if (pe) return rollback(`Profile could not be created: ${pe.message}`);
      }
      await sb.from("profiles").update({ phone: body.phone || null, full_name: body.full_name || "" }).eq("id", uid);

      let { data: acc } = await sb.from("accounts").select("id,acc_no").eq("user_id", uid).order("created_at", { ascending: true }).limit(1).maybeSingle();
      const accType = body.acc_type === "current" ? "current" : "savings";
      const deposit = Math.max(0, Number(body.deposit) || 0);

      if (!acc) {
        let accNo = manualNo;
        if (!manual) {
          const { data: gen } = await sb.rpc("gen_acc_no", { p_type: accType });
          accNo = String(gen || "");
        }
        const { data: created, error: ae } = await sb.from("accounts").insert({ user_id: uid, type: accType, acc_no: accNo }).select("id,acc_no").single();
        if (ae || !created) return rollback(`Account could not be created: ${ae?.message || "unknown error"}`);
        acc = created;
        await sb.from("cards").insert({ account_id: created.id, last4: String(Math.floor(Math.random() * 10000)).padStart(4, "0") });
      } else {
        const patch: Record<string, unknown> = { type: accType };
        if (manual) patch.acc_no = manualNo;
        else if (accType === "current") {
          // The trigger made a savings-coded number; issue a current-coded one instead.
          const { data: gen } = await sb.rpc("gen_acc_no", { p_type: "current" });
          if (gen) patch.acc_no = String(gen);
        }
        const { error: ue } = await sb.from("accounts").update(patch).eq("id", acc.id);
        if (ue) return rollback(ue.message.includes("duplicate") ? "This account number is already in use." : `Account update failed: ${ue.message}`);
        if (patch.acc_no) acc = { ...acc, acc_no: String(patch.acc_no) };
      }

      if (deposit > 0) {
        await sb.from("accounts").update({ balance: deposit }).eq("id", acc!.id);
        await sb.from("transactions").insert({ account_id: acc!.id, kind: "Deposit", descr: "Initial deposit", amount: deposit, balance_after: deposit });
      }
      return NextResponse.json({ id: uid, acc_no: acc!.acc_no });
    }

    if (body.action === "set_pin") {
      if (me.role !== "admin") return fail("Only an administrator can reset a PIN.", 403);
      if (!/^\d{6}$/.test(String(body.pin || ""))) return fail("The PIN must be exactly 6 digits.");
      const { data: target } = await sb.from("profiles").select("role").eq("id", body.id).single();
      if (!target || target.role !== "user") return fail("PIN reset is only for account holders.");
      const { error } = await sb.auth.admin.updateUserById(body.id, { password: String(body.pin) });
      if (error) return fail(error.message);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "delete") {
      if (me.role !== "admin") return fail("Only an administrator can delete accounts.", 403);
      if (body.id === u.user.id) return fail("You cannot delete your own account.");
      const { error } = await sb.auth.admin.deleteUser(body.id);
      if (error) return fail(error.message);
      return NextResponse.json({ ok: true });
    }

    return fail("Unknown action.");
  } catch (e: any) {
    return fail(e?.message || "Unexpected server error.", 500);
  }
}
