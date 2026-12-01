"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";

const nav = [
  { href: "/admin", label: "Dashboard" },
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

  useEffect(() => {
    if (loading) return;
    if (!userId) { router.replace("/login"); return; }
    if (typeof window !== "undefined" && sessionStorage.getItem("otp_ok") !== "1") { router.replace("/login"); return; }
    if (profile && profile.role === "user") router.replace("/dashboard");
  }, [loading, userId, profile, router]);

  if (loading || !profile) return <div className="px-4 py-10 text-center">Loading...</div>;
  const adminOnly = ["/admin/rates", "/admin/content", "/admin/admins"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <span className="tag">Signed in as {profile.role === "admin" ? "Administrator" : "Officer"}: {profile.full_name}</span>
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="card flex flex-row flex-wrap gap-1 p-2 lg:flex-col lg:p-3">
          {nav.map((n) => {
            const disabled = profile.role !== "admin" && adminOnly.includes(n.href);
            return disabled ? null : (
              <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm"
                style={pathname === n.href ? { background: "var(--pr)", color: "#fff" } : { color: "var(--ink)" }}>
                {n.label}
              </Link>
            );
          })}
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}
