import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About | eazy-buzy" };

const ORDER = [
  ["The wholesaler asks", "Pick products from a supplier, add them to the cart and send one purchase request."],
  ["The supplier answers", "The supplier accepts or rejects the request, and the wholesaler is notified."],
  ["The wholesaler pays", "Paying for an accepted request turns it into an order."],
  ["The goods move", "The supplier marks the order shipped, then delivered."],
];

export default function AboutPage() {
  return (
    <main className="bg-white text-[#14213d]">
      <section className="bg-[#0d1527] px-6 py-16 text-white md:py-24">
        <div className="mx-auto max-w-4xl">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight md:text-5xl">
            Bulk trade between suppliers and wholesalers, kept in one place
          </h1>
          <p className="mt-6 max-w-xl text-lg text-[#b9c2d3]">
            eazy-buzy replaces scattered calls and paper notes with a shared record of every request and order.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <h2 className="text-2xl font-bold md:text-3xl">How an order travels</h2>
        <ol className="mt-8 border-l-2 border-[#c9953c]">
          {ORDER.map(([title, text], i) => (
            <li key={title} className="relative pb-8 pl-10 last:pb-0">
              <span className="absolute -left-4.25 flex h-8 w-8 items-center justify-center rounded-full bg-[#14213d] text-sm font-bold text-white">
                {i + 1}
              </span>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-1 max-w-lg text-[#4a5568]">{text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-wrap gap-3 border-t border-[#dbe1ea] pt-8">
          <Link href="/register" className="rounded-lg bg-[#14213d] px-6 py-3 font-semibold text-white hover:bg-[#1f3260]">
            Register your business
          </Link>
          <Link href="/contact" className="rounded-lg border border-[#14213d] px-6 py-3 font-semibold hover:bg-[#f3f5f9]">
            Ask us a question
          </Link>
        </div>
      </section>
    </main>
  );
}