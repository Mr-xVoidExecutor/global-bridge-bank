import Link from "next/link";
import type { ReactNode } from "react";

export function ArrowBtn() {
  return (
    <span className="arrow-btn" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  );
}

export function LearnMore({ href, white = false, label = "LEARN MORE" }: { href: string; white?: boolean; label?: string }) {
  return (
    <Link href={href} className={white ? "learn white" : "learn"}>
      <span className="learn-pill">{label}</span>
      <ArrowBtn />
    </Link>
  );
}

export function ListRow({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="list-row">
      <span>{children}</span>
      <ArrowBtn />
    </Link>
  );
}
