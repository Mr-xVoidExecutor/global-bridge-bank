export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section style={{ background: "linear-gradient(135deg,var(--hero1),var(--hero2))", color: "#fff" }}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl" style={{ color: "#C8DCDD" }}>{subtitle}</p>}
      </div>
    </section>
  );
}
