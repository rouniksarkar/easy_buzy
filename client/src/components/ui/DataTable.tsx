import type { ReactNode } from "react";

type Props = {
  title: string;
  head: string[];
  rows: { key: string; cells: ReactNode[] }[];
  loading: boolean;
  error: string;
};

export const btn = "mr-2 rounded-md border border-[#14213d] px-3 py-1 text-sm font-semibold hover:bg-[#14213d] hover:text-white";

export default function DataTable({ title, head, rows, loading, error }: Props) {
  return (
    <section>
      <h1 className="mb-4 text-3xl font-bold">{title}</h1>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      <div className="overflow-x-auto rounded-xl border border-[#dbe1ea] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#14213d] text-white">
            <tr>{head.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t border-[#dbe1ea]">
                {r.cells.map((c, i) => <td key={i} className="px-4 py-3">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-4">{loading ? "Loading…" : "Nothing here yet."}</p>}
      </div>
    </section>
  );
}