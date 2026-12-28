"use client";

import { useState } from "react";
import { http } from "@/src/lib/api/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:7000";

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
  setLoading(true);
  setError("");
  try {
    await http.post("/api/auth/logout");
    window.location.replace(window.location.pathname.startsWith("/admin") ? "/admin/login" : "/login");
  } catch (e) {
    setError((e as Error).message);
    setLoading(false);
  }
};

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="w-full rounded-lg border border-[#c9953c] px-4 py-2.5 font-semibold text-white hover:bg-[#c9953c] hover:text-[#0d1527] disabled:opacity-60"
      >
        {loading ? "Logging out…" : "Log out"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}