"use client";
import { useState, type FormEvent } from "react";
import ImageUpload from "@/src/components/products/ImageUpload";
import { useApi } from "@/src/hooks/useApi";
import { api } from "@/src/lib/api/client";

type Me = { _id: string; username: string; email: string; role: string; avatar?: string;
  fullName?: string; organisation?: string; phone?: string; address?: string };
const box = "rounded-lg border border-[#dbe1ea] bg-white px-3 py-2 font-normal";
const FIELDS = [["fullName", "Full name"], ["organisation", "Business name"], ["phone", "Phone"], ["address", "Address"]] as const;

function ProfileForm({ user }: { user: Me }) {
  const [avatar, setAvatar] = useState(user.avatar ?? "");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await api(`/api/auth/profile/${user._id}`, "PUT", { ...Object.fromEntries(new FormData(e.currentTarget)), avatar });
      setMessage("Profile saved.");
    } catch (err) {
      setMessage((err as Error).message);
    }
    setSaving(false);
  };
  return (
    <form onSubmit={submit} className="flex max-w-xl flex-col gap-3 text-sm font-semibold">
      <p className="font-normal">{user.username}, {user.email} ({user.role})</p>
      {FIELDS.map(([key, label]) => (
        <label key={key} className="flex flex-col gap-1">{label}
          <input name={key} defaultValue={user[key]} className={box} />
        </label>
      ))}
      <ImageUpload value={avatar} onChange={setAvatar} />
      {message && <p role="status">{message}</p>}
      <button disabled={saving} className="rounded-lg bg-[#14213d] py-3 font-bold text-white disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

export default function Profile() {
  const { data, error, loading } = useApi<{ user: Me }>("/api/auth/me");
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Profile</h1>
      {data ? <ProfileForm user={data.user} /> : <p>{loading ? "Loading…" : error}</p>}
    </>
  );
}