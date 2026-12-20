import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, ClipboardCheck, Leaf, Recycle, Trash2 } from "lucide-react";
import { KategoriBadge, KATEGORI_BAR, StatusBadge } from "../../components/SampahBadge";
import {
  Card,
  CardHeader,
  DashboardSkeleton,
  EmptyState,
  ErrorState,
  StatCard,
  StackedBars,
  Toolbar,
  type Tone,
} from "../../components/Ui";
import {
  KATEGORI_LIST,
  fetchSampah,
  formatBerat,
  formatTanggal,
  type Kategori,
} from "../../lib/sampahData";
import { bucketByDay, percentChange } from "../../lib/stats";
import { useFetch } from "../../lib/useFetch";

const KATEGORI_META: Record<Kategori, { icon: typeof Leaf; tone: Tone }> = {
  Organik: { icon: Leaf, tone: "green" },
  Anorganik: { icon: Recycle, tone: "sky" },
  B3: { icon: AlertTriangle, tone: "purple" },
};

const kg = (n: number) => formatBerat(n);

const Dashboard = () => {
  const { data, loading, error, reload, updatedAt } = useFetch(fetchSampah);

  if (loading && !data) return <DashboardSkeleton />;
  if (error && !data) return <ErrorState message={error} onRetry={() => void reload()} />;

  const rows = data ?? [];
  const week = bucketByDay(rows, 7);
  const today = week[week.length - 1];
  const yesterday = week[week.length - 2];

  const menunggu = rows.filter((r) => r.status === "Menunggu").length;
  const weekTotal = week.reduce((sum, d) => sum + d.total, 0);
  const weekPerKategori = KATEGORI_LIST.map((k) => ({
    kategori: k,
    kg: week.reduce((sum, d) => sum + d.perKategori[k], 0),
  }));

  const terbaru = [...rows]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id.localeCompare(a.id))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <Toolbar
        title="Ringkasan operasional"
        updatedAt={updatedAt}
        loading={loading}
        onReload={() => void reload()}
      />

      {menunggu > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-amber-900">
            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold">{menunggu} setoran</strong> menunggu verifikasi.
            </span>
          </p>
          <Link
            to="/admin/sampah/verifikasi"
            className="inline-flex items-center gap-1 text-sm font-medium text-amber-900 hover:underline"
          >
            Tinjau sekarang
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total sampah hari ini"
          value={kg(today.total)}
          icon={Trash2}
          tone="navy"
          delta={percentChange(today.total, yesterday.total)}
          hint="Belum ada pembanding kemarin"
        />
        {KATEGORI_LIST.map((k) => {
          const { icon, tone } = KATEGORI_META[k];
          const share = today.total > 0 ? (today.perKategori[k] / today.total) * 100 : null;
          return (
            <StatCard
              key={k}
              label={k}
              value={kg(today.perKategori[k])}
              icon={icon}
              tone={tone}
              delta={percentChange(today.perKategori[k], yesterday.perKategori[k])}
              hint={
                share != null
                  ? `${share.toLocaleString("id-ID", { maximumFractionDigits: 0 })}% dari total hari ini`
                  : "Belum ada setoran hari ini"
              }
            />
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Tren 7 hari terakhir"
            description="Berat sampah per hari menurut kategori, tidak termasuk setoran yang ditolak."
          />
          <div className="p-5">
            {weekTotal === 0 ? (
              <EmptyState
                title="Belum ada data minggu ini"
                description="Grafik muncul setelah ada setoran dalam 7 hari terakhir."
              />
            ) : (
              <StackedBars data={week} />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Komposisi minggu ini" description={`Total ${kg(weekTotal)}`} />
          <ul className="space-y-5 p-5">
            {weekPerKategori.map((p) => {
              const pct = weekTotal > 0 ? (p.kg / weekTotal) * 100 : 0;
              return (
                <li key={p.kategori}>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span className="font-medium text-stone-800">{p.kategori}</span>
                    <span className="tabular-nums text-stone-600">
                      {kg(p.kg)}
                      <span className="ml-2 text-xs text-stone-400">
                        {pct.toLocaleString("id-ID", { maximumFractionDigits: 0 })}%
                      </span>
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Porsi ${p.kategori}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(pct)}
                    className="h-2 overflow-hidden rounded-full bg-stone-100"
                  >
                    <div
                      className={`h-full rounded-full ${KATEGORI_BAR[p.kategori]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Setoran terbaru"
          action={
            <Link to="/admin/sampah" className="font-medium text-emerald-700 hover:underline">
              Lihat semua
            </Link>
          }
        />
        {terbaru.length === 0 ? (
          <EmptyState
            title="Belum ada setoran"
            description="Data akan tampil di sini setelah petugas atau mahasiswa mengirim setoran."
            action={
              <Link
                to="/admin/sampah/tambah"
                className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Input data baru
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-xs uppercase tracking-wide text-stone-500">
                  <th scope="col" className="px-5 py-3 font-medium">ID</th>
                  <th scope="col" className="px-3 py-3 font-medium">Tanggal</th>
                  <th scope="col" className="px-3 py-3 font-medium">Lokasi</th>
                  <th scope="col" className="px-3 py-3 font-medium">Petugas</th>
                  <th scope="col" className="px-3 py-3 font-medium">Kategori</th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">Berat</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {terbaru.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50">
                    <td className="px-5 py-3 font-semibold text-stone-900">{r.id}</td>
                    <td className="px-3 py-3 text-stone-700">{formatTanggal(r.tanggal)}</td>
                    <td className="px-3 py-3 text-stone-700">{r.lokasi}</td>
                    <td className="px-3 py-3 text-stone-700">{r.petugas || "-"}</td>
                    <td className="px-3 py-3">
                      <KategoriBadge value={r.kategori} />
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-stone-900">
                      {formatBerat(r.beratKg)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge value={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;