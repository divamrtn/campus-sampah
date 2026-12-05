import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { CircleAlert, Eye, EyeOff, Loader2, type LucideIcon } from "lucide-react";

/* --------------------------------- Kolom isian ---------------------------- */

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
  /** Elemen di sisi kanan kolom, mis. tombol lihat password. */
  right?: ReactNode;
}

export const TextField = ({
  id,
  label,
  icon: Icon,
  error,
  hint,
  right,
  className = "",
  ...props
}: TextFieldProps) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-800">
      {label}
    </label>
    <div className="relative">
      <Icon
        className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-stone-400"
        aria-hidden="true"
      />
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`h-12 w-full rounded-xl border bg-white pl-11 text-sm text-stone-900 shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-4 ${
          right ? "pr-12" : "pr-4"
        } ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
            : "border-stone-300 hover:border-stone-400 focus:border-emerald-700 focus:ring-emerald-700/15"
        } ${className}`}
        {...props}
      />
      {right && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{right}</div>}
    </div>
    {error ? (
      <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1 text-xs text-red-700">
        <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {error}
      </p>
    ) : (
      hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-stone-500">
          {hint}
        </p>
      )
    )}
  </div>
);

/* ------------------------------- Kolom password --------------------------- */

type PasswordFieldProps = Omit<TextFieldProps, "type" | "right">;

export const PasswordField = (props: PasswordFieldProps) => {
  const [show, setShow] = useState(false);
  return (
    <TextField
      {...props}
      type={show ? "text" : "password"}
      right={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          aria-pressed={show}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
        >
          {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      }
    />
  );
};

/* ---------------------------------- Tombol -------------------------------- */

export const SubmitButton = ({
  loading,
  children,
  loadingText = "Memproses...",
}: {
  loading: boolean;
  children: ReactNode;
  loadingText?: string;
}) => (
  <button
    type="submit"
    disabled={loading}
    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
  >
    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
    {loading ? loadingText : children}
  </button>
);

/* ----------------------------- Pesan kesalahan ---------------------------- */

export const FormAlert = ({ children }: { children: ReactNode }) => (
  <div
    role="alert"
    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
  >
    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
    <p>{children}</p>
  </div>
);

/* -------------------------- Kotak centang bergaya ------------------------- */

export const Checkbox = ({
  id,
  checked,
  onChange,
  children,
  ...rest
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
} & Pick<InputHTMLAttributes<HTMLInputElement>, "aria-invalid" | "aria-describedby">) => (
  <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm text-stone-700">
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 h-4 w-4 shrink-0 rounded border-stone-300 accent-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
      {...rest}
    />
    <span>{children}</span>
  </label>
);