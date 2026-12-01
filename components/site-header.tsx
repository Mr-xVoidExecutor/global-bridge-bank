"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { Logo } from "@/components/logo";
import { ListRow } from "@/components/ui";

const links = [
  { href: "/", label: "Home" }, { href: "/services", label: "Services" }, { href: "/rates", label: "Rates" },
  { href: "/branches", label: "Branches" }, { href: "/news", label: "News" }, { href: "/faq", label: "Help" },
  { href: "/contact", label: "Contact" },
];

const megaItems = [
  { icon: "⇄", title: "Send Money Abroad", body: "Transfer to bank accounts and mobile wallets worldwide.", href: "/login" },
  { icon: "%", title: "Exchange Rates", body: "See today's rates and calculate the cost upfront.", href: "/rates" },
  { icon: "▤", title: "Loans & FDR", body: "Apply for loans and fixed deposits from your account.", href: "/services" },
  { icon: "⌂", title: "Branches", body: "Find a branch near you and meet our team.", href: "/branches" },
];

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function SiteHeader() {
  const { userId, profile, signOut } = useAuth();
  const { dark, toggle } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const isAdminRoute = pathname.startsWith("/admin");
  const accountHref = profile?.role === "user" ? "/dashboard" : "/admin/dashboard";
  const accountLabel = profile?.role === "user" ? "My Account" : "Admin Panel";
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => { setOpen(false); setMega(false); }, [pathname]);

  return (
    <header className="sticky top-0 z-40" style={{ background: "var(--sf)", boxShadow: "0 1px 0 var(--ln)" }} onMouseLeave={() => setMega(false)}>
      {/* Top utility bar (desktop) */}
      <div className="hidden border-b lg:block" style={{ borderColor: "var(--ln)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-5 px-4 py-2 text-[11px] font-extrabold uppercase tracking-wide">
          {!isAdminRoute && <Link href="/faq">Help</Link>}
          {!isAdminRoute && <Link href="/branches">Branches</Link>}
          {!isAdminRoute && <Link href="/contact">Contact us</Link>}
          <button className="topbtn" onClick={toggle} aria-label="Toggle color theme">{dark ? "Light" : "Dark"}</button>
          {userId && profile?.role === "user" ? (
            <>
              {!isAdminRoute && <Link href={accountHref} className="login-pill"><LockIcon /> {accountLabel}</Link>}
              <button className="login-pill" onClick={() => signOut()}>LOG OUT</button>
            </>
          ) : !isAdminRoute && <Link href="/login" className="login-pill"><LockIcon /> LOG IN</Link>}
        </div>
      </div>

      {/* Main bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 lg:py-0">
        <Link href="/" aria-label="Global Bridge Bank home" className="min-w-0 lg:py-3" onClick={() => setOpen(false)}>
          <Logo size={40} />
        </Link>

        {!isAdminRoute && (
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {links.map((l) =>
              l.href === "/services" ? (
                <button
                  key={l.href}
                  className="navlink"
                  data-active={active(l.href)}
                  aria-expanded={mega}
                  onMouseEnter={() => setMega(true)}
                  onClick={() => setMega((v) => !v)}
                >
                  Services ▾
                </button>
              ) : (
                <Link key={l.href} href={l.href} className="navlink" data-active={active(l.href)} aria-current={active(l.href) ? "page" : undefined} onMouseEnter={() => setMega(false)}>
                  {l.label}
                </Link>
              )
            )}
          </nav>
        )}

        <button
          className="icon-btn lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-site-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          )}
        </button>
      </div>

      {/* Mega menu (desktop) */}
      {mega && !isAdminRoute && (
        <div className="absolute left-0 right-0 top-full hidden lg:block">
          <div className="mx-auto max-w-6xl px-4 pt-2">
            <div className="mega">
              {megaItems.map((m) => (
                <Link key={m.title} href={m.href} className="item" onClick={() => setMega(false)}>
                  <span className="mega-ico">{m.icon}</span>
                  <span>
                    <b className="block text-[15px]">{m.title}</b>
                    <span className="mt-1 block text-xs" style={{ color: "rgba(255,255,255,.75)" }}>{m.body}</span>
                  </span>
                </Link>
              ))}
              <Link href="/services" className="item" style={{ gridColumn: "1 / -1" }} onClick={() => setMega(false)}>
                <b className="text-sm">View all services →</b>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {open && (
        <nav id="mobile-site-nav" className="border-t px-4 pb-5 pt-3 lg:hidden" style={{ borderColor: "var(--ln)", background: "var(--bg)", maxHeight: "calc(100vh - 70px)", overflowY: "auto" }}>
          <div className="mx-auto grid max-w-6xl gap-2">
            {!isAdminRoute && links.map((l) => <ListRow key={l.href} href={l.href}>{l.label}</ListRow>)}
            {userId && profile?.role === "user" ? (
              <>
                {!isAdminRoute && <ListRow href={accountHref}>{accountLabel}</ListRow>}
                <button className="btn mt-2" onClick={() => { setOpen(false); signOut(); }}>Log out</button>
              </>
            ) : !isAdminRoute && <Link href="/login" className="btn mt-2" onClick={() => setOpen(false)}>Internet Banking Login</Link>}
            <button className="btn outline" onClick={toggle}>{dark ? "Switch to light mode" : "Switch to dark mode"}</button>
          </div>
        </nav>
      )}
    </header>
  );
}
