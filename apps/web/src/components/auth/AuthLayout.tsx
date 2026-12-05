import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Recycle, ShieldCheck, type LucideIcon } from "lucide-react";

export interface AuthPoint {
  icon: LucideIcon;
  title: string;
  text: string;
}

interface AuthLayoutProps {
  heading: string;
  description: string;
  points: AuthPoint[];
  children: ReactNode;
}

const TABS = [
  { to: "/login", label: "Masuk" },
  { to: "/register", label: "Daftar" },
];

/**
 * Kerangka halaman masuk dan daftar: latar biru tua penuh, kartu putih
 * di tengah dengan tab Masuk/Daftar. Dibuat ringkas agar muat satu layar;
 * poin 3R hanya tampil kalau layar cukup tinggi.
 */
export default function AuthLayout({ points, children }: AuthLayoutProps) {
  const { pathname } = useLocation();
  const wide = pathname === "/register";

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-emerald-950 text-emerald-100">
      {/* Latar: kisi halus + cahaya */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[32rem] w-[48rem] -translate-x-1/2 rounded-full bg-lime-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-emerald-500/20 blur-3xl"
      />

      {/* Merek */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-300 text-emerald-950 shadow-lg shadow-lime-300/20">
            <Recycle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="font-semibold text-white">Pendataan Sampah</p>
            <p className="hidden text-xs text-emerald-200/60 sm:block">
              Sistem pengelolaan sampah kampus
            </p>
          </div>
        </div>
        <p className="hidden items-center gap-1.5 text-xs text-emerald-200/70 sm:flex">
          <ShieldCheck className="h-4 w-4 text-lime-300" aria-hidden="true" />
          Koneksi aman
        </p>
      </header>

      {/* Kartu */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-2 sm:px-6">
        <div
          className={`w-full rounded-3xl bg-white p-6 text-stone-900 shadow-2xl shadow-black/30 ring-1 ring-white/10 sm:p-8 ${
            wide ? "max-w-2xl" : "max-w-md"
          }`}
        >
          {/* Tab Masuk / Daftar */}
          <nav
            aria-label="Pilih halaman"
            className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1"
          >
            {TABS.map((t) => {
              const active = pathname === t.to;
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg py-2 text-center text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                    active
                      ? "bg-white text-emerald-950 shadow-sm ring-1 ring-stone-200"
                      : "text-stone-500 hover:text-stone-800"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>

          {children}
        </div>

        {/* Poin 3R: hanya di layar yang cukup tinggi */}
        <ul className="mt-6 hidden w-full max-w-3xl grid-cols-3 gap-8 [@media(min-height:860px)]:grid">
          {points.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col items-center text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lime-300">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-2 text-sm font-medium text-white">{title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-emerald-100/60">{text}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="px-5 py-3 text-center text-xs text-emerald-200/50">
        © {new Date().getFullYear()} Pendataan Sampah. Kampus bersih, lingkungan sehat.
      </footer>
    </div>
  );
}