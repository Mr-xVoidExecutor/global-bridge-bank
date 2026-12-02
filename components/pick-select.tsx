"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { ProviderLogo } from "@/components/provider-logo";

export type Opt = { key: string; label: string; color?: string; code?: string; noImg?: boolean };

export function PickSelect({ label, value, options, onChange, placeholder = "Select" }: {
  label: string; value: string; options: Opt[]; onChange: (key: string) => void; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  const cur = options.find((o) => o.key === value);
  const list = options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));
  const pick = (k: string) => { onChange(k); setOpen(false); };

  return (
    <div ref={ref}>
      <label className="label">{label}</label>
      <div className="dd">
        <button type="button" className="input dbtn" aria-haspopup="listbox" aria-expanded={open} onClick={() => { setOpen(!open); setQ(""); }}>
          {cur ? (<><ProviderLogo key={cur.key} name={cur.label} color={cur.color} code={cur.code} noImg={cur.noImg} size={30} /><b>{cur.label}</b></>) : <span className="ph">{placeholder}</span>}
          <Icon name="chev" size={16} />
        </button>
        {open && (
          <div className="dl">
            <input className="input" autoFocus placeholder="Search" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
            <ul role="listbox">
              {list.map((o) => (
                <li key={o.key} role="option" aria-selected={o.key === value} tabIndex={0}
                    onClick={() => pick(o.key)} onKeyDown={(e) => { if (e.key === "Enter") pick(o.key); }}>
                  <ProviderLogo key={o.key} name={o.label} color={o.color} code={o.code} noImg={o.noImg} size={30} />
                  <span>{o.label}</span>
                </li>
              ))}
              {!list.length && <li className="none">No match</li>}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
