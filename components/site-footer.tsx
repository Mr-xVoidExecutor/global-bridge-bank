import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="mt-10 py-10 text-sm" style={{ background: "var(--hero1)", color: "#C8DCDD" }}>
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo size={40} light />
            <p className="mt-3 max-w-sm">
              Global Bridge International Trust Bank Limited — Delivering secure cross-border banking, corporate treasury, and global wealth management solutions.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Explore</p>
            <div className="mt-2 grid gap-1.5">
              <Link href="/services" className="hover:underline">Services</Link>
              <Link href="/rates" className="hover:underline">Exchange rates</Link>
              <Link href="/branches" className="hover:underline">Branches</Link>
              <Link href="/news" className="hover:underline">News</Link>
            </div>
          </div>
          <div>
            <p className="font-semibold text-white">Support</p>
            <div className="mt-2 grid gap-1.5">
              <Link href="/faq" className="hover:underline">Help &amp; FAQ</Link>
              <Link href="/contact" className="hover:underline">Contact us</Link>
              <Link href="/login" className="hover:underline">Customer login</Link>
              <span>24/7 Helpline: 16000</span>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-4 text-xs" style={{ borderColor: "rgba(255,255,255,.15)" }}>
          <p>
            Global Bridge International Trust Bank Limited is committed to strict international compliance, data security, and regulatory excellence across all global operations.
          </p>
          <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p>&copy; {new Date().getFullYear()} Global Bridge International Trust Bank Limited. All rights reserved.</p>
            <p>support@globalbridgebank.com</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
