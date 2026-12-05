import { KATEGORI_LIST, toISODate, type Kategori, type SampahRecord } from "./sampahData";

export interface DayBucket {
  date: string; // YYYY-MM-DD
  label: string; // "Sen", "Sel", ...
  total: number;
  perKategori: Record<Kategori, number>;
}

const emptyKategori = (): Record<Kategori, number> =>
  Object.fromEntries(KATEGORI_LIST.map((k) => [k, 0])) as Record<Kategori, number>;

/** Daftar tanggal (YYYY-MM-DD) dari yang terlama sampai hari ini. */
export function lastDays(n: number, end: Date = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(end);
    d.setDate(end.getDate() - (n - 1 - i));
    return toISODate(d);
  });
}

/** Total berat per hari untuk n hari terakhir. Setoran ditolak tidak dihitung. */
export function bucketByDay(
  rows: Pick<SampahRecord, "tanggal" | "kategori" | "beratKg" | "status">[],
  days: number,
): DayBucket[] {
  const buckets = lastDays(days).map<DayBucket>((date) => ({
    date,
    label: new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", { weekday: "short" }),
    total: 0,
    perKategori: emptyKategori(),
  }));
  const byDate = new Map(buckets.map((b) => [b.date, b]));

  for (const r of rows) {
    if (r.status === "Ditolak") continue;
    const b = byDate.get(r.tanggal);
    if (!b) continue;
    b.total += r.beratKg;
    b.perKategori[r.kategori] += r.beratKg;
  }
  return buckets;
}

/** Perubahan dalam persen. Null kalau pembanding 0. */
export function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}