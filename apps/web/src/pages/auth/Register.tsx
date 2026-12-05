import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  CircleCheck,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import AuthLayout, { type AuthPoint } from "../../components/auth/AuthLayout";
import {
  Checkbox,
  FormAlert,
  PasswordField,
  SubmitButton,
  TextField,
} from "../../components/auth/fields";
import { post } from "../../lib/api";

/* -------------------------------- Pendaftaran ------------------------------- */

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

async function registerUser(payload: RegisterPayload): Promise<void> {
  await post("/auth/register", payload);
}

/* --------------------------------- Helpers -------------------------------- */

type FieldErrors = Partial<
  Record<"name" | "email" | "phone" | "password" | "confirm" | "terms", string>
>;

const STRENGTH_LEVELS = [
  { label: "Terlalu pendek", bar: "bg-red-500", text: "text-red-700" },
  { label: "Lemah", bar: "bg-red-500", text: "text-red-700" },
  { label: "Cukup", bar: "bg-amber-500", text: "text-amber-700" },
  { label: "Baik", bar: "bg-green-500", text: "text-green-700" },
  { label: "Kuat", bar: "bg-green-600", text: "text-green-700" },
];

/** Skor 0-4: panjang minimal 8, huruf besar dan kecil, angka, simbol. */
function getStrength(password: string): number {
  if (password.length < 8) return 0;
  let score = 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const POINTS: AuthPoint[] = [
  { icon: UserPlus, title: "Daftar dalam hitungan menit", text: "Cukup data diri dan kontak aktif." },
  { icon: ShieldCheck, title: "Setoran terverifikasi", text: "Setiap setoran diperiksa petugas." },
  { icon: Award, title: "Kumpulkan poin", text: "Poin bertambah dari setiap setoran." },
];

/* -------------------------------- Component ------------------------------- */

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const strength = useMemo(() => getStrength(password), [password]);
  const level = STRENGTH_LEVELS[strength];

  const validate = () => {
    const errors: FieldErrors = {};

    if (!name.trim()) errors.name = "Nama lengkap wajib diisi.";
    else if (name.trim().length < 3) errors.name = "Nama minimal 3 karakter.";

    if (!email.trim()) errors.email = "Email wajib diisi.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Format email tidak valid.";

    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!cleanPhone) errors.phone = "Nomor HP wajib diisi.";
    else if (!/^(\+62|62|0)8[1-9]\d{6,10}$/.test(cleanPhone))
      errors.phone = "Gunakan nomor HP Indonesia, misalnya 0812 3456 7890.";

    if (!password) errors.password = "Kata sandi wajib diisi.";
    else if (password.length < 8) errors.password = "Kata sandi minimal 8 karakter.";

    if (!confirm) errors.confirm = "Ulangi kata sandi Anda.";
    else if (confirm !== password) errors.confirm = "Kata sandi tidak sama.";

    if (!terms) errors.terms = "Anda harus menyetujui syarat penggunaan.";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.replace(/[\s-]/g, ""),
        password,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pendaftaran gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heading="Bergabung untuk membantu mendata dan mengelola sampah."
      description="Buat akun untuk menyetor sampah, memantau riwayat, dan mengumpulkan poin."
      points={POINTS}
    >
      {success ? (
        <div role="status" className="py-4 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
            <CircleCheck className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-stone-900">
            Akun berhasil dibuat
          </h1>
          <p className="mt-2 leading-relaxed text-stone-600">
            Akun untuk <span className="font-medium text-stone-900">{email}</span> sudah aktif.
            Silakan masuk dengan email dan kata sandi Anda.
          </p>
          <Link
            to="/login"
            className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-emerald-900 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/30"
          >
            Lanjut ke halaman masuk
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5">
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Buat akun baru</h1>
            <p className="mt-1 text-sm text-stone-600">
              Isi data berikut. Akun langsung aktif setelah pendaftaran.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error && <FormAlert>{error}</FormAlert>}

            <div className="grid items-start gap-4 sm:grid-cols-2">
              <TextField
                id="name"
                label="Nama lengkap"
                icon={User}
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama sesuai identitas"
                error={fieldErrors.name}
              />

              <TextField
                id="email"
                label="Email"
                icon={Mail}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@kampus.ac.id"
                error={fieldErrors.email}
              />

              <TextField
                id="phone"
                label="Nomor HP"
                icon={Phone}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812 3456 7890"
                error={fieldErrors.phone}
              />

              <PasswordField
                id="password"
                label="Kata sandi"
                icon={Lock}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                error={fieldErrors.password}
              />

              <PasswordField
                id="confirm"
                label="Ulangi kata sandi"
                icon={Lock}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Ketik ulang kata sandi"
                error={fieldErrors.confirm}
              />

              {/* Indikator kekuatan kata sandi, sejajar dengan kolom ulangi sandi */}
              <div className="sm:pt-7" aria-live="polite">
                {password && (
                  <>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4].map((i) => (
                        <span
                          key={i}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            i <= strength ? level.bar : "bg-stone-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`mt-1.5 text-xs ${level.text}`}>Kekuatan: {level.label}</p>
                  </>
                )}
              </div>
            </div>

            <div>
              <Checkbox
                id="terms"
                checked={terms}
                onChange={setTerms}
                aria-invalid={!!fieldErrors.terms}
                aria-describedby={fieldErrors.terms ? "terms-error" : undefined}
              >
                Saya menyetujui{" "}
                <a href="/syarat" className="font-medium text-emerald-800 hover:underline">
                  syarat penggunaan
                </a>{" "}
                dan{" "}
                <a href="/privasi" className="font-medium text-emerald-800 hover:underline">
                  kebijakan privasi
                </a>
                .
              </Checkbox>
              {fieldErrors.terms && (
                <p id="terms-error" className="mt-1.5 text-xs text-red-700">
                  {fieldErrors.terms}
                </p>
              )}
            </div>

            <SubmitButton loading={loading} loadingText="Membuat akun...">
              Daftar
            </SubmitButton>
          </form>

          <p className="mt-5 text-center text-sm text-stone-600">
            Sudah punya akun?{" "}
            <Link
              to="/login"
              className="font-semibold text-emerald-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              Masuk
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
};

export default Register;