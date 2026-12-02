"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { tk, fmtAcc, dateOnly } from "@/lib/format";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/icons";
import { ALL_ITEMS } from "@/lib/menu";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { loading, userId, profile, accounts, signOut } = useAuth();
  const { dark, toggle } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!userId) { router.replace("/login"); return; }
    if (profile && profile.role !== "user") router.replace("/admin/dashboard");
  }, [loading, userId, profile, router]);

  if (loading || !profile) return <div className="px-4 py-10 text-center">Loading...</div>;

  const home = pathname === "/dashboard";
  const total = accounts.reduce((s, a) => s + Number(a.balance), 0);
  const title = ALL_ITEMS.find((i) => i.href === pathname)?.label || "Dashboard";
  const kyc = profile.kyc_status === "verified" ? ["Verified", "ok"] : profile.kyc_status === "pending" ? ["Under review", "wa"] : profile.kyc_status === "rejected" ? ["Rejected", "er"] : ["Not submitted", "wa"];

  async function copy(no: string) {
    try { await navigator.clipboard.writeText(no); setCopied(no); setTimeout(() => setCopied(""), 1800); } catch {}
  }
  async function out() { await signOut(); router.replace("/login"); }

  return (
    <div className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-6">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard" aria-label="Dashboard home"><Logo size={36} /></Link>
        <div className="flex items-center gap-2">
          <button className="icon-btn" onClick={toggle} aria-label="Toggle color theme"><Icon name={dark ? "sun" : "moon"} size={18} /></button>
          <button className="btn sm outline" onClick={out}><Icon name="out" size={16} />Sign out</button>
        </div>
      </div>

      {home ? (
        <header className="me mt-4">
          <Link href="/dashboard/profile" className="av" aria-label="Edit profile photo">
            {profile.photo ? <img src={profile.photo} alt="Profile" /> : (profile.full_name || "?").charAt(0)}
            <span className="cam"><Icon name="cam" size={15} /></span>
          </Link>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-extrabold sm:text-2xl">{profile.full_name}</h1>
            <div className="sub">{profile.email}{profile.phone ? ` · ${profile.phone}` : ""}</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {accounts.map((a) => (
                <span key={a.id} className="acn">
                  <span>{a.type === "savings" ? "Savings" : "Current"} {fmtAcc(a.acc_no)}</span>
                  <button type="button" onClick={() => copy(a.acc_no)} aria-label="Copy account number">
                    <Icon name={copied === a.acc_no ? "shield" : "copy"} size={15} />
                  </button>
                </span>
              ))}
            </div>
          </div>
          <div className="bal">
            <div><span>Total balance</span><b>{tk(total)}</b></div>
            <span className={`pill ${kyc[1]}`}><Icon name="shield" size={14} />KYC {kyc[0].toLowerCase()}</span>
            <small>Customer since {dateOnly(profile.created_at)}</small>
          </div>
        </header>
      ) : (
        <div className="mt-4 flex items-center gap-3">
          <Link href="/dashboard" className="icon-btn" aria-label="Back to dashboard"><Icon name="back" size={18} /></Link>
          <h1 className="text-xl font-extrabold sm:text-2xl">{title}</h1>
        </div>
      )}

      <div className="mt-4 min-w-0 sm:mt-5">{children}</div>
    </div>
  );
}
