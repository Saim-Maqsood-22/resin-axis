import { Suspense } from "react";
import { cookies } from "next/headers";
import { getProducts } from "@/lib/sanity";
import { WHATSAPP_NUMBER } from "@/data/site";
import { AddProductButton } from "@/components/AddProductButton";
import { ProductActions } from "@/components/ProductActions";
import { StudioAuthButton } from "@/components/StudioAuthButton";

async function StudioHeaderControls() {
  const cookieStore = await cookies();
  const isAdmin =
    Boolean(process.env.STUDIO_PASSCODE) &&
    cookieStore.get("resin_studio_admin")?.value === process.env.STUDIO_PASSCODE;

  if (!isAdmin) return null;

  return (
    <div className="flex items-center gap-5">
      <StudioAuthButton isAdmin={true} />
      <AddProductButton />
    </div>
  );
}

async function StudioFooterAuth() {
  const cookieStore = await cookies();
  const isAdmin =
    Boolean(process.env.STUDIO_PASSCODE) &&
    cookieStore.get("resin_studio_admin")?.value === process.env.STUDIO_PASSCODE;

  if (isAdmin) return null;

  return (
    <div className="mt-16 flex justify-end border-t border-white/10 pt-6">
      <StudioAuthButton isAdmin={false} />
    </div>
  );
}

async function ProductGrid({ isAdmin }: { isAdmin: boolean }) {
  const products = await getProducts();
  const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");

  if (products.length === 0) {
    return (
      <p className="mt-12 text-sm text-muted">
        No pieces published yet.
        {isAdmin && (
          <>
            {" "}
            Click <span className="text-ink">+ Add Product</span> to add your
            first piece.
          </>
        )}
      </p>
    );
  }

  return (
    <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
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

              {isAdmin && <ProductActions product={item} />}
            </div>
          </article>
        );
      })}
    </div>
  );
}

async function ProductsCatalog() {
  const cookieStore = await cookies();
  const isAdmin =
    Boolean(process.env.STUDIO_PASSCODE) &&
    cookieStore.get("resin_studio_admin")?.value === process.env.STUDIO_PASSCODE;

  return <ProductGrid isAdmin={isAdmin} />;
}

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 md:py-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-amber-resin sm:text-xs">
            Collection
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:mt-3 sm:text-5xl md:text-6xl">
            Products
          </h1>
        </div>

        <Suspense fallback={null}>
          <StudioHeaderControls />
        </Suspense>
      </div>

      <Suspense fallback={<p className="mt-12 text-sm text-muted">Loading pieces...</p>}>
        <ProductsCatalog />
      </Suspense>

      <Suspense fallback={null}>
        <StudioFooterAuth />
      </Suspense>
    </div>
  );
}