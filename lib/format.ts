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

// 13-digit official numbers display as BBB-TT-SSSSSSS-C (e.g. 101-10-1000001-8). Other lengths stay as they are.
export function fmtAcc(no: string | null | undefined) {
  const d = String(no || "").replace(/\D/g, "");
  return d.length === 13 ? `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5, 12)}-${d.slice(12)}` : String(no || "");
}
