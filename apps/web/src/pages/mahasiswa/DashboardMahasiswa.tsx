import { Link } from "react-router-dom";
import { Award, Clock, Package, PackagePlus, Scale } from "lucide-react";
import { KategoriBadge, KATEGORI_BAR, StatusBadge } from "../../components/SampahBadge";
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
import { KATEGORI_LIST, formatBerat, formatTanggal } from "../../lib/sampahData";
import { getSetoran, totalPoin } from "../../lib/setoranData";
import { getUser } from "../../lib/session";
import { useFetch } from "../../lib/useFetch";

export default function DashboardMahasiswa() {
  const { data, loading, error, reload, updatedAt } = useFetch(getSetoran);
  const nama = getUser()?.name ?? "Mahasiswa";

  if (loading && !data) return <DashboardSkeleton />;
  if (error && !data) return <ErrorState message={error} onRetry={() => void reload()} />;

  const list = data ?? [];
  const verified = list.filter((s) => s.status === "Terverifikasi");
  const totalBerat = verified.reduce((sum, s) => sum + s.beratKg, 0);
  const menunggu = list.filter((s) => s.status === "Menunggu").length;

  const perKategori = KATEGORI_LIST.map((k) => ({
    kategori: k,
    kg: verified.filter((s) => s.kategori === k).reduce((sum, s) => sum + s.beratKg, 0),
  }));
  const maxKg = Math.max(1, ...perKategori.map((p) => p.kg));

  return (
    <div className="space-y-6">
      <Toolbar
        title="Ringkasan akun"
        updatedAt={updatedAt}
        loading={loading}
        onReload={() => void reload()}
      />

      <Hero
        eyebrow="Selamat datang kembali"
        title={nama}
        description={
          menunggu > 0
            ? `${menunggu} setoran kamu sedang menunggu verifikasi petugas. Poin masuk setelah disetujui.`
            : "Setiap setoran yang diverifikasi petugas menambah poin kamu."
        }
        action={
          <Link to="/mahasiswa/setor" className={heroButton}>
            <PackagePlus className="h-4 w-4" aria-hidden="true" />
            Setor sampah
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total poin"
          value={totalPoin(list).toLocaleString("id-ID")}
          icon={Award}
          tone="amber"
          hint="Dari setoran terverifikasi"
        />
        <StatCard
          label="Total setoran"
          value={list.length.toLocaleString("id-ID")}
          icon={Package}
          tone="navy"
          hint="Semua status"
        />
        <StatCard
          label="Berat terverifikasi"
          value={formatBerat(totalBerat)}
          icon={Scale}
          tone="sky"
          hint="Sudah dihitung petugas"
        />
        <StatCard
          label="Menunggu verifikasi"
          value={menunggu.toString()}
          icon={Clock}
          tone="stone"
          hint={menunggu > 0 ? "Sedang diperiksa" : "Tidak ada antrean"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Sampah per kategori" description="Hanya setoran terverifikasi" />
          <ul className="space-y-5 p-5">
            {perKategori.map((p) => (
              <li key={p.kategori}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium text-stone-800">{p.kategori}</span>
                  <span className="tabular-nums text-stone-600">{formatBerat(p.kg)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-stone-100" aria-hidden="true">
                  <div
                    className={`h-full rounded-full ${KATEGORI_BAR[p.kategori]}`}
                    style={{ width: `${(p.kg / maxKg) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Setoran terakhir"
            action={
              <Link to="/mahasiswa/riwayat" className="font-medium text-emerald-700 hover:underline">
                Lihat semua
              </Link>
            }
          />
          {list.length === 0 ? (
            <EmptyState
              title="Belum ada setoran"
              description="Mulai dengan menyetor sampah pertamamu, poin akan tercatat setelah diverifikasi."
              action={
                <Link
                  to="/mahasiswa/setor"
                  className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  Setor sampah
                </Link>
              }
            />
          ) : (
            <>
              {/* HP: kartu ringkas */}
              <ul className="divide-y divide-stone-100 md:hidden">
                {list.slice(0, 5).map((s) => (
                  <li key={s.id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900">{s.id}</p>
                        <p className="text-xs text-stone-500">{formatTanggal(s.tanggal)}</p>
                      </div>
                      <StatusBadge value={s.status} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <KategoriBadge value={s.kategori} />
                        <span className="tabular-nums text-stone-700">{formatBerat(s.beratKg)}</span>
                      </span>
                      <span className="font-medium tabular-nums text-emerald-800">+{s.poin} poin</span>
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
                      <th scope="col" className="px-3 py-3 font-medium">Kategori</th>
                      <th scope="col" className="px-3 py-3 text-right font-medium">Berat</th>
                      <th scope="col" className="px-3 py-3 font-medium">Status</th>
                      <th scope="col" className="px-5 py-3 text-right font-medium">Poin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {list.slice(0, 5).map((s) => (
                      <tr key={s.id} className="hover:bg-stone-50">
                        <td className="px-5 py-3 font-semibold text-stone-900">{s.id}</td>
                        <td className="px-3 py-3 text-stone-700">{formatTanggal(s.tanggal)}</td>
                        <td className="px-3 py-3">
                          <KategoriBadge value={s.kategori} />
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-stone-900">
                          {formatBerat(s.beratKg)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge value={s.status} />
                        </td>
                        <td className="px-5 py-3 text-right font-medium tabular-nums text-emerald-800">
                          +{s.poin}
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