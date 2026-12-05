import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  History,
  Landmark,
  LayoutDashboard,
  MapPin,
  PackagePlus,
  Recycle,
  Settings,
  ShieldCheck,
  Trash2,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavChild {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  icon: LucideIcon;
  /** Item biasa punya href. Item dengan submenu memakai children. */
  href?: string;
  children?: NavChild[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/* ---------------------------------- Admin --------------------------------- */

export const ADMIN_NAV: NavGroup[] = [
  {
    title: "Utama",
    items: [{ label: "Dashboard", icon: LayoutDashboard, href: "/admin/dashboard" }],
  },
  {
    title: "Pendataan",
    items: [
      {
        label: "Data sampah",
        icon: ClipboardList,
        children: [
          { label: "Semua data", href: "/admin/sampah" },
          { label: "Input data baru", href: "/admin/sampah/tambah" },
          { label: "Menunggu verifikasi", href: "/admin/sampah/verifikasi" },
        ],
      },
      {
        label: "Kategori sampah",
        icon: Trash2,
        children: [
          { label: "Organik", href: "/admin/kategori/organik" },
          { label: "Anorganik", href: "/admin/kategori/anorganik" },
          { label: "B3", href: "/admin/kategori/b3" },
        ],
      },
      { label: "Bank sampah", icon: Landmark, href: "/admin/bank-sampah" },
      { label: "Lokasi TPS", icon: MapPin, href: "/admin/tps" },
    ],
  },
  {
    title: "Operasional",
    items: [
      { label: "Pengangkutan", icon: Truck, href: "/admin/pengangkutan" },
      { label: "Jadwal", icon: CalendarDays, href: "/admin/jadwal" },
      { label: "Daur ulang", icon: Recycle, href: "/admin/daur-ulang" },
      { label: "Petugas", icon: Users, href: "/admin/petugas" },
    ],
  },
  {
    title: "Sistem",
    items: [
      { label: "Laporan", icon: BarChart3, href: "/admin/laporan" },
      { label: "Pengaturan", icon: Settings, href: "/admin/pengaturan" },
    ],
  },
];

/* --------------------------------- Petugas -------------------------------- */

export const PETUGAS_NAV: NavGroup[] = [
  {
    title: "Utama",
    items: [{ label: "Dashboard", icon: LayoutDashboard, href: "/petugas/dashboard" }],
  },
  {
    title: "Tugas",
    items: [
      { label: "Verifikasi setoran", icon: ShieldCheck, href: "/petugas/verifikasi" },
      { label: "Data sampah", icon: ClipboardList, href: "/petugas/data" },
    ],
  },
];

/* -------------------------------- Mahasiswa ------------------------------- */

export const MAHASISWA_NAV: NavGroup[] = [
  {
    title: "Utama",
    items: [{ label: "Dashboard", icon: LayoutDashboard, href: "/mahasiswa/dashboard" }],
  },
  {
    title: "Setoran",
    items: [
      { label: "Setor sampah", icon: PackagePlus, href: "/mahasiswa/setor" },
      { label: "Riwayat setoran", icon: History, href: "/mahasiswa/riwayat" },
    ],
  },
];