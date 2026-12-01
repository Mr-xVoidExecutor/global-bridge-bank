"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

const links = [
  { href: "/", label: "Home" }, { href: "/services", label: "Services" }, { href: "/rates", label: "Rates" },
  { href: "/branches", label: "Branches" }, { href: "/news", label: "News" }, { href: "/faq", label: "Help" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const { userId, profile, signOut } = useAuth();
  const { dark, toggle } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAdminRoute = pathname.startsWith("/admin");
  const accountHref = profile?.role === "user" ? "/dashboard" : "/admin/dashboard";
  const accountLabel = profile?.role === "user" ? "My Account" : "Admin Panel";

  return (
    <header className="sticky top-0 z-30 border-b" style={{ background: "var(--sf)", borderColor: "var(--ln)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <Link href="/" onClick={() => setOpen(false)} className="flex min-w-0 items-center gap-2 text-base font-bold sm:text-lg" style={{ color: "var(--pr)" }}>
          <span className="inline-block h-6 w-6 shrink-0 rounded-md" style={{ background: "var(--pr)" }} />
          <span className="truncate">Global Bridge Bank</span>
        </Link>
        {!isAdminRoute && <nav className="hidden items-center gap-3 text-sm lg:flex xl:gap-4" style={{ color: "var(--mu)" }}>
          {links.map((l) => <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="whitespace-nowrap hover:underline">{l.label}</Link>)}
        </nav>}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button className="btn outline sm" onClick={toggle} aria-label="Toggle color theme">{dark ? "Light" : "Dark"}</button>
          {userId ? (
            <>
              {!isAdminRoute && <Link href={accountHref} className="btn sm hidden sm:inline-flex">{accountLabel}</Link>}
              <button className="btn outline sm" onClick={() => signOut()}>Log out</button>
            </>
          ) : !isAdminRoute && <Link href="/login" className="btn sm hidden sm:inline-flex">Customer Login</Link>}
          {!isAdminRoute && <button className="btn outline sm lg:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-site-nav" aria-label={open ? "Close navigation menu" : "Open navigation menu"}>
            {open ? "Close" : "Menu"}
          </button>}
        </div>
      </div>
      {open && !isAdminRoute && (
        <nav id="mobile-site-nav" className="border-t px-3 py-3 sm:px-4 lg:hidden" style={{ borderColor: "var(--ln)", background: "var(--sf)" }}>
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined}
                className="rounded-lg px-3 py-2.5 text-sm" onClick={() => setOpen(false)}
                style={pathname === l.href ? { background: "var(--pr)", color: "#fff" } : { background: "var(--bg)", color: "var(--ink)" }}>
                {l.label}
              </Link>
            ))}
            {userId ? (
              <>
                <Link href={accountHref} className="rounded-lg px-3 py-2.5 text-sm" style={{ background: "var(--bg)", color: "var(--ink)" }} onClick={() => setOpen(false)}>{accountLabel}</Link>
                <button className="rounded-lg px-3 py-2.5 text-left text-sm" style={{ background: "var(--bg)", color: "var(--ink)" }} onClick={() => { setOpen(false); signOut(); }}>Log out</button>
              </>
            ) : <Link href="/login" className="rounded-lg px-3 py-2.5 text-sm" style={{ background: "var(--pr)", color: "#fff" }} onClick={() => setOpen(false)}>Customer Login</Link>}
          </div>
        </nav>
      )}
    </header>
  );
}
