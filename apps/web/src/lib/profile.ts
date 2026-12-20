import { useEffect, useState } from "react";
import { getUser, type AuthUser } from "./session";

const USER_KEY = "auth_user";
const EVENT = "auth-user-updated";

/**
 * Simpan perubahan data user di penyimpanan yang sedang dipakai
 * (localStorage kalau "Ingat saya", kalau tidak sessionStorage),
 * lalu beri tahu komponen yang menampilkan nama user.
 */
export function updateStoredUser(patch: Partial<Pick<AuthUser, "name">>): void {
  const current = getUser();
  if (!current) return;
  const next: AuthUser = { ...current, ...patch };
  try {
    const storage = localStorage.getItem(USER_KEY) !== null ? localStorage : sessionStorage;
    storage.setItem(USER_KEY, JSON.stringify(next));
  } catch {
    /* penyimpanan tidak tersedia, abaikan */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Data user yang login, otomatis diperbarui saat nama diganti (juga dari tab lain). */
export function useSessionUser(): AuthUser | null {
  const [user, setUser] = useState<AuthUser | null>(getUser);

  useEffect(() => {
    const sync = () => setUser(getUser());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return user;
}