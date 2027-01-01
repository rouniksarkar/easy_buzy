import { money } from "@/src/lib/api/client";
import { priceOf, type Product } from "@/src/types/wholesale";

export default function Price({ p }: { p: Product }) {
  const now = priceOf(p);
  if (now === p.price) return <>{money(p.price)}</>;
  return (
    <>
      <s className="mr-2 text-sm font-normal text-[#6b7a90]">{money(p.price)}</s>
      <span className="text-green-700">{money(now)}</span>
      <span className="ml-2 text-xs font-normal">until {new Date(p.offer!.endsAt).toLocaleDateString("en-IN")}</span>
    </>
  );
}