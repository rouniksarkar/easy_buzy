"use client";
import { useState, type FormEvent } from "react";
import { api } from "@/src/lib/api/client";

const EMPTY = { name: "", mobile: "", email: "", query: "" };
const field = "mt-1 w-full rounded-lg border border-[#dbe1ea] bg-white px-3 py-2.5 focus:border-[#2f5bd8] focus:outline-2 focus:outline-[#2f5bd8]";

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const bind = (key: keyof typeof EMPTY) => ({
    name: key,
    value: values[key],
    className: field,
    onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value })),
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!values.name.trim() || !values.query.trim()) {
      setError("Enter your name and your question.");
      return;
    }
    setSending(true);
    try {
      await api("/api/contact", "POST", values);
      setValues(EMPTY);
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-xl border border-[#b6e0c7] bg-[#e6f5ec] p-6">
        <p className="font-bold text-[#1f7a48]">Your question has been sent.</p>
        <button type="button" onClick={() => setSent(false)} className="mt-3 font-semibold underline">
          Send another question
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block font-semibold">
        Name
        <input {...bind("name")} required autoComplete="name" />
      </label>
      <label className="block font-semibold">
        Mobile number
        <input {...bind("mobile")} required type="tel" autoComplete="tel" pattern="\+?[0-9 \-]{10,15}" title="10 to 15 digits, with an optional + at the start" />
      </label>
      <label className="block font-semibold">
        Email (optional)
        <input {...bind("email")} type="email" autoComplete="email" />
      </label>
      <label className="block font-semibold">
        Your question
        <textarea {...bind("query")} required rows={5} />
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button type="submit" disabled={sending} className="rounded-lg bg-[#14213d] px-6 py-3 font-semibold text-white hover:bg-[#1f3260] disabled:opacity-60">
        {sending ? "Sending…" : "Send question"}
      </button>
    </form>
  );
}