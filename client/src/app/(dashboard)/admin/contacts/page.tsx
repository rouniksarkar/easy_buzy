"use client";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/src/lib/api/client";
import DataTable, { btn } from "@/src/components/ui/DataTable";

type Contact = {
  _id: string;
  name: string;
  mobile: string;
  email?: string;
  query: string;
  status: "Pending" | "Replied";
  createdAt: string;
};
type Result = { data: Contact[]; totalRecords: number; totalPages: number };

const LIMIT = 10;
const input = "rounded-lg border border-[#dbe1ea] bg-white px-3 py-2 text-sm";

export default function AdminContactsPage() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0); // bump to reload after a save
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Contact | null>(null);
  const [saving, setSaving] = useState(false);

  // wait until typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(text.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    let stale = false; // ignore a slow reply to an older search
    const params = new URLSearchParams({ search, status });
    setLoading(true);
    api(`/api/contact/${page}/${LIMIT}?${params}`)
      .then((res: Result) => {
        if (stale) return;
        // the last row of a page can disappear after a status change
        if (page > 1 && res.data.length === 0) setPage(Math.max(res.totalPages, 1));
        setResult(res);
        setError("");
      })
      .catch((e: Error) => {
        if (stale) return;
        setResult(null);
        setError(e.message);
      })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [page, search, status, version]);

  async function update(id: string, body: Partial<Contact>) {
    setSaving(true);
    setError("");
    try {
      await api(`/api/contact/${id}`, "PATCH", body);
      setEditing(null);
      setVersion((v) => v + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const { _id, name, mobile, email, query, status } = editing;
    update(_id, { name, mobile, email, query, status });
  }

  const change = (key: keyof Contact, value: string) =>
    setEditing((c) => (c ? { ...c, [key]: value } : c));

  const totalPages = Math.max(result?.totalPages ?? 1, 1);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input type="search" aria-label="Search contacts" placeholder="Search name, mobile, email or question"
          value={text} onChange={(e) => setText(e.target.value)} className={`${input} w-full max-w-sm`} />
        <select aria-label="Filter by status" value={status} className={input}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Replied">Replied</option>
        </select>
      </div>

      {editing && (
        <form onSubmit={save} className="mb-4 grid gap-3 rounded-xl border border-[#c9953c] bg-white p-4 md:grid-cols-2">
          <input aria-label="Name" required value={editing.name} onChange={(e) => change("name", e.target.value)} className={input} />
          <input aria-label="Mobile" required value={editing.mobile} onChange={(e) => change("mobile", e.target.value)} className={input} />
          <input aria-label="Email" type="email" placeholder="Email" value={editing.email ?? ""} onChange={(e) => change("email", e.target.value)} className={input} />
          <select aria-label="Status" value={editing.status} onChange={(e) => change("status", e.target.value)} className={input}>
            <option value="Pending">Pending</option>
            <option value="Replied">Replied</option>
          </select>
          <textarea aria-label="Question" required rows={4} value={editing.query} onChange={(e) => change("query", e.target.value)} className={`${input} md:col-span-2`} />
          <div>
            <button type="submit" disabled={saving} className={btn}>{saving ? "Saving…" : "Save changes"}</button>
            <button type="button" onClick={() => setEditing(null)} className={btn}>Cancel</button>
          </div>
        </form>
      )}

      <DataTable
        title="Contact queries"
        head={["Name", "Contact", "Question", "Received", "Status", "Actions"]}
        loading={loading}
        error={error}
        rows={(result?.data ?? []).map((c) => ({
          key: c._id,
          cells: [
            c.name,
            <div key="contact">
              <a href={`tel:${c.mobile}`} className="underline">{c.mobile}</a>
              {c.email && <a href={`mailto:${c.email}`} className="block underline">{c.email}</a>}
            </div>,
            <p key="query" className="min-w-48 max-w-sm whitespace-pre-wrap wrap-break-word">{c.query}</p>,
            new Date(c.createdAt).toLocaleDateString("en-IN"),
            c.status,
            <div key="actions" className="whitespace-nowrap">
              <button type="button" className={btn} onClick={() => setEditing(c)}>Edit</button>
              <button type="button" className={btn} disabled={saving}
                onClick={() => update(c._id, { status: c.status === "Pending" ? "Replied" : "Pending" })}>
                {c.status === "Pending" ? "Mark replied" : "Mark pending"}
              </button>
            </div>,
          ],
        }))}
      />

      <div className="mt-4 flex items-center gap-3 text-sm">
        <button type="button" className={`${btn} disabled:opacity-40`} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {totalPages} ({result?.totalRecords ?? 0} queries)</span>
        <button type="button" className={`${btn} disabled:opacity-40`} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}