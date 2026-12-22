// components/Footer.tsx
import Link from "next/link";
import { WHATSAPP_URL } from "@/data/site";

export function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-xs tracking-[0.16em] uppercase text-muted sm:flex-row">
        <span>© 2026 Resin Axis</span>
        <div className="flex gap-6">
          <Link href="/about" className="hover:text-ink transition-colors">
            About
          </Link>
          <Link href="/products" className="hover:text-ink transition-colors">
            Products
          </Link>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-amber-resin transition-colors"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}