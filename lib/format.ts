export function nf(n: number | string) {
  const v = Number(n || 0);
  return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
export function tk(n: number | string) {
  return "BDT " + nf(n);
}
export function dt(iso: string) {
  return new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}
export function dateOnly(iso: string) {
  return new Date(iso).toLocaleDateString("en-US");
}
