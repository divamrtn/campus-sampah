import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Topbar, { type Breadcrumb, type TopbarProps } from "./Topbar";
import type { NavGroup } from "./nav";

interface AppShellProps {
  nav: NavGroup[];
  /** Teks kecil di bawah nama aplikasi, mis. "Panel admin". */
  subtitle: string;
  user: { name: string; role: string };
  onLogout: () => void;
  title: string;
  breadcrumbs: Breadcrumb[];
  badges?: Record<string, number>;
  /** Lebar maksimum isi halaman, mis. "max-w-7xl". */
  maxWidth?: string;
  /** Pengaturan topbar: pencarian, aksi utama, notifikasi, lonceng, tautan pengaturan. */
  topbar?: Pick<
    TopbarProps,
    "onSearch" | "searchPlaceholder" | "action" | "notifications" | "bell" | "settingsTo"
  >;
  children: ReactNode;
}

/**
 * Kerangka dashboard untuk semua peran: latar biru tua yang sama dengan
 * halaman masuk, menu horizontal di atas, judul halaman, lalu isi
 * (kartu putih) yang mengalir dari atas ke bawah.
 */
export default function AppShell({
  nav,
  subtitle,
  user,
  onLogout,
  title,
  breadcrumbs,
  badges,
  maxWidth = "max-w-7xl",
  topbar,
  children,
}: AppShellProps) {
  const { pathname } = useLocation();

  // Pindah halaman: kembali ke atas
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-emerald-950 text-stone-900">
      {/* Latar: kisi halus + cahaya (sama dengan halaman masuk) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="absolute -top-40 left-1/2 h-[32rem] w-[48rem] -translate-x-1/2 rounded-full bg-lime-400/20 blur-3xl" />
        <div className="absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-emerald-500/20 blur-3xl" />
      </div>

      <a
        href="#konten"
        className="sr-only rounded-lg bg-white px-4 py-2 text-sm font-medium text-emerald-900 shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
      >
        Lewati ke konten
      </a>

      <Topbar
        nav={nav}
        subtitle={subtitle}
        activePath={pathname}
        badges={badges}
        maxWidth={maxWidth}
        title={title}
        breadcrumbs={breadcrumbs}
        user={user}
        onLogout={onLogout}
        {...topbar}
      />

      {/* min-w-0 mencegah tabel lebar mendorong layout keluar layar */}
      <main
        id="konten"
        tabIndex={-1}
        className={`mx-auto w-full min-w-0 flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8 lg:py-8 ${maxWidth}`}
      >
        {children}
      </main>

      <footer className="border-t border-white/10">
        <div
          className={`mx-auto flex w-full flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-emerald-200/60 sm:px-6 lg:px-8 ${maxWidth}`}
        >
          <p>© {new Date().getFullYear()} Pendataan Sampah. Kampus bersih, lingkungan sehat.</p>
          <p>{subtitle}</p>
        </div>
      </footer>
    </div>
  );
}