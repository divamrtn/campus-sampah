import { useEffect } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { PackagePlus, User } from "lucide-react";
import PageHeading, { type Breadcrumb } from "../../components/PageHeading";
import TopNav, { type NotificationItem } from "../../components/TopNav";
import { MAHASISWA_NAV } from "../../lib/navigation";
import { useSessionUser } from "../../lib/profile";
import {
  ROLE_LABELS,
  clearAuth,
  homePathForRole,
  isAuthenticated,
  onAuthChange,
} from "../../lib/session";
import { clearSetoran } from "../../lib/setoranData";

/** Judul dan breadcrumb per route. Tambahkan saat membuat halaman baru. */
const PAGES: Record<string, { title: string; breadcrumbs: Breadcrumb[] }> = {
  "/mahasiswa/dashboard": {
    title: "Dashboard",
    breadcrumbs: [{ label: "Mahasiswa" }, { label: "Dashboard" }],
  },
  "/mahasiswa/setor": {
    title: "Setor sampah",
    breadcrumbs: [{ label: "Mahasiswa" }, { label: "Setoran" }, { label: "Setor sampah" }],
  },
  "/mahasiswa/riwayat": {
    title: "Riwayat setoran",
    breadcrumbs: [{ label: "Mahasiswa" }, { label: "Setoran" }, { label: "Riwayat setoran" }],
  },
  "/mahasiswa/profil": {
    title: "Profil saya",
    breadcrumbs: [{ label: "Mahasiswa" }, { label: "Akun" }, { label: "Profil saya" }],
  },
};

const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    title: "Poin masuk setelah verifikasi",
    description: "Setoran yang disetujui petugas akan menambah poin kamu.",
    unread: true,
  },
  {
    id: 2,
    title: "Pilah sampah sebelum disetor",
    description: "Pisahkan organik, anorganik, dan B3 agar setoran cepat diverifikasi.",
    unread: false,
  },
];

const MahasiswaLayout = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const stored = useSessionUser();

  const handleLogout = () => {
    clearSetoran();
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

  // Penjaga akses: harus login dan berperan mahasiswa
  if (!isAuthenticated() || !stored) {
    return <Navigate to="/login" replace />;
  }
  if (stored.role !== "mahasiswa") {
    return <Navigate to={homePathForRole(stored.role)} replace />;
  }

  const user = { name: stored.name, role: ROLE_LABELS[stored.role] };

  const page = PAGES[pathname] ?? {
    title: "Mahasiswa",
    breadcrumbs: [{ label: "Mahasiswa" }],
  };

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <TopNav
        entries={MAHASISWA_NAV}
        subtitle="Portal mahasiswa"
        homeHref="/mahasiswa/dashboard"
        pathname={pathname}
        user={user}
        maxWidth="6xl"
        action={{ label: "Setor sampah", href: "/mahasiswa/setor", icon: PackagePlus }}
        notifications={NOTIFICATIONS}
        profileLinks={[{ label: "Profil saya", href: "/mahasiswa/profil", icon: User }]}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 lg:px-6">
        <PageHeading title={page.title} breadcrumbs={page.breadcrumbs} />
        <Outlet />
      </main>
    </div>
  );
};

export default MahasiswaLayout;