import { useEffect } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { User } from "lucide-react";
import PageHeading, { type Breadcrumb } from "../../components/PageHeading";
import TopNav, { type NotificationItem } from "../../components/TopNav";
import { PETUGAS_NAV } from "../../lib/navigation";
import { useSessionUser } from "../../lib/profile";
import {
  ROLE_LABELS,
  clearAuth,
  homePathForRole,
  isAuthenticated,
  onAuthChange,
} from "../../lib/session";
import { getDataSampah } from "../../lib/dataSampahStore";
import { useFetch } from "../../lib/useFetch";

/** Judul dan breadcrumb per route. Tambahkan saat membuat halaman baru. */
const PAGES: Record<string, { title: string; breadcrumbs: Breadcrumb[] }> = {
  "/petugas/dashboard": {
    title: "Dashboard",
    breadcrumbs: [{ label: "Petugas" }, { label: "Dashboard" }],
  },
  "/petugas/verifikasi": {
    title: "Verifikasi setoran",
    breadcrumbs: [{ label: "Petugas" }, { label: "Tugas" }, { label: "Verifikasi setoran" }],
  },
  "/petugas/data": {
    title: "Data sampah",
    breadcrumbs: [{ label: "Petugas" }, { label: "Tugas" }, { label: "Data sampah" }],
  },
  "/petugas/profil": {
    title: "Profil saya",
    breadcrumbs: [{ label: "Petugas" }, { label: "Akun" }, { label: "Profil saya" }],
  },
};

const PetugasLayout = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const stored = useSessionUser();
  const isPetugas = isAuthenticated() && stored?.role === "petugas";

  // Data untuk lencana "Menunggu". Hook harus dipanggil sebelum return bersyarat.
  // Hanya dimuat kalau yang login memang petugas, supaya tidak memicu 403.
  const { data, reload } = useFetch(async () => (isPetugas ? await getDataSampah() : []));
  const menunggu = (data ?? []).filter((d) => d.status === "Menunggu").length;

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  // Kalau logout di tab lain, tab ini ikut keluar.
  useEffect(() => {
    return onAuthChange(() => {
      if (!isAuthenticated()) navigate("/login", { replace: true });
    });
  }, [navigate]);

  // Penjaga akses: harus login dan berperan petugas
  if (!isAuthenticated() || !stored) {
    return <Navigate to="/login" replace />;
  }
  if (stored.role !== "petugas") {
    return <Navigate to={homePathForRole(stored.role)} replace />;
  }

  const user = { name: stored.name, role: ROLE_LABELS[stored.role] };

  const page = PAGES[pathname] ?? {
    title: "Petugas",
    breadcrumbs: [{ label: "Petugas" }],
  };

  const notifications: NotificationItem[] =
    menunggu > 0
      ? [
          {
            id: 1,
            title: `${menunggu} setoran menunggu verifikasi`,
            description: "Buka antrean untuk menyetujui atau menolak.",
            unread: true,
            to: "/petugas/verifikasi",
          },
        ]
      : [];

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <TopNav
        entries={PETUGAS_NAV}
        subtitle="Portal petugas"
        homeHref="/petugas/dashboard"
        pathname={pathname}
        user={user}
        badges={{ menunggu }}
        maxWidth="6xl"
        notifications={notifications}
        profileLinks={[{ label: "Profil saya", href: "/petugas/profil", icon: User }]}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 lg:px-6">
        <PageHeading title={page.title} breadcrumbs={page.breadcrumbs} />
        <Outlet context={{ refresh: () => void reload() }} />
      </main>
    </div>
  );
};

export default PetugasLayout;