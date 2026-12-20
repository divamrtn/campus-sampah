import { useEffect, useRef, useState, type RefObject } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Recycle,
  Search,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react";
import type { NavGroup, NavItem } from "./nav";

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface NotifItem {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  icon: LucideIcon;
  /** Kalau diisi, item bisa diklik dan membuka halaman ini. */
  href?: string;
}

export interface TopbarProps {
  title: string;
  breadcrumbs: Breadcrumb[];
  user: { name: string; role: string };
  onLogout: () => void;
  /** Daftar menu navigasi. */
  nav: NavGroup[];
  /** Teks kecil di bawah nama aplikasi, mis. "Panel admin". */
  subtitle: string;
  activePath: string;
  /** Angka lencana per href, mis. { "/petugas/verifikasi": 3 }. */
  badges?: Record<string, number>;
  /** Kelas lebar maksimum, sama dengan isi halaman agar rata. */
  maxWidth?: string;
  /** Kalau diisi, kolom pencarian tampil (pintasan Ctrl/Cmd + K). */
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
  /** Tombol aksi utama di bawah judul. */
  action?: { label: string; icon: LucideIcon; to: string };
  /** Lonceng dengan dropdown notifikasi. */
  notifications?: NotifItem[];
  /** Lonceng sederhana yang langsung membuka halaman (tanpa dropdown). */
  bell?: { count: number; to: string; label: string };
  /** Kalau diisi, menu pengguna punya tautan Pengaturan. */
  settingsTo?: string;
}

/* ------------------------------ Model navigasi ----------------------------- */

interface LinkDef {
  label: string;
  href: string;
  icon?: LucideIcon;
}

type Entry =
  | ({ kind: "link" } & LinkDef)
  | {
      kind: "menu";
      label: string;
      sections: { heading?: string; links: LinkDef[] }[];
    };

/**
 * Menu sedikit (5 tautan atau kurang) tampil datar.
 * Menu banyak dikelompokkan: grup satu tautan jadi tautan langsung,
 * sisanya jadi dropdown yang terbuka ke bawah.
 */
function buildEntries(groups: NavGroup[]): Entry[] {
  const toLinks = (it: NavItem): LinkDef[] =>
    it.children
      ? it.children.map((c) => ({ label: c.label, href: c.href, icon: it.icon }))
      : [{ label: it.label, href: it.href!, icon: it.icon }];

  const leafCount = groups.reduce(
    (n, g) => n + g.items.reduce((m, it) => m + (it.children ? it.children.length : 1), 0),
    0,
  );

  if (leafCount <= 5) {
    return groups
      .flatMap((g) => g.items.flatMap(toLinks))
      .map((l) => ({ kind: "link" as const, ...l }));
  }

  return groups.map<Entry>((g) => {
    if (g.items.length === 1 && !g.items[0].children) {
      const it = g.items[0];
      return { kind: "link", label: it.label, href: it.href!, icon: it.icon };
    }
    return {
      kind: "menu",
      label: g.title,
      sections: g.items.map((it) =>
        it.children
          ? { heading: it.label, links: it.children.map((c) => ({ label: c.label, href: c.href })) }
          : { links: toLinks(it) },
      ),
    };
  });
}

const hrefsOf = (e: Entry): string[] =>
  e.kind === "link" ? [e.href] : e.sections.flatMap((s) => s.links.map((l) => l.href));

/* --------------------------------- Helpers -------------------------------- */

/** Menutup dropdown saat klik di luar atau menekan Esc. */
function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, ref]);
}

const ringDark =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950";
const ringLight =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2";

const iconBtn = `relative flex h-10 w-10 items-center justify-center rounded-lg text-emerald-100 transition-colors hover:bg-white/10 hover:text-white ${ringDark}`;
const badgeCls =
  "absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-emerald-950 ring-2 ring-emerald-950";
const pill =
  "rounded-full bg-amber-400 px-1.5 text-[11px] font-semibold leading-5 text-emerald-950";

/* -------------------------------- Komponen -------------------------------- */

