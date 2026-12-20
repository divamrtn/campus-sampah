import type { ReactNode } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Inbox,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { KATEGORI_LIST } from "../lib/sampahData";
import type { DayBucket } from "../lib/stats";
import { KATEGORI_BAR } from "./SampahBadge";

/* ------------------------------- Kartu dasar ------------------------------ */

export const Card = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <section className={`rounded-xl border border-stone-200 bg-white shadow-card ${className}`}>
    {children}
  </section>
);

export const CardHeader = ({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="flex items-start justify-between gap-3 border-b border-stone-100 px-5 py-4">
    <div className="min-w-0">
      <h3 className="font-semibold text-stone-900">{title}</h3>
      {description && <p className="mt-0.5 text-xs text-stone-500">{description}</p>}
    </div>
    {action && <div className="shrink-0 text-sm">{action}</div>}
  </div>
);

/* ------------------------------ Kartu statistik --------------------------- */

export type Tone = "navy" | "green" | "emerald" | "sky" | "purple" | "amber" | "stone";

const TONE: Record<Tone, string> = {
  navy: "bg-emerald-100 text-emerald-900",
  emerald: "bg-emerald-100 text-emerald-800",
  green: "bg-green-100 text-green-800",
  sky: "bg-brand-100 text-brand-800",
  purple: "bg-purple-100 text-purple-800",
  amber: "bg-amber-100 text-amber-800",
  stone: "bg-stone-100 text-stone-700",
};

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: Tone;
  /** Perubahan persen dibanding periode lalu. Null/undefined = disembunyikan. */
  delta?: number | null;
  deltaLabel?: string;
  hint?: string;
}

export const StatCard = ({
  label,
  value,
  icon: Icon,
  tone = "emerald",
  delta,
  deltaLabel = "dari kemarin",
  hint,
}: StatCardProps) => {
  const up = (delta ?? 0) >= 0;
  const DeltaIcon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-stone-600">{label}</p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONE[tone]}`}>
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-stone-900">
        {value}
      </p>
      <div className="mt-1 min-h-5 text-xs text-stone-500">
        {delta != null ? (
          <span className="inline-flex items-center gap-1">
            <span
              className={`inline-flex items-center font-medium ${
                up ? "text-emerald-700" : "text-stone-700"
              }`}
            >
              <DeltaIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {Math.abs(delta).toLocaleString("id-ID", { maximumFractionDigits: 0 })}%
            </span>
            <span>{deltaLabel}</span>
          </span>
        ) : (
          hint
        )}
      </div>
    </div>
  );
};

/* ---------------------------- Banner sapaan (peran) ------------------------ */

export const Hero = ({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) => (
  <div className="relative overflow-hidden rounded-xl bg-linear-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-6 text-white shadow-card ring-1 ring-white/10 sm:p-7">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px]"
    />
    <div className="relative flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">{eyebrow}</p>
        <h2 className="mt-1 truncate text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1.5 max-w-xl text-sm text-emerald-100">{description}</p>
      </div>
      {action}
    </div>
  </div>
);

