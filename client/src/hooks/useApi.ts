"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/src/lib/api/client";

// emptyStatus: your backend sends 404 or 400 when a list is empty
export function useApi<T>(path: string, emptyStatus?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setData(await api(path));
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === emptyStatus) setData(null);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path, emptyStatus]);

  useEffect(() => { load(); }, [load]);

  const run = async (url: string, method: string, body?: object) => {
    setError("");
    try {
      await api(url, method, body);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return { data, error, loading, run, load };
}

export function useNames() {
  const { data } = useApi<{ profiles: { _id: string; username: string }[] }>("/api/auth/profile");
  return (id?: string) => {
    if (!id) return "Unknown";
    return data?.profiles?.find((p) => p._id === id)?.username ?? id.slice(-6);
  };
}