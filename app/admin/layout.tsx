"use client";
import "./admin.css";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";

type Item = { label: string; href: string; adminOnly?: boolean };
type Group = { key: string; label: string; icon: string; href?: string; items?: Item[] };

const ICONS: Record<string, string> = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  users: "M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  bank: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  chev: "M9 6l6 6-6 6",
};
function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const GROUPS: Group[] = [
  { key: "dash", label: "Dashboard", icon: "grid", href: "/admin/dashboard" },
  { key: "cust", label: "Customers", icon: "users", items: [
    { label: "All Customers", href: "/admin/customers" },
    { label: "Open New Account", href: "/admin/customers/new", adminOnly: true },
  ] },
  { key: "bank", label: "Banking", icon: "bank", items: [
    { label: "Transactions", href: "/admin/transactions" },
    { label: "Loans & FDR", href: "/admin/loans" },
  ] },
  { key: "web", label: "Website", icon: "globe", items: [
    { label: "Rates & Fees", href: "/admin/rates", adminOnly: true },
    { label: "Site Content", href: "/admin/content", adminOnly: true },
    { label: "Messages", href: "/admin/messages" },
  ] },
  { key: "sys", label: "System", icon: "shield", items: [
    { label: "Reports", href: "/admin/reports" },
    { label: "Audit Log", href: "/admin/audit" },
    { label: "Staff & Roles", href: "/admin/admins", adminOnly: true },
  ] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { loading, userId, profile, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || "";
  const isAdminLogin = pathname === "/admin";
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const isAdmin = profile?.role === "admin";
  const groups = useMemo(
    () => GROUPS.map((g) => ({ ...g, items: g.items?.filter((i) => isAdmin || !i.adminOnly) })).filter((g) => g.href || (g.items && g.items.length)),
    [isAdmin]
  );

  // Longest matching href wins, so /admin/customers/new does not also light up "All Customers".
  const currentHref = useMemo(() => {
    const all = groups.flatMap((g) => (g.href ? [g.href] : (g.items || []).map((i) => i.href)));
    const hits = all.filter((h) => pathname === h || pathname.startsWith(h + "/"));
    return hits.sort((a, b) => b.length - a.length)[0] || "";
  }, [groups, pathname]);
  const activeGroup = groups.find((g) => (g.href ? g.href === currentHref : g.items?.some((i) => i.href === currentHref)));
  const activeItem = activeGroup?.items?.find((i) => i.href === currentHref);
  const title = activeItem?.label || activeGroup?.label || "Admin";

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (activeGroup) setExpanded((e) => ({ ...e, [activeGroup.key]: true })); }, [activeGroup?.key]);

  useEffect(() => {
    if (loading) return;
    if (!userId) { if (!isAdminLogin) router.replace("/admin"); return; }
    if (profile?.role === "user") router.replace("/dashboard");
    else if (isAdminLogin && profile && ["admin", "officer"].includes(profile.role)) router.replace("/admin/dashboard");
  }, [loading, userId, profile, router, isAdminLogin]);

  if (isAdminLogin && !userId) return <div className="adm">{children}</div>;
  if (loading || !profile) return <div className="adm grid place-items-center text-sm" style={{ minHeight: "100vh", color: "var(--mu)" }}>Loading console...</div>;
  if (profile.role === "user") return <div className="adm grid place-items-center text-sm" style={{ minHeight: "100vh" }}>Redirecting...</div>;
  if (isAdminLogin) return <div className="adm grid place-items-center text-sm" style={{ minHeight: "100vh", color: "var(--mu)" }}>Opening dashboard...</div>;

  async function logout() { await signOut(); router.replace("/admin"); }
  const name = profile.full_name || profile.email || "Admin";

  return (
    <div className="adm">
      <div className="adm-backdrop" data-open={open} onClick={() => setOpen(false)} />
      <aside className="adm-side" data-open={open} aria-label="Admin navigation">
        <div className="adm-brand">
          <span className="adm-brand-mark"><Icon name="shield" className="h-5 w-5" /></span>
          <span><b>Bridge Admin</b><small>Control Console</small></span>
        </div>
        <nav className="adm-nav">
          <div className="adm-cap">Menu</div>
          {groups.map((g) => g.href ? (
            <Link key={g.key} href={g.href} className="adm-link" data-active={currentHref === g.href}>
              <Icon name={g.icon} className="adm-ico" /> {g.label}
            </Link>
          ) : (
            <div key={g.key} className="mt-1">
              <button type="button" className="adm-grp" aria-expanded={!!expanded[g.key]} data-has-active={activeGroup?.key === g.key}
                onClick={() => setExpanded((e) => ({ ...e, [g.key]: !e[g.key] }))}>
                <Icon name={g.icon} className="adm-ico" /> {g.label}
                <Icon name="chev" className="adm-chev" />
              </button>
              <div className="adm-sub" data-open={!!expanded[g.key]}>
                <div>
                  {g.items!.map((i) => (
                    <Link key={i.href} href={i.href} className="adm-sub-link" data-active={currentHref === i.href}>{i.label}</Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </nav>
        <div className="adm-foot">
          <div className="adm-user">
            <span className="adm-avatar">{name.charAt(0).toUpperCase()}</span>
            <span className="min-w-0"><b>{name}</b><small>{isAdmin ? "Administrator" : "Officer"}</small></span>
          </div>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-burger" onClick={() => setOpen(true)} aria-label="Open menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <div className="adm-crumb"><small>{activeGroup?.label || "Console"}</small><b>{title}</b></div>
          <div style={{ flex: 1 }} />
          <span className="adm-role">{isAdmin ? "Administrator" : "Officer"}</span>
          <button type="button" className="adm-out" onClick={logout}>Log out</button>
        </header>
        <div className="adm-body">{children}</div>
      </div>
    </div>
  );
}