/** Bilah atas dashboard: tanggal, waktu data diperbarui, dan tombol muat ulang. */
export const Toolbar = ({
  title,
  updatedAt,
  loading,
  onReload,
}: {
  title: string;
  updatedAt: Date | null;
  loading: boolean;
  onReload: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-white">{title}</h2>
      <p className="text-xs text-emerald-200/70">
        {new Date().toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </p>
    </div>
    <div className="flex items-center gap-3 text-xs text-emerald-200/70">
      {updatedAt && (
        <span>
          Diperbarui{" "}
          {updatedAt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
        </span>
      )}
      <button
        type="button"
        onClick={onReload}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
        Muat ulang
      </button>
    </div>
  </div>
);

export const heroButton =
  "inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-emerald-900 shadow-sm hover:bg-emerald-50";

/* ------------------------------ State: muat/kosong ------------------------ */

export const Skeleton = ({ className = "" }: { className?: string }) => (
  <div aria-hidden="true" className={`animate-pulse rounded-md bg-stone-200/70 ${className}`} />
);

export const DashboardSkeleton = () => (
  <div className="space-y-6" role="status" aria-label="Memuat data">
    <Skeleton className="h-28 rounded-xl" />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-[116px] rounded-xl" />
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-3">
      <Skeleton className="h-72 rounded-xl" />
      <Skeleton className="h-72 rounded-xl lg:col-span-2" />
    </div>
    <span className="sr-only">Memuat data...</span>
  </div>
);

export const EmptyState = ({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center px-6 py-12 text-center">
    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-stone-500">
      <Inbox className="h-5 w-5" aria-hidden="true" />
    </span>
    <p className="mt-3 text-sm font-medium text-stone-900">{title}</p>
    {description && <p className="mt-1 max-w-sm text-sm text-stone-500">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div
    role="alert"
    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
  >
    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
    <div>
      <p className="font-medium">Data tidak dapat dimuat</p>
      <p className="mt-0.5 text-red-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-red-800 ring-1 ring-red-300 hover:bg-red-100"
      >
        Coba lagi
      </button>
    </div>
  </div>
);

/* --------------------------- Grafik batang bertumpuk ---------------------- */

export const StackedBars = ({
  data,
  heightClass = "h-52",
}: {
  data: DayBucket[];
  heightClass?: string;
}) => {
  const rawMax = Math.max(...data.map((d) => d.total), 0);
  const step = rawMax <= 0 ? 1 : 10 ** Math.floor(Math.log10(rawMax));
  const max = Math.max(1, Math.ceil(rawMax / step) * step);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => Math.round(max * f));

  return (
    <div>
      <div className="flex gap-3">
        <div
          aria-hidden="true"
          className={`flex flex-col justify-between text-right text-[11px] tabular-nums text-stone-400 ${heightClass}`}
        >
          {ticks.map((t, i) => (
            <span key={i} className="leading-none">
              {t.toLocaleString("id-ID")}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 flex flex-col justify-between ${heightClass}`}
          >
            {ticks.map((_, i) => (
              <div key={i} className="border-t border-dashed border-stone-200" />
            ))}
          </div>

          <div
            role="img"
            aria-label={`Berat sampah ${data.length} hari terakhir: ${data
              .map(
                (d) =>
                  `${d.label} ${d.total.toLocaleString("id-ID", { maximumFractionDigits: 0 })} kilogram`,
              )
              .join(", ")}`}
            className={`relative flex items-end gap-2 sm:gap-3 ${heightClass}`}
          >
            {data.map((d) => (
              <div key={d.date} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                <div
                  className="flex flex-col-reverse overflow-hidden rounded-t-md"
                  style={{ height: `${(d.total / max) * 100}%` }}
                  title={`${d.label}, ${d.date}: ${d.total.toLocaleString("id-ID", {
                    maximumFractionDigits: 1,
                  })} kg`}
                >
                  {KATEGORI_LIST.map((k) =>
                    d.perKategori[k] > 0 ? (
                      <div
                        key={k}
                        className={KATEGORI_BAR[k]}
                        style={{ height: `${(d.perKategori[k] / d.total) * 100}%` }}
                        title={`${k}: ${d.perKategori[k].toLocaleString("id-ID", {
                          maximumFractionDigits: 1,
                        })} kg`}
                      />
                    ) : null,
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 flex gap-2 sm:gap-3">
            {data.map((d, i) => (
              <span
                key={d.date}
                className={`min-w-0 flex-1 text-center text-xs capitalize ${
                  i === data.length - 1 ? "font-semibold text-stone-900" : "text-stone-500"
                }`}
              >
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-stone-600">
        {KATEGORI_LIST.map((k) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${KATEGORI_BAR[k]}`} aria-hidden="true" />
            {k}
          </li>
        ))}
      </ul>
    </div>
  );
};