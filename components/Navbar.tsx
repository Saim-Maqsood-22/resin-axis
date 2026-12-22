"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WHATSAPP_URL } from "@/data/site";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "Products" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="font-serif text-2xl tracking-[0.2em] uppercase text-ink"
        >
          Resin Axis
        </Link>

        <nav className="flex items-center gap-7 text-xs tracking-[0.18em] uppercase">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors ${
                  isActive ? "text-amber-resin" : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted transition-colors hover:text-amber-resin"
          >
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}