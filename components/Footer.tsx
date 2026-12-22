import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-obsidian">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-xs tracking-[0.16em] uppercase text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>© {new Date().getFullYear()} Resin Axis. All rights reserved.</p>
        <div className="flex flex-wrap gap-6">
          <Link href="/products" className="transition hover:text-ink">
            Products
          </Link>
          <Link href="/about" className="transition hover:text-ink">
            About
          </Link>
          <Link href="/contact" className="transition hover:text-ink">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}