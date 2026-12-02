"use client";
import { useState } from "react";

export function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function textColor(hex?: string) {
  if (!hex) return "#fff";
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#1a1200" : "#fff";
}
function hue(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
function initials(s: string) {
  return s.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

/** Shows /logos/<slug>.svg (then .png) when you add the official file, otherwise a brand-coloured badge. */
export function ProviderLogo({ name, color, code, size = 34, noImg = false }: { name: string; color?: string; code?: string; size?: number; noImg?: boolean }) {
  const [step, setStep] = useState(noImg ? 2 : 0);
  const exts = ["svg", "png"];
  if (step < exts.length) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/logos/${slugify(name)}.${exts[step]}`} alt="" width={size} height={size}
           onError={() => setStep(step + 1)} className="bd-img" style={{ width: size, height: size }} />
    );
  }
  const bg = color || `hsl(${hue(name)} 55% 38%)`;
  const text = code || (name.length <= 6 ? name : initials(name));
  return (
    <span className="bd" style={{ background: bg, color: textColor(color), height: size, minWidth: size }} aria-hidden="true">{text}</span>
  );
}
