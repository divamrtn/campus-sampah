import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Recycle,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { isMenuActive, type BadgeKey, type NavEntry, type NavLinkItem } from "../lib/navigation";

export interface NotificationItem {
  id: number;
  title: string;
  description: string;
  unread: boolean;
  /** Jika diisi, notifikasi menjadi tautan. */
  to?: string;
}

interface TopNavProps {
  entries: NavEntry[];
  /** Keterangan kecil di bawah nama aplikasi, mis. "Panel admin". */
  subtitle: string;
  homeHref: string;
  pathname: string;
  user: { name: string; role: string };
  /** Angka untuk lencana menu, mis. jumlah data yang menunggu verifikasi. */
  badges?: Partial<Record<BadgeKey, number>>;
  maxWidth: "6xl" | "7xl";
  /** Tombol utama di kanan. */
  action?: { label: string; href: string; icon: LucideIcon };
  /** Jika diisi, tombol cari (Ctrl+K) ditampilkan. */
  onSearch?: (query: string) => void;
  notifications: NotificationItem[];
  profileLinks?: { label: string; href: string; icon: LucideIcon }[];
  onLogout: () => void;
}

const WIDTH = { "6xl": "max-w-6xl", "7xl": "max-w-7xl" } as const;

/** Fokus di atas latar gelap (bar menu). */
const ringDark =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-1 focus-visible:ring-offset-emerald-950";
/** Fokus di dalam panel putih (dropdown). */
const ringLight =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1";

const countPill =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-xs font-semibold text-stone-900";

/**
 * Latar halaman dashboard: biru tua dengan kisi dan cahaya, sama dengan halaman masuk.
 * Dipasang di <body> selama TopNav tampil, jadi berlaku untuk admin, petugas, dan mahasiswa.
 */
const NAVY_CSS = `
body.app-navy { background-color: var(--color-emerald-950, #0f1c4d); }
body.app-navy::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    radial-gradient(ellipse 48rem 32rem at 50% -10%, rgb(96 165 250 / 0.20), transparent 70%),
    radial-gradient(ellipse 28rem 28rem at 100% 100%, rgb(59 130 246 / 0.20), transparent 70%),
    linear-gradient(to right, rgb(255 255 255 / 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(255 255 255 / 0.05) 1px, transparent 1px);
  background-size: auto, auto, 48px 48px, 48px 48px;
}
body.app-navy .min-h-screen.bg-stone-50 { background-color: transparent; }

/* Isi halaman: teks terang, garis tipis, kartu kaca biru tua */
body.app-navy main {
  color: rgb(226 234 252);
  --color-stone-50: rgb(255 255 255 / 0.04);
  --color-stone-100: rgb(255 255 255 / 0.08);
  --color-stone-200: rgb(255 255 255 / 0.12);
  --color-stone-300: rgb(255 255 255 / 0.20);
  --color-stone-400: rgb(186 205 245 / 0.60);
  --color-stone-500: rgb(186 205 245 / 0.78);
  --color-stone-600: rgb(205 220 250 / 0.88);
  --color-stone-700: rgb(219 230 252);
  --color-stone-800: rgb(238 243 255);
  --color-stone-900: rgb(255 255 255);
}
body.app-navy main .bg-white:not(.bg-linear-to-br .bg-white) {
  background-color: rgb(255 255 255 / 0.07);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

/* Latar terang pada item terpilih (mis. kartu kategori) jadi biru muda transparan */
body.app-navy main :is(.bg-emerald-50, .bg-brand-50, .bg-sky-50) {
  background-color: rgb(147 197 253 / 0.18);
}
body.app-navy main :is(.bg-purple-50, .bg-violet-50, .bg-indigo-50, .bg-blue-50, .bg-cyan-50, .bg-teal-50, .bg-fuchsia-50, .bg-pink-50, .bg-rose-50) {
  background-color: rgb(196 181 253 / 0.16);
}
body.app-navy main :is(.border-emerald-700, .border-emerald-600, .border-brand-700, .border-brand-600) {
  border-color: var(--color-lime-300, #93c5fd);
}
body.app-navy main :is(.border-purple-700, .border-purple-600, .border-violet-700, .border-violet-600, .border-indigo-700, .border-indigo-600) {
  border-color: rgb(216 180 254);
}

/* Teks berwarna biru/hijau tua (tanpa latar sendiri) dibuat terang, mis. "5 poin/kg", "Lihat semua" */
body.app-navy main :is(
  .text-brand-600, .text-brand-700, .text-brand-800, .text-brand-900,
  .text-emerald-600, .text-emerald-700, .text-emerald-800, .text-emerald-900
):not([class*="bg-"]) {
  color: var(--color-lime-300, #93c5fd);
}
body.app-navy main :is(.text-purple-600, .text-purple-700, .text-purple-800, .text-violet-700, .text-violet-800, .text-indigo-700, .text-indigo-800):not([class*="bg-"]) {
  color: rgb(216 180 254);
}

/* Latar saat kursor di atas item (hover) tetap gelap transparan, bukan putih */
body.app-navy main :is(
  [class*="hover:bg-stone-50"],
  [class*="hover:bg-stone-100"],
  [class*="hover:bg-white"],
  [class*="hover:bg-emerald-50"],
  [class*="hover:bg-brand-50"],
  [class*="hover:bg-sky-50"]
):hover {
  background-color: rgb(255 255 255 / 0.10);
}

/* Kolom isian dan pilihan bawaan browser ikut tema gelap */
body.app-navy main :is(input, select, textarea) { color-scheme: dark; }
`;

