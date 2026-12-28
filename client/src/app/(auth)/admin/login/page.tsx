"use client";
import { useState, type FormEvent } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:7000";
const input = "rounded-lg border border-[#dbe1ea] px-3 py-2.5 font-normal";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.user.role === "admin") {
        window.location.replace("/admin");
        return;
      }
      // not an admin: remove the cookie that was just set
      if (res.ok) await fetch(`${API_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
      setError("Invalid admin email or password.");
    } catch {
      setError("Can't reach the server. Try again.");
    }
    setLoading(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d1527] p-5">
      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4 rounded-xl border-t-4 border-[#c9953c] bg-white p-8 text-[#14213d]">
        <h1 className="text-2xl font-bold">Admin login</h1>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Email
          <input name="email" type="email" required className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Password
          <input name="password" type="password" required className={input} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={loading} className="rounded-lg bg-[#14213d] py-3 font-bold text-white disabled:opacity-60">
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
    </main>
  );
}