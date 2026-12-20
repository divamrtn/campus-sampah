import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Plus, Settings, User } from "lucide-react";
import PageHeading, { type Breadcrumb } from "../components/PageHeading";
import TopNav, { type NotificationItem } from "../components/TopNav";
import { ADMIN_NAV } from "../lib/navigation";
import { useSessionUser } from "../lib/profile";
import { fetchSampah } from "../lib/sampahData";
import {
  ROLE_LABELS,
  clearAuth,
  homePathForRole,
  isAuthenticated,
  onAuthChange,
} from "../lib/session";

/** Judul dan breadcrumb per route. Tambahkan sesuai route project kamu. */
const PAGES: Record<string, { title: string; breadcrumbs: Breadcrumb[] }> = {
  "/admin/dashboard": {
    title: "Dashboard",
    breadcrumbs: [{ label: "Admin" }, { label: "Dashboard" }],
  },
  "/admin/sampah": {
    title: "Data sampah",
    breadcrumbs: [{ label: "Admin" }, { label: "Pendataan" }, { label: "Data sampah" }],
  },
  "/admin/sampah/tambah": {
    title: "Input data baru",
    breadcrumbs: [
      { label: "Admin" },
      { label: "Pendataan" },
      { label: "Data sampah", href: "/admin/sampah" },
      { label: "Input data baru" },
    ],
  },
  "/admin/sampah/verifikasi": {
    title: "Menunggu verifikasi",
    breadcrumbs: [
      { label: "Admin" },
      { label: "Pendataan" },
      { label: "Data sampah", href: "/admin/sampah" },
      { label: "Menunggu verifikasi" },
    ],
  },
  "/admin/kategori/organik": {
    title: "Kategori Organik",
    breadcrumbs: [{ label: "Admin" }, { label: "Kategori sampah" }, { label: "Organik" }],
  },
  "/admin/kategori/anorganik": {
    title: "Kategori Anorganik",
    breadcrumbs: [{ label: "Admin" }, { label: "Kategori sampah" }, { label: "Anorganik" }],
  },
  "/admin/kategori/b3": {
    title: "Kategori B3",
    breadcrumbs: [{ label: "Admin" }, { label: "Kategori sampah" }, { label: "B3" }],
  },
  "/admin/bank-sampah": {
    title: "Bank sampah",
    breadcrumbs: [{ label: "Admin" }, { label: "Pendataan" }, { label: "Bank sampah" }],
  },
  "/admin/tps": {
    title: "Lokasi TPS",
    breadcrumbs: [{ label: "Admin" }, { label: "Pendataan" }, { label: "Lokasi TPS" }],
  },
  "/admin/pengangkutan": {
    title: "Pengangkutan",
    breadcrumbs: [{ label: "Admin" }, { label: "Operasional" }, { label: "Pengangkutan" }],
  },
  "/admin/jadwal": {
    title: "Jadwal",
    breadcrumbs: [{ label: "Admin" }, { label: "Operasional" }, { label: "Jadwal" }],
  },
  "/admin/daur-ulang": {
    title: "Daur ulang",
    breadcrumbs: [{ label: "Admin" }, { label: "Operasional" }, { label: "Daur ulang" }],
  },
  "/admin/petugas": {
    title: "Petugas",
    breadcrumbs: [{ label: "Admin" }, { label: "Operasional" }, { label: "Petugas" }],
  },
  "/admin/laporan": {
    title: "Laporan",
    breadcrumbs: [{ label: "Admin" }, { label: "Sistem" }, { label: "Laporan" }],
  },
  "/admin/pengaturan": {
    title: "Pengaturan",
    breadcrumbs: [{ label: "Admin" }, { label: "Sistem" }, { label: "Pengaturan" }],
  },
  "/admin/profil": {
    title: "Profil saya",
    breadcrumbs: [{ label: "Admin" }, { label: "Akun" }, { label: "Profil saya" }],
  },
};

const AdminLayout = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menunggu, setMenunggu] = useState(0);

  const stored = useSessionUser();
  const isAdmin = isAuthenticated() && stored?.role === "admin";

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  // Kalau logout di tab lain, tab ini ikut keluar.
  // Hook harus dipanggil sebelum return bersyarat di bawah.
  useEffect(() => {
    return onAuthChange(() => {
      if (!isAuthenticated()) navigate("/login", { replace: true });
    });
  }, [navigate]);

  // Jumlah data menunggu verifikasi untuk lencana menu dan lonceng.
  // Dimuat ulang setiap pindah halaman. Hanya untuk admin, supaya tidak memicu 403.
  useEffect(() => {
    if (!isAdmin) return;
    let batal = false;
    fetchSampah()
      .then((rows) => {
        if (!batal) setMenunggu(rows.filter((r) => r.status === "Menunggu").length);
      })
      .catch(() => {
        /* lencana tidak kritis, abaikan kalau gagal */
      });
    return () => {
      batal = true;
    };
  }, [isAdmin, pathname]);

  // Penjaga akses: harus login, dan hanya admin yang boleh di sini.
  // Petugas dan mahasiswa dialihkan ke area miliknya.
  if (!isAuthenticated() || !stored) {
    return <Navigate to="/login" replace />;
  }
  if (stored.role !== "admin") {
    return <Navigate to={homePathForRole(stored.role)} replace />;
  }

  const user = { name: stored.name, role: ROLE_LABELS[stored.role] };

  const page = PAGES[pathname] ?? {
    title: "Admin",
    breadcrumbs: [{ label: "Admin" }],
  };

  const notifications: NotificationItem[] =
    menunggu > 0
      ? [
          {
            id: 1,
            title: `${menunggu} data menunggu verifikasi`,
            description: "Periksa dan setujui data yang baru masuk.",
            unread: true,
            to: "/admin/sampah/verifikasi",
          },
        ]
      : [];

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <TopNav
        entries={ADMIN_NAV}
        subtitle="Panel admin"
        homeHref="/admin/dashboard"
        pathname={pathname}
        user={user}
        badges={{ menunggu }}
        maxWidth="7xl"
        action={{ label: "Input data", href: "/admin/sampah/tambah", icon: Plus }}
        onSearch={(q) => navigate(`/admin/sampah?q=${encodeURIComponent(q)}`)}
        notifications={notifications}
        profileLinks={[
          { label: "Profil saya", href: "/admin/profil", icon: User },
          { label: "Pengaturan", href: "/admin/pengaturan", icon: Settings },
        ]}
        onLogout={handleLogout}
      />

      {/* min-w-0 mencegah tabel lebar mendorong layout keluar layar */}
      <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 lg:px-6">
        <PageHeading title={page.title} breadcrumbs={page.breadcrumbs} />
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;