"use client";
import Link from "next/link";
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
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b" style={{ background: "var(--sf)", borderColor: "var(--ln)" }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold" style={{ color: "var(--pr)" }}>
          <span className="inline-block h-6 w-6 rounded" style={{ background: "var(--pr)" }} />
          Global Bridge Bank
        </Link>
        <nav className="hidden items-center gap-4 text-sm md:flex" style={{ color: "var(--mu)" }}>
          {links.map((l) => (<Link key={l.href} href={l.href} className="hover:underline">{l.label}</Link>))}
        </nav>
        <div className="flex items-center gap-2">
          <button className="btn outline sm" onClick={toggle} aria-label="Toggle theme">{dark ? "Light" : "Dark"}</button>
          {userId ? (
            <>
              <Link href={profile?.role === "user" ? "/dashboard" : "/admin"} className="btn sm">
                {profile?.role === "user" ? "My Account" : "Admin Panel"}
              </Link>
              <button className="btn outline sm" onClick={() => signOut()}>Log out</button>
            </>
          ) : (<Link href="/login" className="btn sm">Log in</Link>)}
          <button className="md:hidden btn outline sm" onClick={() => setOpen((o) => !o)}>Menu</button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t px-4 py-2 md:hidden" style={{ borderColor: "var(--ln)" }}>
          {links.map((l) => (<Link key={l.href} href={l.href} className="py-2 text-sm" onClick={() => setOpen(false)}>{l.label}</Link>))}
        </nav>
      )}
    </header>
  );
}