/* ------------------------------ Dialog pencarian ----------------------------- */

function SearchDialog({ onClose, onSearch }: { onClose: () => void; onSearch: (q: string) => void }) {
  const [q, setQ] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = q.trim();
    if (!value) return;
    onSearch(value);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-stone-900/40 px-4 pt-24"
      onMouseDown={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Cari data"
        onMouseDown={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl"
      >
        <div className="flex items-center gap-3 px-4">
          <Search className="h-5 w-5 shrink-0 text-stone-400" aria-hidden="true" />
          <input
            autoFocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari data sampah, TPS, petugas"
            aria-label="Kata kunci"
            className="h-14 w-full bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
          />
        </div>
        <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50 px-4 py-2 text-xs text-stone-500">
          <span>Enter untuk mencari</span>
          <span>Esc untuk menutup</span>
        </div>
      </form>
    </div>
  );
}

/* ----------------------------------- Menu ----------------------------------- */

function MenuLink({
  item,
  active,
  count,
  onClick,
}: {
  item: NavLinkItem;
  active: boolean;
  count: number;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      to={item.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-stone-100 ${ringLight} ${
        active ? "bg-brand-50" : ""
      }`}
    >
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          active ? "bg-brand-900 text-white" : "bg-stone-100 text-stone-600"
        }`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-medium text-stone-900">
          {item.label}
          {count > 0 && <span className={countPill}>{count}</span>}
        </span>
        {item.description && <span className="block text-xs text-stone-500">{item.description}</span>}
      </span>
    </Link>
  );
}

/* --------------------------------- Komponen --------------------------------- */

export default function TopNav({
  entries,
  subtitle,
  homeHref,
  pathname,
  user,
  badges = {},
  maxWidth,
  action,
  onSearch,
  notifications,
  profileLinks = [],
  onLogout,
}: TopNavProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);
  const barRef = useRef<HTMLElement>(null);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const countOf = (item: NavLinkItem) => (item.badge ? (badges[item.badge] ?? 0) : 0);
  const unread = notifications.filter((n) => n.unread && !readIds.includes(n.id)).length;

  // Pasang latar biru tua selama menu ini tampil
  useEffect(() => {
    document.body.classList.add("app-navy");
    return () => document.body.classList.remove("app-navy");
  }, []);

  // Tutup semua panel saat pindah halaman
  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [pathname]);

  // Tutup dropdown saat klik di luar atau menekan Esc
  useEffect(() => {
    if (open === null) return;
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Pintasan Ctrl+K atau Cmd+K untuk pencarian
  useEffect(() => {
    if (!onSearch) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onSearch]);

  // Kunci scroll halaman saat menu mobile atau pencarian terbuka
  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  const toggle = (id: string) => setOpen((cur) => (cur === id ? null : id));
  const initial = user.name.charAt(0).toUpperCase();

  const itemBase = `relative inline-flex h-full items-center gap-1.5 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-300`;
  const underline =
    "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-lime-300";
  const tone = (active: boolean) =>
    active ? `text-white ${underline}` : "text-emerald-100/75 hover:text-white";

  const iconButton = `relative flex h-10 w-10 items-center justify-center rounded-lg text-emerald-100 transition-colors hover:bg-white/10 hover:text-white ${ringDark}`;
  const panel =
    "absolute top-full mt-2 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-lg";

  return (
    <header
      ref={barRef}
      className="sticky top-0 z-40 border-b border-white/10 bg-emerald-950/85 backdrop-blur"
    >
      <style>{NAVY_CSS}</style>

      <div className={`mx-auto flex h-16 w-full items-center gap-2 px-4 lg:px-6 ${WIDTH[maxWidth]}`}>
        {/* Tombol menu (mobile) */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={mobileOpen}
          className={`${iconButton} -ml-2 lg:hidden`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Merek */}
        <Link to={homeHref} className={`flex shrink-0 items-center gap-3 rounded-lg ${ringDark}`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-300 text-emerald-950">
            <Recycle className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-semibold text-white">Pendataan Sampah</span>
            <span className="block text-xs text-emerald-200/60">{subtitle}</span>
          </span>
        </Link>

        {/* Navigasi utama (desktop) */}
        <nav aria-label="Navigasi utama" className="ml-4 hidden h-full lg:block">
          <ul className="flex h-full items-stretch">
            {entries.map((entry) => {
              if (entry.kind === "link") {
                const active = pathname === entry.href;
                const count = countOf(entry);
                return (
                  <li key={entry.href} className="h-full">
                    <Link
                      to={entry.href}
                      aria-current={active ? "page" : undefined}
                      className={`${itemBase} ${tone(active)}`}
                    >
                      {entry.label}
                      {count > 0 && <span className={countPill}>{count}</span>}
                    </Link>
                  </li>
                );
              }

              const id = `menu:${entry.label}`;
              const active = isMenuActive(entry, pathname);
              const isOpen = open === id;
              const total = entry.sections.reduce(
                (sum, s) => sum + s.items.reduce((n, i) => n + countOf(i), 0),
                0,
              );
              const wide = entry.sections.length > 2;
              return (
                <li key={id} className="relative h-full">
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={`${itemBase} ${tone(active || isOpen)}`}
                  >
                    {entry.label}
                    {total > 0 && <span className={countPill}>{total}</span>}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      className={`${panel} left-0 p-2 ${
                        wide ? "grid w-[36rem] grid-cols-2 gap-x-2" : "w-72"
                      }`}
                    >
                      {entry.sections.map((section, i) => (
                        <div key={section.title ?? i}>
                          {section.title && (
                            <p className="px-3 pb-1 pt-2 text-xs font-medium text-stone-500">
                              {section.title}
                            </p>
                          )}
                          {section.items.map((item) => (
                            <MenuLink
                              key={item.href}
                              item={item}
                              active={pathname === item.href}
                              count={countOf(item)}
                              onClick={() => setOpen(null)}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Kanan */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {onSearch && (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari data"
              className={`flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm text-emerald-100/80 transition-colors hover:bg-white/10 xl:w-56 xl:border xl:border-white/15 xl:bg-white/10 xl:px-3 ${ringDark}`}
            >
              <Search className="h-5 w-5 shrink-0 xl:h-4 xl:w-4" aria-hidden="true" />
              <span className="hidden flex-1 text-left xl:inline">Cari data</span>
              <kbd className="hidden rounded border border-white/20 bg-white/10 px-1.5 text-[11px] text-emerald-100/70 xl:inline">
                Ctrl K
              </kbd>
            </button>
          )}

          {action && (
            <Link
              to={action.href}
              className={`flex h-10 items-center gap-2 rounded-lg bg-lime-300 px-3 text-sm font-semibold text-emerald-950 transition-colors hover:bg-white sm:px-4 ${ringDark}`}
            >
              <action.icon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{action.label}</span>
              <span className="sr-only sm:hidden">{action.label}</span>
            </Link>
          )}

          {/* Notifikasi */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle("notif")}
              aria-label={`Notifikasi, ${unread} belum dibaca`}
              aria-haspopup="true"
              aria-expanded={open === "notif"}
              className={iconButton}
            >
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-stone-900 ring-2 ring-emerald-950">
                  {unread}
                </span>
              )}
            </button>

            {open === "notif" && (
              <div className={`${panel} right-0 w-80 max-w-[calc(100vw-2rem)]`}>
                <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
                  <p className="text-sm font-semibold text-stone-900">Notifikasi</p>
                  {unread > 0 && (
                    <button
                      type="button"
                      onClick={() => setReadIds(notifications.map((n) => n.id))}
                      className={`rounded text-xs font-medium text-brand-800 hover:underline ${ringLight}`}
                    >
                      Tandai semua dibaca
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-stone-500">
                    Belum ada notifikasi.
                  </p>
                ) : (
                  <ul className="max-h-80 divide-y divide-stone-100 overflow-y-auto">
                    {notifications.map((n) => {
                      const isUnread = n.unread && !readIds.includes(n.id);
                      const body = (
                        <>
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              isUnread ? "bg-brand-600" : "bg-transparent"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-medium text-stone-900">{n.title}</span>
                            <span className="block text-sm text-stone-600">{n.description}</span>
                          </span>
                        </>
                      );
                      return (
                        <li key={n.id}>
                          {n.to ? (
                            <Link
                              to={n.to}
                              onClick={() => setOpen(null)}
                              className="flex gap-3 px-4 py-3 hover:bg-stone-50"
                            >
                              {body}
                            </Link>
                          ) : (
                            <div className="flex gap-3 px-4 py-3">{body}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <span className="mx-1 hidden h-6 w-px bg-white/15 sm:block" aria-hidden="true" />

          {/* Profil */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle("profile")}
              aria-haspopup="true"
              aria-expanded={open === "profile"}
              aria-label="Menu akun"
              className={`flex h-10 items-center gap-2 rounded-lg pl-1 pr-1 transition-colors hover:bg-white/10 xl:pr-2 ${ringDark}`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-300 text-sm font-semibold text-emerald-950">
                {initial}
              </span>
              <span className="hidden text-left leading-tight xl:block">
                <span className="block max-w-32 truncate text-sm font-medium text-white">
                  {user.name}
                </span>
                <span className="block text-xs text-emerald-200/60">{user.role}</span>
              </span>
              <ChevronDown
                className={`hidden h-4 w-4 text-emerald-200/60 transition-transform xl:block ${
                  open === "profile" ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {open === "profile" && (
              <div className={`${panel} right-0 w-60`}>
                <div className="border-b border-stone-100 px-4 py-3">
                  <p className="truncate text-sm font-medium text-stone-900">{user.name}</p>
                  <p className="truncate text-xs text-stone-500">{user.role}</p>
                </div>
                {profileLinks.length > 0 && (
                  <ul className="p-1.5">
                    {profileLinks.map((l) => (
                      <li key={l.href}>
                        <Link
                          to={l.href}
                          onClick={() => setOpen(null)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
                        >
                          <l.icon className="h-4 w-4 text-stone-500" aria-hidden="true" />
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="border-t border-stone-100 p-1.5">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Menu mobile.
          Dirender lewat portal ke <body>: elemen `fixed` di dalam header yang memakai
          backdrop-blur akan menempel pada header, bukan pada layar. */}
      {mobileOpen &&
        createPortal(
          <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-white/10 bg-emerald-950 lg:hidden">
            <nav aria-label="Navigasi utama" className="space-y-1 p-3">
              {entries.map((entry) => {
                if (entry.kind === "link") {
                  const active = pathname === entry.href;
                  const count = countOf(entry);
                  const Icon = entry.icon;
                  return (
                    <Link
                      key={entry.href}
                      to={entry.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                        active
                          ? "bg-white/10 text-white"
                          : "text-emerald-100/80 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${active ? "text-lime-300" : ""}`} aria-hidden="true" />
                      <span className="flex-1">{entry.label}</span>
                      {count > 0 && <span className={countPill}>{count}</span>}
                    </Link>
                  );
                }
                const Icon = entry.icon;
                return (
                  <details key={entry.label} open={isMenuActive(entry, pathname)} className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-emerald-100/80 hover:bg-white/5 hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      <span className="flex-1">{entry.label}</span>
                      <ChevronDown
                        className="h-4 w-4 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="ml-5 border-l border-white/15 pl-2">
                      {entry.sections.map((section, i) => (
                        <div key={section.title ?? i}>
                          {section.title && (
                            <p className="px-3 pb-1 pt-3 text-xs font-medium text-emerald-200/50">
                              {section.title}
                            </p>
                          )}
                          {section.items.map((item) => {
                            const active = pathname === item.href;
                            const count = countOf(item);
                            return (
                              <Link
                                key={item.href}
                                to={item.href}
                                aria-current={active ? "page" : undefined}
                                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm ${
                                  active
                                    ? "bg-white/10 font-medium text-white"
                                    : "text-emerald-100/70 hover:bg-white/5 hover:text-white"
                                }`}
                              >
                                <span className="flex-1">{item.label}</span>
                                {count > 0 && <span className={countPill}>{count}</span>}
                              </Link>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </details>
                );
              })}
            </nav>

            <div className="border-t border-white/10 p-3">
              <div className="flex items-center gap-3 px-3 py-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime-300 text-sm font-semibold text-emerald-950">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{user.name}</p>
                  <p className="truncate text-xs text-emerald-200/60">{user.role}</p>
                </div>
              </div>
              {profileLinks.map((l) => (
                <Link
                  key={l.href}
                  to={l.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-emerald-100/80 hover:bg-white/5 hover:text-white"
                >
                  <l.icon className="h-5 w-5" aria-hidden="true" />
                  {l.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-300 hover:bg-red-500/10"
              >
                <LogOut className="h-5 w-5" aria-hidden="true" />
                Keluar
              </button>
            </div>
          </div>,
          document.body,
        )}

      {/* Dialog pencarian, juga lewat portal agar latar gelap menutupi seluruh layar */}
      {searchOpen &&
        onSearch &&
        createPortal(<SearchDialog onClose={closeSearch} onSearch={onSearch} />, document.body)}
    </header>
  );
}