import Link from "next/link";
import { Logo } from "@/components/logo";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  const socials = [
    { label: "Facebook", href: SITE.facebook },
    { label: "LinkedIn", href: SITE.linkedin },
    { label: "X", href: SITE.x },
    { label: "YouTube", href: SITE.youtube },
  ].filter((s) => s.href);

  return (
    <footer className="mt-10 text-sm" style={{ background: "var(--hero1)", color: "#C8DCDD" }}>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo size={42} light />
            <p className="mt-3 max-w-sm">{SITE.legalName}</p>
            <p className="mt-1 max-w-sm">{SITE.tagline}</p>
            {socials.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="rounded-full px-3 py-1.5 text-xs font-bold text-white" style={{ background: "rgba(255,255,255,.14)" }}>
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <div>
            <p className="font-bold text-white">Explore</p>
            <div className="mt-3 grid gap-2">
              <Link href="/services" className="hover:underline">Services</Link>
              <Link href="/rates" className="hover:underline">Exchange rates</Link>
              <Link href="/branches" className="hover:underline">Branches</Link>
              <Link href="/news" className="hover:underline">News</Link>
            </div>
          </div>
          <div>
            <p className="font-bold text-white">Support</p>
            <div className="mt-3 grid gap-2">
              <Link href="/faq" className="hover:underline">Help &amp; FAQ</Link>
              <Link href="/contact" className="hover:underline">Contact us</Link>
              <Link href="/login" className="hover:underline">Internet Banking login</Link>
            </div>
          </div>
          <div>
            <p className="font-bold text-white">Contact</p>
            <div className="mt-3 grid gap-2">
              {SITE.address && <span>{SITE.address}</span>}
              {SITE.phone && <span>Helpline: {SITE.phone}</span>}
              {SITE.email && <a href={`mailto:${SITE.email}`} className="hover:underline">{SITE.email}</a>}
              {SITE.hours && <span>{SITE.hours}</span>}
            </div>
          </div>
        </div>
        <div className="mt-10 border-t pt-5 text-xs" style={{ borderColor: "rgba(255,255,255,.15)" }}>
          <p>&copy; {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</p>
          {(SITE.registrationNo || SITE.licenseNo) && (
            <p className="mt-1">
              {SITE.registrationNo && <>Reg. No: {SITE.registrationNo}</>}
              {SITE.registrationNo && SITE.licenseNo && " · "}
              {SITE.licenseNo && <>License No: {SITE.licenseNo}</>}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
