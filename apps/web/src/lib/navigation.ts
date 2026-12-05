import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  History,
  Landmark,
  LayoutDashboard,
  Leaf,
  MapPin,
  PackagePlus,
  Recycle,
  ShieldCheck,
  TriangleAlert,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Angka yang bisa ditampilkan sebagai lencana di menu. */
export type BadgeKey = "menunggu";

export interface NavLinkItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  badge?: BadgeKey;
}

export interface NavSection {
  title?: string;
  items: NavLinkItem[];
}

export type NavEntry =
  | ({ kind: "link" } & NavLinkItem)
  | { kind: "menu"; label: string; icon: LucideIcon; sections: NavSection[] };

export const isMenuActive = (entry: Extract<NavEntry, { kind: "menu" }>, pathname: string) =>
  entry.sections.some((s) => s.items.some((i) => i.href === pathname));

export const ADMIN_NAV: NavEntry[] = [
  { kind: "link", label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  {
    kind: "menu",
    label: "Pendataan",
    icon: ClipboardList,
    sections: [
      {
        title: "Data sampah",
        items: [
          {
            label: "Semua data",
            href: "/admin/sampah",
            icon: ClipboardList,
            description: "Seluruh catatan sampah",
          },
          {
            label: "Input data baru",
            href: "/admin/sampah/tambah",
            icon: PackagePlus,
            description: "Catat setoran secara manual",
          },
          {
            label: "Menunggu verifikasi",
            href: "/admin/sampah/verifikasi",
            icon: ShieldCheck,
            description: "Data yang belum diperiksa",
            badge: "menunggu",
          },
        ],
      },
      {
        title: "Kategori sampah",
        items: [
          {
            label: "Organik",
            href: "/admin/kategori/organik",
            icon: Leaf,
            description: "Sisa makanan dan daun",
          },
          {
            label: "Anorganik",
            href: "/admin/kategori/anorganik",
            icon: Recycle,
            description: "Plastik, kertas, logam, kaca",
          },
          {
            label: "B3",
            href: "/admin/kategori/b3",
            icon: TriangleAlert,
            description: "Baterai, elektronik, bahan kimia",
          },
        ],
      },
      {
        title: "Bank dan lokasi",
        items: [
          { label: "Bank sampah", href: "/admin/bank-sampah", icon: Landmark },
          { label: "Lokasi TPS", href: "/admin/tps", icon: MapPin },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "Operasional",
    icon: Truck,
    sections: [
      {
        items: [
          { label: "Pengangkutan", href: "/admin/pengangkutan", icon: Truck },
          { label: "Jadwal", href: "/admin/jadwal", icon: CalendarDays },
          { label: "Daur ulang", href: "/admin/daur-ulang", icon: Recycle },
          { label: "Petugas", href: "/admin/petugas", icon: Users },
        ],
      },
    ],
  },
  { kind: "link", label: "Laporan", href: "/admin/laporan", icon: BarChart3 },
];

export const PETUGAS_NAV: NavEntry[] = [
  { kind: "link", label: "Dashboard", href: "/petugas/dashboard", icon: LayoutDashboard },
  {
    kind: "link",
    label: "Verifikasi setoran",
    href: "/petugas/verifikasi",
    icon: ShieldCheck,
    badge: "menunggu",
  },
  { kind: "link", label: "Data sampah", href: "/petugas/data", icon: ClipboardList },
];

export const MAHASISWA_NAV: NavEntry[] = [
  { kind: "link", label: "Dashboard", href: "/mahasiswa/dashboard", icon: LayoutDashboard },
  { kind: "link", label: "Setor sampah", href: "/mahasiswa/setor", icon: PackagePlus },
  { kind: "link", label: "Riwayat setoran", href: "/mahasiswa/riwayat", icon: History },
];