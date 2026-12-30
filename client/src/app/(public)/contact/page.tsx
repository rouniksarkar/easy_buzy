import type { Metadata } from "next";
import ContactForm from "@/src/components/contact/ContactForm";

export const metadata: Metadata = { title: "Contact | eazy-buzy" };

export default function ContactPage() {
  return (
    <main className="flex-1 bg-[#f5f7fa] px-6 py-16 text-[#14213d]">
      <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-[1fr_1.2fr]">
        <div>
          <h1 className="text-4xl font-bold">Contact us</h1>
          <p className="mt-4 text-[#4a5568]">
            Ask about registering, listing products or an order. Leave your mobile number so we can reach you.
          </p>
        </div>
        <ContactForm />
      </div>
    </main>
  );
}