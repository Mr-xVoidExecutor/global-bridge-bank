import Link from "next/link";
import { SITE } from "@/lib/site";
import { Icon } from "@/components/icons";

export default function SupportPage() {
  const rows = [
    { icon: "phone", title: SITE.phone, body: "Contact centre" },
    { icon: "send", title: SITE.email, body: "We reply within one business day" },
    { icon: "clock", title: SITE.hours, body: "Opening hours" },
    { icon: "home", title: SITE.address, body: "Head office" },
  ].filter((r) => r.title);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card p-4">
        <h2 className="flex items-center gap-2 font-semibold"><Icon name="help" size={18} />Contact us</h2>
        {rows.map((r) => (
          <div key={r.icon} className="row">
            <span className="ini"><Icon name={r.icon} size={18} /></span>
            <div className="m"><b>{r.title}</b><span>{r.body}</span></div>
          </div>
        ))}
      </div>
      <div className="card p-4">
        <h2 className="flex items-center gap-2 font-semibold"><Icon name="file" size={18} />More help</h2>
        <p className="mt-1 text-sm" style={{ color: "var(--mu)" }}>Find quick answers or send us a message.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/faq" className="btn sm outline">Read the FAQ</Link>
          <Link href="/contact" className="btn sm">Send a message</Link>
        </div>
      </div>
    </div>
  );
}
