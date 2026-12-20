import { useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck, Loader2, Mail, ShieldCheck, User } from "lucide-react";
import { patch } from "../../lib/api";
import { updateStoredUser, useSessionUser } from "../../lib/profile";
import { ROLE_LABELS } from "../../lib/session";

const field =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-lime-300 focus:ring-2 focus:ring-lime-300/30";
const readonlyField =
  "w-full cursor-not-allowed rounded-lg border border-stone-200 bg-stone-100 px-3 py-2.5 text-sm text-stone-600";

const NAME_MIN = 3;
const NAME_MAX = 60;

/** Halaman profil untuk semua peran: ganti nama, lihat email dan peran. */
export default function Profil() {
  const user = useSessionUser();
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // Halaman ini hanya tampil setelah layout memeriksa login, jadi user selalu ada.
  if (!user) return null;

  const trimmed = name.trim();
  const unchanged = trimmed === user.name;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaved(false);
    setError("");

    if (trimmed.length < NAME_MIN) {
      setError(`Nama minimal ${NAME_MIN} karakter.`);
      return;
    }
    if (trimmed.length > NAME_MAX) {
      setError(`Nama maksimal ${NAME_MAX} karakter.`);
      return;
    }

    setSaving(true);
    try {
      const res = await patch<{ user?: { name?: string } }>("/auth/profile", { name: trimmed });
      const finalName = res?.user?.name ?? trimmed;
      updateStoredUser({ name: finalName });
      setName(finalName);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-stone-200 bg-white p-6 lg:col-span-2"
      >
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Data profil</h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Nama ini tampil di menu atas dan di data setoran.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
        {saved && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-md bg-green-100 px-3 py-2 text-sm text-green-800"
          >
            <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Nama berhasil diperbarui.
          </p>
        )}

        <div>
          <label htmlFor="nama" className="mb-1 block text-sm font-medium text-stone-700">
            Nama lengkap
          </label>
          <input
            id="nama"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
              setError("");
            }}
            autoComplete="name"
            maxLength={NAME_MAX + 20}
            placeholder="Nama sesuai identitas"
            className={field}
          />
          <p className="mt-1 text-xs text-stone-500">
            {NAME_MIN}-{NAME_MAX} karakter.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-stone-700">
              Email
            </label>
            <input id="email" type="email" value={user.email} readOnly className={readonlyField} />
          </div>
          <div>
            <label htmlFor="peran" className="mb-1 block text-sm font-medium text-stone-700">
              Peran
            </label>
            <input id="peran" type="text" value={ROLE_LABELS[user.role]} readOnly className={readonlyField} />
          </div>
        </div>
        <p className="text-xs text-stone-500">
          Email dan peran tidak bisa diubah dari sini. Hubungi admin jika perlu perubahan.
        </p>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving || unchanged}
            className="inline-flex items-center gap-2 rounded-lg bg-lime-300 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {saving ? "Menyimpan..." : "Simpan perubahan"}
          </button>
          {!unchanged && !saving && (
            <button
              type="button"
              onClick={() => {
                setName(user.name);
                setError("");
              }}
              className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Batalkan
            </button>
          )}
        </div>
      </form>

      {/* Ringkasan akun */}
      <aside className="h-fit rounded-xl border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-lime-300 text-xl font-semibold text-emerald-950">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-stone-900">{user.name}</p>
            <p className="text-sm text-stone-600">{ROLE_LABELS[user.role]}</p>
          </div>
        </div>

        <ul className="mt-5 space-y-3 border-t border-stone-200 pt-5 text-sm">
          <li className="flex items-center gap-3 text-stone-700">
            <User className="h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />
            <span className="truncate">{user.name}</span>
          </li>
          <li className="flex items-center gap-3 text-stone-700">
            <Mail className="h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />
            <span className="truncate">{user.email}</span>
          </li>
          <li className="flex items-center gap-3 text-stone-700">
            <ShieldCheck className="h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />
            <span>{ROLE_LABELS[user.role]}</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}