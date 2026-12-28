"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";

const font = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

interface FormState {
  email: string;
  password: string;
}

type Role = "wholesaler" | "supplier";

interface LoginResponse {
  message: string;
  user?: { role: Role };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:7000";

// Where each role lands after a successful login.
const DASHBOARD_BY_ROLE: Record<Role, string> = {
  wholesaler: "/wholesaler/dashboard",
  supplier: "/supplier/dashboard",
};

const inputClass =
  "w-full rounded-lg border-[1.5px] border-[#e4dccb] bg-white px-3.5 py-2.5 font-normal text-[#1d2433] focus:border-[#1d2433] focus:outline-none focus:ring-4 focus:ring-[#f4b223]/60";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim();

    if (!email || !form.password) {
      setError("Enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      // Adjust this path to match your Express route for loginUser.
      const res = await fetch(`${API_URL}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Required so the browser stores the "token" cookie set by the server.
        credentials: "include",
        body: JSON.stringify({ email, password: form.password }),
      });

      const data: LoginResponse = await res.json().catch(() => ({
        message: "Unexpected response from the server.",
      }));

      if (!res.ok) {
        setError(data.message || "Login failed. Try again.");
        return;
      }

      const role = data.user?.role;
      if (!role || !(role in DASHBOARD_BY_ROLE)) {
        setError("Logged in, but your account role is missing. Contact support.");
        return;
      }

      router.push(DASHBOARD_BY_ROLE[role]);
      router.refresh();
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
          Welcome back.
        </p>
      </aside>

      <section className="flex items-center justify-center px-5 py-8">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex w-full max-w-md flex-col gap-4"
        >
          <h1 className="mb-1 text-3xl font-bold tracking-tight">Log in to your account</h1>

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
                autoComplete="current-password"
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
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#f4b223] px-4 py-3.5 font-bold text-[#1d2433] hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1d2433]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in…" : "Log in"}
          </button>

          <p className="m-0 text-center text-sm">
            New to eazy-buzy?{" "}
            <Link href="/register" className="font-bold underline">
              Create an account
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}