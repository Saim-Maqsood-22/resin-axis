// app/page.tsx
import Link from "next/link";
import { getProducts } from "@/lib/sanity";
import { WHATSAPP_URL } from "@/data/site";

export default async function HomePage() {
  const products = await getProducts();
  const featured = products.filter((p) => p.featured).slice(0, 3);
  const displayItems = featured.length > 0 ? featured : products.slice(0, 3);

  return (
    <div>
      {/* Minimal Editorial Hero */}
      <section className="mx-auto max-w-6xl px-6 py-28 md:py-36">
        <p className="text-xs tracking-[0.28em] uppercase text-amber-resin">
          Handcrafted Resin Art
        </p>
        <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[1.06] md:text-7xl">
          Sculpted resin forms made for quiet spaces.
        </h1>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
          Small-batch bowls, tiered serving stands, wall clocks, and sculptural
          candle holders crafted to anchor refined interiors.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <Link
            href="/products"
            className="rounded-full bg-amber-resin px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition hover:opacity-90"
          >
            View Products
          </Link>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs tracking-[0.2em] uppercase text-ink underline-offset-8 hover:underline"
          >
            Message on WhatsApp
          </a>
        </div>
      </section>

      {/* Selected Works (from Sanity) */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-3xl md:text-4xl">Selected Works</h2>
            <Link
              href="/products"
              className="text-xs tracking-[0.2em] uppercase text-muted transition hover:text-amber-resin"
            >
              See All →
            </Link>
          </div>

          {displayItems.length === 0 ? (
            <p className="mt-10 text-sm text-muted">
              No pieces published yet. Add products in Sanity Studio to display
              them here.
            </p>
          ) : (
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {displayItems.map((item) => (
                <Link key={item._id} href="/products" className="group">
                  <div className="aspect-[4/5] overflow-hidden rounded-xl bg-surface">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-xl">{item.title}</h3>
                    {item.price && (
                      <span className="shrink-0 text-sm text-amber-resin">
                        {item.price}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs tracking-[0.14em] uppercase text-muted">
                    {item.category}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}