export default function Topbar({
  title,
  breadcrumbs,
  user,
  onLogout,
  nav,
  subtitle,
  activePath,
  badges = {},
  maxWidth = "max-w-7xl",
  onSearch,
  searchPlaceholder = "Cari...",
  action,
  notifications,
  bell,
  settingsTo,
}: TopbarProps) {
  const entries = buildEntries(nav);
  const homeHref = entries.length ? hrefsOf(entries[0])[0] : "/";

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [read, setRead] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  const navRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useDismiss(navRef, openMenu !== null, () => setOpenMenu(null));
  useDismiss(notifRef, notifOpen, () => setNotifOpen(false));
  useDismiss(userRef, userOpen, () => setUserOpen(false));

  // Pindah halaman: tutup semua menu
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setNotifOpen(false);
    setUserOpen(false);
  }, [activePath]);

  // Ctrl/Cmd + K memfokuskan pencarian
  useEffect(() => {
    if (!onSearch) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onSearch]);

  const items = notifications ?? [];
  const isUnread = (n: NotifItem) => n.unread && !read.includes(n.id);
  const unread = items.filter(isUnread).length;
  const ActionIcon = action?.icon;

  const countOf = (e: Entry) => hrefsOf(e).reduce((s, h) => s + (badges[h] ?? 0), 0);

  const navBase =
    "relative flex h-full items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors";
  const navOn = "border-lime-300 text-white";
  const navOff = "border-transparent text-emerald-100/75 hover:bg-white/5 hover:text-white";

  return (
    <>
      {/* ------------------------------ Bar navigasi ------------------------------ */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-emerald-950/85 text-emerald-50 shadow-sm backdrop-blur">
        <div className={`mx-auto flex h-16 w-full items-stretch gap-4 px-4 sm:px-6 lg:px-8 ${maxWidth}`}>
          {/* Merek */}
          <Link
            to={homeHref}
            className={`flex shrink-0 items-center gap-3 rounded-lg pr-2 ${ringDark}`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-300 text-emerald-950">
              <Recycle className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-sm font-semibold text-white">Pendataan Sampah</span>
              <span className="block text-xs text-emerald-200/60">{subtitle}</span>
            </span>
          </Link>

          {/* Menu (layar besar) */}
          <nav
            ref={navRef}
            aria-label="Navigasi utama"
            className="ml-2 hidden min-w-0 flex-1 items-stretch gap-1 lg:flex"
          >
            {entries.map((e) => {
              const active = hrefsOf(e).includes(activePath);
              const count = countOf(e);

              if (e.kind === "link") {
                const Icon = e.icon;
                return (
                  <Link
                    key={e.href}
                    to={e.href}
                    aria-current={active ? "page" : undefined}
                    className={`${navBase} ${active ? navOn : navOff} ${ringDark}`}
                  >
                    {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                    {e.label}
                    {count > 0 && <span className={pill}>{count}</span>}
                  </Link>
                );
              }

              const open = openMenu === e.label;
              return (
                <div key={e.label} className="relative flex">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(open ? null : e.label)}
                    aria-haspopup="true"
                    aria-expanded={open}
                    className={`${navBase} ${active || open ? navOn : navOff} ${ringDark}`}
                  >
                    {e.label}
                    {count > 0 && <span className={pill}>{count}</span>}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  {open && (
                    <div className="absolute left-0 top-full z-50 w-64 rounded-b-xl border border-stone-200 bg-white p-2 shadow-xl">
                      {e.sections.map((s, i) => (
                        <div key={i} className={i > 0 ? "mt-1 border-t border-stone-100 pt-1" : ""}>
                          {s.heading && (
                            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                              {s.heading}
                            </p>
                          )}
                          {s.links.map((l) => {
                            const on = l.href === activePath;
                            const n = badges[l.href] ?? 0;
                            const LIcon = l.icon;
                            return (
                              <Link
                                key={l.href}
                                to={l.href}
                                aria-current={on ? "page" : undefined}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${ringLight} ${
                                  on
                                    ? "bg-emerald-50 font-medium text-emerald-900"
                                    : "text-stone-700 hover:bg-stone-100"
                                }`}
                              >
                                {LIcon && !s.heading && (
                                  <LIcon className="h-4 w-4 text-stone-500" aria-hidden="true" />
                                )}
                                <span className="flex-1 truncate">{l.label}</span>
                                {n > 0 && <span className={pill}>{n}</span>}
                              </Link>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {/* Lonceng sederhana */}
            {bell && (
              <Link to={bell.to} aria-label={bell.label} className={iconBtn}>
                <Bell className="h-5 w-5" aria-hidden="true" />
                {bell.count > 0 && <span className={badgeCls}>{bell.count}</span>}
              </Link>
            )}

            {/* Notifikasi dengan dropdown */}
            {notifications && (
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setUserOpen(false);
                  }}
                  aria-label={`Notifikasi, ${unread} belum dibaca`}
                  aria-haspopup="true"
                  aria-expanded={notifOpen}
                  className={iconBtn}
                >
                  <Bell className="h-5 w-5" aria-hidden="true" />
                  {unread > 0 && <span className={badgeCls}>{unread}</span>}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-stone-200 bg-white text-stone-900 shadow-xl">
                    <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
                      <p className="text-sm font-semibold">Notifikasi</p>
                      {unread > 0 && (
                        <button
                          type="button"
                          onClick={() => setRead(items.map((n) => n.id))}
                          className="text-xs font-medium text-emerald-800 hover:underline"
                        >
                          Tandai semua dibaca
                        </button>
                      )}
                    </div>

                    {items.length === 0 ? (
                      <p className="px-4 py-10 text-center text-sm text-stone-500">
                        Tidak ada notifikasi baru.
                      </p>
                    ) : (
                      <ul className="max-h-80 divide-y divide-stone-100 overflow-y-auto">
                        {items.map((n) => {
                          const Icon = n.icon;
                          const body = (
                            <>
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1 text-left">
                                <span className="block text-sm font-medium text-stone-900">
                                  {n.title}
                                </span>
                                <span className="block text-sm text-stone-600">{n.description}</span>
                                <span className="mt-0.5 block text-xs text-stone-400">{n.time}</span>
                              </span>
                              {isUnread(n) && (
                                <span
                                  className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                                  aria-label="Belum dibaca"
                                />
                              )}
                            </>
                          );
                          const cls = `flex w-full gap-3 px-4 py-3 ${
                            isUnread(n) ? "bg-emerald-50/60" : ""
                          } ${n.href ? "hover:bg-stone-50" : ""}`;
                          return (
                            <li key={n.id}>
                              {n.href ? (
                                <Link
                                  to={n.href}
                                  onClick={() => {
                                    setRead((r) => [...r, n.id]);
                                    setNotifOpen(false);
                                  }}
                                  className={cls}
                                >
                                  {body}
                                </Link>
                              ) : (
                                <div className={cls}>{body}</div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            <span aria-hidden="true" className="mx-1 hidden h-6 w-px self-center bg-white/15 sm:block" />

            {/* Menu pengguna */}
            <div ref={userRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-haspopup="true"
                aria-expanded={userOpen}
                className={`flex h-10 items-center gap-2 rounded-lg pl-1 pr-2 transition-colors hover:bg-white/10 ${ringDark}`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-300 text-sm font-semibold text-emerald-950">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden text-left leading-tight xl:block">
                  <span className="block max-w-[10rem] truncate text-sm font-medium text-white">
                    {user.name}
                  </span>
                  <span className="block text-xs text-emerald-200/60">{user.role}</span>
                </span>
                <ChevronDown
                  className={`hidden h-4 w-4 text-emerald-200/60 transition-transform sm:block ${
                    userOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {userOpen && (
                <div className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-xl border border-stone-200 bg-white text-stone-900 shadow-xl">
                  <div className="border-b border-stone-100 px-4 py-3">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.role}</p>
                  </div>
                  {settingsTo && (
                    <div className="p-1.5">
                      <Link
                        to={settingsTo}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
                      >
                        <Settings className="h-4 w-4 text-stone-500" aria-hidden="true" />
                        Pengaturan
                      </Link>
                    </div>
                  )}
                  <div className="border-t border-stone-100 p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setUserOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Tombol menu (HP dan tablet) */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileOpen}
              className={`${iconBtn} lg:hidden`}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Menu turun dari atas ke bawah (HP dan tablet) */}
        {mobileOpen && (
          <nav
            aria-label="Navigasi utama (HP)"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-emerald-950 lg:hidden"
          >
            <div className={`mx-auto w-full space-y-5 px-4 py-4 sm:px-6 ${maxWidth}`}>
              {entries.map((e) => {
                const groups =
                  e.kind === "link"
                    ? [{ heading: undefined as string | undefined, links: [e as LinkDef] }]
                    : e.sections;
                return (
                  <div key={e.kind === "link" ? e.href : e.label}>
                    {e.kind === "menu" && (
                      <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-emerald-200/40">
                        {e.label}
                      </p>
                    )}
                    {groups.map((s, i) => (
                      <div key={i}>
                        {s.heading && (
                          <p className="px-3 pb-1 pt-2 text-xs font-medium text-emerald-200/60">
                            {s.heading}
                          </p>
                        )}
                        <ul className="space-y-0.5">
                          {s.links.map((l) => {
                            const on = l.href === activePath;
                            const n = badges[l.href] ?? 0;
                            const LIcon = l.icon;
                            return (
                              <li key={l.href}>
                                <Link
                                  to={l.href}
                                  aria-current={on ? "page" : undefined}
                                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${ringDark} ${
                                    on
                                      ? "bg-white/10 font-medium text-white"
                                      : "text-emerald-100/75 hover:bg-white/5 hover:text-white"
                                  } ${s.heading ? "pl-6" : ""}`}
                                >
                                  {LIcon && !s.heading && (
                                    <LIcon
                                      className={`h-4 w-4 ${on ? "text-lime-300" : ""}`}
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="flex-1">{l.label}</span>
                                  {n > 0 && <span className={pill}>{n}</span>}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* ------------------------- Judul halaman dan aksi ------------------------- */}
      <div className="border-b border-white/10">
        <div
          className={`mx-auto flex w-full flex-wrap items-end justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8 ${maxWidth}`}
        >
          <div className="min-w-0">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1 text-xs text-emerald-200/70">
                {breadcrumbs.map((b, i) => {
                  const last = i === breadcrumbs.length - 1;
                  return (
                    <li key={`${b.label}-${i}`} className="flex items-center gap-1">
                      {b.href && !last ? (
                        <Link to={b.href} className="hover:text-white hover:underline">
                          {b.label}
                        </Link>
                      ) : (
                        <span aria-current={last ? "page" : undefined} className={last ? "text-emerald-100" : ""}>
                          {b.label}
                        </span>
                      )}
                      {!last && (
                        <ChevronRight className="h-3 w-3 text-emerald-200/40" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
            <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-white">
              {title}
            </h1>
          </div>

          {(onSearch || action) && (
            <div className="flex w-full items-center gap-3 sm:w-auto">
              {onSearch && (
                <form
                  role="search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSearch(query.trim());
                  }}
                  className="relative flex-1 sm:flex-none"
                >
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-200/50"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    aria-label="Cari"
                    className="h-10 w-full rounded-lg border border-white/15 bg-white/10 pl-9 pr-14 text-sm text-white placeholder:text-emerald-200/50 focus:border-lime-300 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-lime-300/30 sm:w-72"
                  />
                  <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-sans text-[10px] font-medium text-emerald-200/70 sm:block">
                    Ctrl K
                  </kbd>
                </form>
              )}

              {action && ActionIcon && (
                <Link
                  to={action.to}
                  className={`flex h-10 shrink-0 items-center gap-2 rounded-lg bg-lime-300 px-4 text-sm font-semibold text-emerald-950 shadow-sm transition-colors hover:bg-white ${ringDark}`}
                >
                  <ActionIcon className="h-4 w-4" aria-hidden="true" />
                  {action.label}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}