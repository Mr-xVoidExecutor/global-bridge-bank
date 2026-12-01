export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Global Bridge Bank logo" style={{ flexShrink: 0 }}>
      <rect width="48" height="48" rx="12" style={{ fill: "var(--pr)" }} />
      <path d="M9 34C14 18 34 18 39 34" fill="none" stroke="#E8C46A" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M15.1 25.8V34M24 22V34M32.9 25.8V34" stroke="#E8C46A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6 34H42" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 39.5H36" stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = 36, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <LogoMark size={size} />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate font-bold tracking-tight" style={{ color: light ? "#ffffff" : "var(--pr)" }}>Global Bridge Bank</span>
        <span className="truncate text-[10px] uppercase tracking-[.18em]" style={{ color: light ? "#C8DCDD" : "var(--mu)" }}>International Trust</span>
      </span>
    </span>
  );
}
