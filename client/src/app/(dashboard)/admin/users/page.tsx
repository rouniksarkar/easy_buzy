"use client";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi } from "@/src/hooks/useApi";

type User = { _id: string; username: string; email: string; role: string; profileStatus: string };

export default function AdminUsers() {
  const { data, error, loading, run } = useApi<{ profiles: User[] }>("/api/auth/profile");
  const rows = (data?.profiles ?? []).map((u) => {
    const action = u.profileStatus === "suspended" ? "activate" : "suspend";
    return { key: u._id, cells: [u.username, u.email, u.role, u.profileStatus,
      u.role !== "admin" && (
        <button className={btn} onClick={() => confirm(`${action} ${u.username}?`) && run(`/api/auth/${u._id}/${action}`, "PUT")}>
          {action}
        </button>
      )] };
  });
  return <DataTable title="Users" head={["Username", "Email", "Role", "Status", "Action"]} rows={rows} loading={loading} error={error} />;
}