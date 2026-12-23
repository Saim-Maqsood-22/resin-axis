// app/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { getFeaturedProducts } from "@/lib/sanity";
import { WHATSAPP_NUMBER } from "@/data/site";

async function FeaturedProductsSection() {
  const featured = await getFeaturedProducts();
  const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");

  if (featured.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-amber-resin sm:text-xs">
            Selected Works
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
            Featured Pieces
          </h2>
        </div>
        <Link
          href="/products"
          className="text-xs tracking-[0.18em] uppercase text-muted transition hover:text-ink"
        >
          View All
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
        {featured.map((item) => {
          const itemUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
            `Hello Resin Axis, I am interested in the ${item.title}.`
          )}`;

          return (
            <article key={item._id} className="group">
              <div className="aspect-[4/5] overflow-hidden rounded-xl bg-surface">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>

              <div className="mt-4 border-b border-white/10 pb-4">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-xl">{item.title}</h3>
                  <a
                    href={itemUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs tracking-[0.14em] uppercase text-amber-resin hover:underline"
                  >
                    Inquire
                  </a>
                </div>

                <p className="mt-1.5 text-xs tracking-[0.12em] uppercase text-muted">
                  {item.category}
                  {item.price ? ` · ${item.price}` : ""}
                </p>

                {item.dimensions && (
                  <p className="mt-1 text-xs text-muted">{item.dimensions}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* Keep your existing hero / editorial sections above */}
      <Suspense
        fallback={
          <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <p className="text-xs tracking-[0.2em] uppercase text-muted">
              Loading featured pieces...
            </p>
          </section>
        }
      >
        <FeaturedProductsSection />
      </Suspense>
    </div>
  );
}