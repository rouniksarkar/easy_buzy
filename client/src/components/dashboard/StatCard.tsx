export default function StatCard({ label, value }: { label: string; value?: string | number }) {
  return (
    <div className="rounded-xl border-l-4 border-[#c9953c] bg-white p-5">
      <p className="text-sm text-[#4a5568]">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value ?? "…"}</p>
    </div>
  );
}