import { WHATSAPP_URL } from "@/data/site";

export default function ContactPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-xs tracking-[0.28em] uppercase text-amber-resin">
        Contact
      </p>
      <h1 className="mt-4 font-serif text-4xl md:text-6xl">
        Message us on WhatsApp
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
        For availability, pricing, or custom resin commissions, reach the studio
        directly on WhatsApp.
      </p>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 rounded-full bg-amber-resin px-8 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition hover:opacity-90"
      >
        Chat on WhatsApp
      </a>
    </div>
  );
}