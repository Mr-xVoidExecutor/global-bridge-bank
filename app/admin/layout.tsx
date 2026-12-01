"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";

const nav = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/transactions", label: "Transactions" },
  { href: "/admin/loans", label: "Loans & FDR" },
  { href: "/admin/rates", label: "Rates & Fees" },
  { href: "/admin/content", label: "Site Content" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/audit", label: "Audit Log" },
  { href: "/admin/admins", label: "Staff & Roles" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { loading, userId, profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isAdminLogin = pathname === "/admin";

  useEffect(() => {
    if (loading) return;
    if (!userId) {
      if (!isAdminLogin) router.replace("/admin");
      return;
    }
    if (typeof window !== "undefined" && sessionStorage.getItem("otp_ok") !== "1") {
      router.replace("/admin");
      return;
    }
    if (profile?.role === "user") router.replace("/dashboard");
    else if (isAdminLogin && profile && ["admin", "officer"].includes(profile.role)) router.replace("/admin/dashboard");
  }, [loading, userId, profile, router, isAdminLogin]);

  if (isAdminLogin && !userId) return <>{children}</>;
  if (loading || !profile) return <div className="px-4 py-10 text-center">Loading...</div>;
  if (profile.role === "user") return <div className="px-4 py-10 text-center">Redirecting...</div>;

  const adminOnly = ["/admin/rates", "/admin/content", "/admin/admins"];
  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-4 sm:py-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold sm:text-2xl">Admin Panel</h1>
        <span className="tag w-fit">Signed in as {profile.role === "admin" ? "Administrator" : "Officer"}: {profile.full_name}</span>
      </div>
      <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-5">
        <aside className="card p-2 sm:p-3">
          <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {nav.map((n) => {
              const disabled = profile.role !== "admin" && adminOnly.includes(n.href);
              return disabled ? null : (
                <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}
                  className="shrink-0 rounded-lg px-3 py-2.5 text-sm lg:w-full"
                  style={pathname === n.href ? { background: "var(--pr)", color: "#fff" } : { color: "var(--ink)" }}>
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
