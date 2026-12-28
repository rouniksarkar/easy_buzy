"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";

const font = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

// The `value` is sent to the backend as `role`, so it must match what your User model expects.
const ROLES = [
  { value: "wholesaler", label: "Wholesaler", hint: "Buy goods in bulk" },
  { value: "supplier", label: "Supplier", hint: "Supply goods to wholesalers" },
] as const;

type Role = (typeof ROLES)[number]["value"];

interface FormState {
  username: string;
  email: string;
  password: string;
  role: Role;
}

interface RegisterResponse {
  message: string;
  user?: { _id: string; username: string; email: string; role: Role };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:7000";

const inputClass =
  "w-full rounded-lg border-[1.5px] border-[#e4dccb] bg-white px-3.5 py-2.5 font-normal text-[#1d2433] focus:border-[#1d2433] focus:outline-none focus:ring-4 focus:ring-[#f4b223]/60";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    username: "",
    email: "",
    password: "",
    role: ROLES[0].value,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const username = form.username.trim();
    const email = form.email.trim();

    if (!username || !email || !form.password || !form.role) {
      setError("All fields are required.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      // Adjust this path to match your Express route for registerUser.
      const res = await fetch(`${API_URL}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, username, email }),
      });

      const data: RegisterResponse = await res.json().catch(() => ({
        message: "Unexpected response from the server.",
      }));

      if (!res.ok) {
        setError(data.message || "Registration failed. Try again.");
        return;
      }

      setSuccess(data.message || "Account created.");
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setError("Can't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className={`${font.className} grid min-h-screen grid-cols-1 bg-[#fffaf0] text-[#1d2433] md:grid-cols-[5fr_7fr]`}
    >
      <aside className="flex flex-col justify-between gap-4 bg-[#f4b223] p-6 md:p-12">
        <span className="text-3xl font-extrabold tracking-tight">eazy-buzy</span>
        <p className="m-0 max-w-none text-4xl font-extrabold leading-[0.98] tracking-tighter md:max-w-[9ch] md:text-7xl">
          Buy it. Sell it. Done.
        </p>
      </aside>

      <section className="flex items-center justify-center px-5 py-8">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex w-full max-w-md flex-col gap-4"
        >
          <h1 className="mb-1 text-3xl font-bold tracking-tight">Create your account</h1>

          <fieldset className="grid grid-cols-2 gap-3 border-0 p-0">
            <legend className="mb-2 p-0 text-sm font-semibold">I want to join as a</legend>
            {ROLES.map((r) => (
              <label
                key={r.value}
                className={`relative flex cursor-pointer flex-col gap-0.5 rounded-xl border-[1.5px] px-4 py-3 focus-within:ring-4 focus-within:ring-[#f4b223]/60 ${
                  form.role === r.value
                    ? "border-[#1d2433] bg-[#1d2433] text-[#fffaf0]"
                    : "border-[#e4dccb] bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={form.role === r.value}
                  onChange={handleChange}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="font-bold">{r.label}</span>
                <span className="text-[0.82rem] opacity-75">{r.hint}</span>
              </label>
            ))}
          </fieldset>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Username
            <input
              name="username"
              type="text"
              autoComplete="username"
              value={form.username}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Password
            <div className="flex gap-2">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                required
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
                className="rounded-lg border-[1.5px] border-[#e4dccb] px-3.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4b223]/60"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <div aria-live="polite">
            {error && (
              <p className="m-0 rounded-lg bg-[#fdecea] px-3.5 py-2.5 text-sm text-[#b3261e]">
                {error}
              </p>
            )}
            {success && (
              <p className="m-0 rounded-lg bg-[#e6f4ec] px-3.5 py-2.5 text-sm text-[#1e6b43]">
                {success} Redirecting to login…
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#f4b223] px-4 py-3.5 font-bold text-[#1d2433] hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1d2433]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>

          <p className="m-0 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-bold underline">
              Log in
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}