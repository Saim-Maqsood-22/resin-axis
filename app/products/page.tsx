// app/products/page.tsx
import { getProducts } from "@/lib/sanity";
import { WHATSAPP_NUMBER } from "@/data/site";
import { AddProductButton } from "@/components/AddProductButton";
import { ProductActions } from "@/components/ProductActions";

export default async function ProductsPage() {
  const products = await getProducts();
  const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");

  return (
    <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.28em] uppercase text-amber-resin">
            Collection
          </p>
          <h1 className="mt-3 font-serif text-4xl md:text-6xl">Products</h1>
        </div>
        <AddProductButton />
      </div>

      {products.length === 0 ? (
        <p className="mt-14 text-sm text-muted">
          No pieces published yet. Click{" "}
          <span className="text-ink">+ Add Product</span> to add your first
          piece.
        </p>
      ) : (
        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((item) => {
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
                    <h2 className="font-serif text-xl">{item.title}</h2>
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

                  <ProductActions product={item} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}