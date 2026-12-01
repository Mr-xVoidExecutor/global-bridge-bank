"use client";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { dt } from "@/lib/format";

export default function NotificationsPage() {
  const { notifications, refresh } = useAuth();
  async function markRead(id: number) { await supabase.rpc("mark_notification_read", { p_id: id }); refresh(); }
  return (
    <div className="card p-4">
      <h4 className="font-semibold">Notifications</h4>
      <div className="mt-2 space-y-2">
        {notifications.length ? notifications.map((n) => (
          <div key={n.id} className="rounded-lg p-3 text-sm" style={{ background: n.read ? "var(--bg)" : "#FFF3CD", color: n.read ? "var(--ink)" : "#5c4400" }}>
            <div className="flex items-center justify-between"><b>{n.title}</b><span className="text-xs">{dt(n.created_at)}</span></div>
            <p className="mt-1">{n.body}</p>
            {!n.read && <button className="btn outline sm mt-2" onClick={() => markRead(n.id)}>Mark as read</button>}
          </div>
        )) : <p className="text-sm" style={{ color: "var(--mu)" }}>No notifications.</p>}
      </div>
    </div>
  );
}
