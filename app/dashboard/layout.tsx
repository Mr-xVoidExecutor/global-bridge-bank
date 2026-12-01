"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { tk } from "@/lib/format";

const tabs = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/transfer", label: "Send Money" },
  { href: "/dashboard/internal", label: "Transfer Between My Accounts" },
  { href: "/dashboard/beneficiaries", label: "Beneficiaries" },
  { href: "/dashboard/statement", label: "Statement" },
  { href: "/dashboard/loans", label: "Loans & FDR" },
  { href: "/dashboard/cards", label: "Cards" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/profile", label: "Edit Profile" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { loading, userId, profile, accounts } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!userId) { router.replace("/login"); return; }
    if (typeof window !== "undefined" && sessionStorage.getItem("otp_ok") !== "1") { router.replace("/login"); return; }
    if (profile && profile.role !== "user") router.replace("/admin");
  }, [loading, userId, profile, router]);

  if (loading || !profile) return <div className="px-4 py-10 text-center">Loading...</div>;
  const total = accounts.reduce((s, a) => s + Number(a.balance), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="rounded-2xl p-5 text-white" style={{ background: "var(--pr2)" }}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold"
               style={{ background: "var(--ac)", color: "#1a1200", overflow: "hidden" }}>
            {profile.photo ? <img src={profile.photo} alt="Profile" className="h-full w-full object-cover" /> : (profile.full_name || "?").charAt(0)}
          </div>
          <div>
            <div style={{ color: "#C8DCDD" }}>Welcome, {profile.full_name}</div>
            <div className="text-2xl font-bold">{tk(total)}</div>
            <div className="text-xs" style={{ color: "#C8DCDD" }}>
              KYC: {profile.kyc_status === "verified" ? "Verified" : profile.kyc_status === "pending" ? "Under review" : profile.kyc_status === "rejected" ? "Rejected" : "Not submitted"}
            </div>
          </div>
        </div>
      </div>
      <nav className="mt-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} className="tag" style={pathname === t.href ? { background: "var(--pr)", color: "#fff", borderColor: "var(--pr)" } : {}}>{t.label}</Link>
        ))}
      </nav>
      <div className="mt-5">{children}</div>
    </div>
  );
}
