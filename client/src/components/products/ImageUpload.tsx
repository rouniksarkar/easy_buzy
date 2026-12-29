"use client";
import { useState } from "react";
import { api } from "@/src/lib/api/client";

export default function ImageUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [status, setStatus] = useState("");
  const upload = async (file?: File) => {
    if (!file) return;
    setStatus("Uploading…");
    try {
      const auth = await api("/api/imageKit/upload-auth");
      const form = new FormData();
      Object.entries({ file, fileName: file.name, publicKey: auth.publicKey, signature: auth.signature,
        token: auth.token, expire: String(auth.expire) }).forEach(([k, v]) => form.append(k, v as string | Blob));
      const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error();
      onChange((await res.json()).url);
      setStatus("");
    } catch {
      setStatus("Upload failed. Try again.");
    }
  };
  return (
    <label className="flex flex-col gap-1">Photo
      <input type="file" accept="image/*" onChange={(e) => upload(e.target.files?.[0])} />
      {status && <span role="status">{status}</span>}
      {value && <img src={value} alt="Product preview" className="h-32 w-32 rounded-lg object-cover" />}
    </label>
  );
}