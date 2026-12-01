"use client";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase, supabaseReady } from "./supabaseClient";
import type { Profile, Account, Card, Notif } from "./types";

type Ctx = {
  ready: boolean; loading: boolean; userId: string | null; profile: Profile | null;
  accounts: Account[]; cards: Card[]; notifications: Notif[];
  refresh: () => Promise<void>; signOut: () => Promise<void>;
};
const AuthCtx = createContext<Ctx>({
  ready: false, loading: true, userId: null, profile: null, accounts: [], cards: [], notifications: [],
  refresh: async () => {}, signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [notifications, setNotifications] = useState<Notif[]>([]);

  const load = useCallback(async () => {
    if (!supabaseReady) { setLoading(false); return; }
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id || null;
    setUserId(uid);
    if (!uid) { setProfile(null); setAccounts([]); setCards([]); setNotifications([]); setLoading(false); return; }
    const [p, a, n] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).single(),
      supabase.from("accounts").select("*").eq("user_id", uid).order("created_at"),
      supabase.from("notifications").select("*").eq("user_id", uid).order("created_at", { ascending: false }).limit(30),
    ]);
    setProfile((p.data as Profile) || null);
    const accs = (a.data as Account[]) || [];
    setAccounts(accs);
    setNotifications((n.data as Notif[]) || []);
    if (accs.length) {
      const c = await supabase.from("cards").select("*").in("account_id", accs.map((x) => x.id));
      setCards((c.data as Card[]) || []);
    } else setCards([]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    if (!supabaseReady) return;
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const signOut = async () => { await supabase.auth.signOut(); await load(); };

  return (
    <AuthCtx.Provider value={{ ready: supabaseReady, loading, userId, profile, accounts, cards, notifications, refresh: load, signOut }}>
      {children}
    </AuthCtx.Provider>
  );
}
export const useAuth = () => useContext(AuthCtx);
