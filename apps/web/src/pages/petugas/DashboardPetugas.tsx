import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { CheckCircle2, Clock, Scale, ShieldCheck, XCircle } from "lucide-react";
import { KategoriBadge, KATEGORI_BAR } from "../../components/SampahBadge";
import {
  Card,
  CardHeader,
  DashboardSkeleton,
  EmptyState,
  ErrorState,
  Hero,
  StatCard,
  Toolbar,
  heroButton,
} from "../../components/Ui";
import { getDataSampah, updateStatusSampah } from "../../lib/dataSampahStore";
import {
  KATEGORI_LIST,
  formatBerat,
  formatTanggal,
  type StatusData,
} from "../../lib/sampahData";
import { getUser } from "../../lib/session";
import { useFetch } from "../../lib/useFetch";

const btnApprove =
  "rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60";
const btnReject =
  "rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60";

export default function DashboardPetugas() {
  const { refresh } = useOutletContext<{ refresh: () => void }>();
  const { data: rows, loading, error, reload, updatedAt } = useFetch(getDataSampah);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const nama = getUser()?.name ?? "Petugas";

  if (loading && !rows) return <DashboardSkeleton />;
  if (error && !rows) return <ErrorState message={error} onRetry={() => void reload()} />;

  const data = rows ?? [];
  const menunggu = data.filter((d) => d.status === "Menunggu");
  const hitung = (s: StatusData) => data.filter((d) => d.status === s).length;
  const beratVerified = data
    .filter((d) => d.status === "Terverifikasi")
    .reduce((sum, d) => sum + d.beratKg, 0);
  const antrean = menunggu.slice(0, 5);

  const ubahStatus = async (id: string, baru: "Terverifikasi" | "Ditolak") => {
    setActionError("");
    setBusyId(id);
    try {
      await updateStatusSampah(id, baru);
      await reload();
      refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Gagal memproses data.");
    } finally {
      setBusyId(null);
    }
  };

  const actions = (id: string) => (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={busyId === id}
        onClick={() => void ubahStatus(id, "Terverifikasi")}
        className={btnApprove}
      >
        Setujui
      </button>
      <button
        type="button"
        disabled={busyId === id}
        onClick={() => void ubahStatus(id, "Ditolak")}
        className={btnReject}
      >
        Tolak
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <Toolbar
        title="Ringkasan tugas"
        updatedAt={updatedAt}
        loading={loading}
        onReload={() => void reload()}
      />

      <Hero
        eyebrow="Selamat bertugas"
        title={nama}
        description={
          menunggu.length > 0
            ? `Ada ${menunggu.length} setoran yang menunggu verifikasi kamu.`
            : "Semua setoran sudah diverifikasi. Kerja bagus."
        }
        action={
          <Link to="/petugas/verifikasi" className={heroButton}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Mulai verifikasi
          </Link>
        }
      />

      {actionError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Menunggu verifikasi"
          value={menunggu.length.toString()}
          icon={Clock}
          tone="amber"
          hint={menunggu.length > 0 ? "Perlu tindakan" : "Tidak ada antrean"}
        />
        <StatCard
          label="Terverifikasi"
          value={hitung("Terverifikasi").toString()}
          icon={CheckCircle2}
          tone="green"
          hint="Setoran disetujui"
        />
        <StatCard
          label="Ditolak"
          value={hitung("Ditolak").toString()}
          icon={XCircle}
          tone="stone"
          hint="Setoran tidak disetujui"
        />
        <StatCard
          label="Berat terverifikasi"
          value={formatBerat(beratVerified)}
          icon={Scale}
          tone="sky"
          hint="Total semua waktu"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Antrean per kategori" description="Setoran yang menunggu" />
          <ul className="space-y-4 p-5">
            {KATEGORI_LIST.map((k) => {
              const jumlah = menunggu.filter((d) => d.kategori === k).length;
              const pct = menunggu.length > 0 ? (jumlah / menunggu.length) * 100 : 0;
              return (
                <li key={k}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <KategoriBadge value={k} />
                    <span className="font-medium tabular-nums text-stone-800">{jumlah} setoran</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-stone-100" aria-hidden="true">
                    <div className={`h-full rounded-full ${KATEGORI_BAR[k]}`} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Antrean verifikasi"
            description={menunggu.length > 5 ? `Menampilkan 5 dari ${menunggu.length}` : undefined}
            action={
              <Link to="/petugas/verifikasi" className="font-medium text-emerald-700 hover:underline">
                Lihat semua
              </Link>
            }
          />
          {antrean.length === 0 ? (
            <EmptyState
              title="Antrean kosong"
              description="Setoran baru dari mahasiswa akan muncul di sini."
            />
          ) : (
            <>
              {/* HP: kartu */}
              <ul className="divide-y divide-stone-100 md:hidden">
                {antrean.map((d) => (
                  <li key={d.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900">{d.id}</p>
                        <p className="text-xs text-stone-500">
                          {formatTanggal(d.tanggal)} · {d.lokasi}
                        </p>
                      </div>
                      <KategoriBadge value={d.kategori} />
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium tabular-nums text-stone-800">
                        {formatBerat(d.beratKg)}
                      </p>
                      {actions(d.id)}
                    </div>
                  </li>
                ))}
              </ul>

              {/* Layar lebar: tabel */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-100 text-xs uppercase tracking-wide text-stone-500">
                      <th scope="col" className="px-5 py-3 font-medium">ID</th>
                      <th scope="col" className="px-3 py-3 font-medium">Tanggal</th>
                      <th scope="col" className="px-3 py-3 font-medium">Lokasi</th>
                      <th scope="col" className="px-3 py-3 font-medium">Kategori</th>
                      <th scope="col" className="px-3 py-3 text-right font-medium">Berat</th>
                      <th scope="col" className="px-5 py-3">
                        <span className="sr-only">Aksi</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {antrean.map((d) => (
                      <tr key={d.id} className="hover:bg-stone-50">
                        <td className="px-5 py-3 font-semibold text-stone-900">{d.id}</td>
                        <td className="px-3 py-3 text-stone-700">{formatTanggal(d.tanggal)}</td>
                        <td className="px-3 py-3 text-stone-700">{d.lokasi}</td>
                        <td className="px-3 py-3">
                          <KategoriBadge value={d.kategori} />
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-stone-900">
                          {formatBerat(d.beratKg)}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end">{actions(d.id)}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}