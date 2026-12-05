import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronsLeft, ChevronsRight, LogOut, Recycle, X } from "lucide-react";
import type { NavGroup, NavItem } from "./nav";

interface SidebarProps {
  groups: NavGroup[];
  /** Teks kecil di bawah nama aplikasi, mis. "Panel admin". */
  subtitle: string;
  activePath: string;
  /** Angka lencana per href, mis. { "/petugas/verifikasi": 3 }. */
  badges?: Record<string, number>;
  user: { name: string; role: string };
  onLogout: () => void;
  /** Hanya berlaku di layar besar. */
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950";

export default function Sidebar({
  groups,
  subtitle,
  activePath,
  badges = {},
  user,
  onLogout,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  // Submenu terbuka otomatis kalau salah satu anaknya aktif.
  // Pilihan manual pengguna (buka/tutup) menang atas perilaku otomatis.
  const [manual, setManual] = useState<Record<string, boolean>>({});

  const childActive = (item: NavItem) => !!item.children?.some((c) => c.href === activePath);
  const isOpen = (item: NavItem) => manual[item.label] ?? childActive(item);
  const badgeOf = (item: NavItem) =>
    item.href
      ? (badges[item.href] ?? 0)
      : (item.children ?? []).reduce((sum, c) => sum + (badges[c.href] ?? 0), 0);

  const toggle = (item: NavItem) => {
    // Sidebar yang diciutkan dibuka dulu supaya submenu terlihat
    if (collapsed) {
      onToggleCollapsed();
      setManual((m) => ({ ...m, [item.label]: true }));
      return;
    }
    setManual((m) => ({ ...m, [item.label]: !isOpen(item) }));
  };

  // Di HP sidebar selalu tampil penuh; mode ciut hanya untuk layar besar
  const c = collapsed;

  return (
    <aside
      aria-label="Navigasi utama"
      className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-emerald-950 text-emerald-100/70 shadow-2xl transition-[transform,visibility,width] duration-200 lg:static lg:z-auto lg:max-w-none lg:translate-x-0 lg:shadow-none ${
        c ? "lg:w-[4.5rem]" : "lg:w-64"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full max-lg:invisible"}`}
    >
      {/* Merek */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4">
        <div className={`flex min-w-0 items-center gap-3 ${c ? "lg:mx-auto" : ""}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime-300 text-emerald-950">
            <Recycle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className={`min-w-0 leading-tight ${c ? "lg:hidden" : ""}`}>
            <p className="truncate text-sm font-semibold text-white">Pendataan Sampah</p>
            <p className="truncate text-xs text-emerald-200/50">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Tutup menu"
          className={`rounded-md p-1.5 text-emerald-200/70 hover:bg-white/10 hover:text-white lg:hidden ${ring}`}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigasi */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5 [scrollbar-color:rgb(255_255_255/0.2)_transparent] [scrollbar-width:thin]">
        {groups.map((group) => (
          <div key={group.title}>
            <p
              className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-emerald-200/40 ${
                c ? "lg:hidden" : ""
              }`}
            >
              {group.title}
            </p>
            {c && <div className="mx-2 mb-3 hidden h-px bg-white/10 lg:block" />}

            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const parent = !!item.children;
                const active = item.href ? item.href === activePath : childActive(item);
                const open = isOpen(item);
                const count = badgeOf(item);

                const row = `group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${ring} ${
                  active
                    ? "bg-white/10 font-medium text-white"
                    : "hover:bg-white/5 hover:text-white"
                } ${c ? "lg:justify-center lg:px-0" : ""}`;

                const inner = (
                  <>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-lime-300"
                      />
                    )}
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${active ? "text-lime-300" : ""}`}
                      aria-hidden="true"
                    />
                    <span className={`flex-1 truncate text-left ${c ? "lg:hidden" : ""}`}>
                      {item.label}
                    </span>
                    {count > 0 && (
                      <span
                        className={`rounded-full bg-amber-400 px-1.5 text-[11px] font-semibold leading-5 text-emerald-950 ${
                          c ? "lg:absolute lg:right-2 lg:top-1.5 lg:h-2 lg:w-2 lg:p-0 lg:text-[0px]" : ""
                        }`}
                      >
                        {count}
                      </span>
                    )}
                    {parent && (
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""} ${
                          c ? "lg:hidden" : ""
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </>
                );

                return (
                  <li key={item.label}>
                    {parent ? (
                      <button
                        type="button"
                        onClick={() => toggle(item)}
                        aria-expanded={open}
                        title={c ? item.label : undefined}
                        className={row}
                      >
                        {inner}
                      </button>
                    ) : (
                      <Link
                        to={item.href!}
                        onClick={onMobileClose}
                        aria-current={active ? "page" : undefined}
                        title={c ? item.label : undefined}
                        className={row}
                      >
                        {inner}
                      </Link>
                    )}

                    {parent && open && !c && (
                      <ul className="ml-[1.4rem] mt-1 space-y-0.5 border-l border-white/10 pl-3">
                        {item.children!.map((child) => {
                          const on = child.href === activePath;
                          const n = badges[child.href] ?? 0;
                          return (
                            <li key={child.href}>
                              <Link
                                to={child.href}
                                onClick={onMobileClose}
                                aria-current={on ? "page" : undefined}
                                className={`flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors ${ring} ${
                                  on ? "font-medium text-lime-300" : "hover:text-white"
                                }`}
                              >
                                <span className="truncate">{child.label}</span>
                                {n > 0 && (
                                  <span className="rounded-full bg-amber-400 px-1.5 text-[11px] font-semibold leading-5 text-emerald-950">
                                    {n}
                                  </span>
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pengguna */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <div
          className={`flex items-center gap-3 rounded-lg bg-white/5 p-2.5 ${
            c ? "lg:justify-center lg:bg-transparent lg:p-0" : ""
          }`}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white"
            title={c ? `${user.name} (${user.role})` : undefined}
          >
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className={`min-w-0 flex-1 leading-tight ${c ? "lg:hidden" : ""}`}>
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs text-emerald-200/50">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar"
            title="Keluar"
            className={`rounded-md p-2 text-emerald-200/70 hover:bg-white/10 hover:text-white ${ring} ${
              c ? "lg:hidden" : ""
            }`}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {c && (
          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar"
            title="Keluar"
            className={`mt-2 hidden w-full items-center justify-center rounded-lg py-2 text-emerald-200/70 hover:bg-white/10 hover:text-white lg:flex ${ring}`}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={c ? "Perluas sidebar" : "Ciutkan sidebar"}
          aria-pressed={c}
          className={`mt-2 hidden w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-emerald-200/60 hover:bg-white/5 hover:text-white lg:flex ${ring}`}
        >
          {c ? (
            <ChevronsRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <>
              <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
              Ciutkan
            </>
          )}
        </button>
      </div>
    </aside>
  );
}