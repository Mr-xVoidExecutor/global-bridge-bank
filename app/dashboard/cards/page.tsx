"use client";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

export default function CardsPage() {
  const { accounts, cards, refresh } = useAuth();
  async function toggle(id: string) { await supabase.rpc("toggle_card", { p_card: id }); refresh(); }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map((c) => {
        const acc = accounts.find((a) => a.id === c.account_id);
        return (
          <div key={c.id} className="card p-4">
            <div className="rounded-xl p-4 text-white" style={{ background: "var(--pr2)" }}>
              <div className="text-sm" style={{ color: "#C8DCDD" }}>Global Bridge Bank</div>
              <div className="mt-6 text-lg tracking-widest">&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; {c.last4}</div>
              <div className="mt-2 text-xs" style={{ color: "#C8DCDD" }}>{acc?.acc_no}</div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="tag">{c.status === "active" ? "Active" : "Blocked"}</span>
              <button className={`btn sm ${c.status === "active" ? "danger" : ""}`} onClick={() => toggle(c.id)}>
                {c.status === "active" ? "Block card" : "Activate card"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
