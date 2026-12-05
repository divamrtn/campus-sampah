import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Lock, Repeat2, Recycle, TrendingDown, User } from "lucide-react";
import AuthLayout, { type AuthPoint } from "../../components/auth/AuthLayout";
import {
  Checkbox,
  FormAlert,
  PasswordField,
  SubmitButton,
  TextField,
} from "../../components/auth/fields";
import { post } from "../../lib/api";
import {
  getUser,
  homePathForRole,
  isAuthenticated,
  setAuth,
  type AuthUser,
} from "../../lib/session";

const POINTS: AuthPoint[] = [
  { icon: Repeat2, title: "Reuse", text: "Pakai ulang yang masih layak." },
  { icon: TrendingDown, title: "Reduce", text: "Kurangi sampah yang tidak perlu." },
  { icon: Recycle, title: "Recycle", text: "Daur ulang sampah anorganik." },
];

export default function Login() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Kalau sudah login, langsung arahkan ke halaman sesuai peran
  const current = getUser();
  if (isAuthenticated() && current) {
    return <Navigate to={homePathForRole(current.role)} replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await post<{ token: string; user: AuthUser }>("/auth/login", {
        username: identifier.trim(),
        password,
      });
      setAuth(data.token, data.user, remember);
      navigate(homePathForRole(data.user.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      heading="Kelola dan setor sampah kampus dengan lebih mudah."
      description="Pantau data sampah, verifikasi setoran, dan kumpulkan poin dari satu tempat."
      points={POINTS}
    >
      <div className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Selamat datang</h1>
        <p className="mt-1 text-sm text-stone-600">Masuk ke akunmu untuk melanjutkan.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <FormAlert>{error}</FormAlert>}

        <TextField
          id="identifier"
          label="Email atau username"
          icon={User}
          type="text"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
          autoComplete="username"
          autoFocus
          placeholder="Masukkan email atau username"
        />

        <PasswordField
          id="password"
          label="Kata sandi"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
        />

        <Checkbox id="remember" checked={remember} onChange={setRemember}>
          Ingat saya di perangkat ini
        </Checkbox>

        <SubmitButton loading={loading}>Masuk</SubmitButton>
      </form>

      <p className="mt-5 text-center text-sm text-stone-600">
        Belum punya akun?{" "}
        <Link
          to="/register"
          className="font-semibold text-emerald-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
          Daftar sekarang
        </Link>
      </p>
    </AuthLayout>
  );
}