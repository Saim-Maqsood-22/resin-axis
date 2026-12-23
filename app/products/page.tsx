// app/products/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { getProducts } from "@/lib/sanity";
import { WHATSAPP_NUMBER } from "@/data/site";
import { ProductsGrid } from "@/components/ProductsGrid";
import { StudioAuthButton } from "@/components/StudioAuthButton";

async function ProductsContent() {
  const cookieStore = await cookies();
  const isAdmin =
    Boolean(process.env.STUDIO_PASSCODE) &&
    cookieStore.get("resin_studio_admin")?.value === process.env.STUDIO_PASSCODE;

  const products = await getProducts();

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-amber-resin sm:text-xs">
            Collection
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:mt-3 sm:text-5xl md:text-6xl">
            Products
          </h1>
        </div>

        {isAdmin && <StudioAuthButton isAdmin={true} />}
      </div>

      <div className="mt-10 sm:mt-14">
        <ProductsGrid
          initialProducts={products}
          whatsappNumber={WHATSAPP_NUMBER}
          isAdmin={isAdmin}
        />
      </div>

      {!isAdmin && (
        <div className="mt-16 flex justify-end border-t border-white/10 pt-6">
          <StudioAuthButton isAdmin={false} />
        </div>
      )}
    </>
  );
}

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 md:py-24">
      <Suspense
        fallback={
          <div>
            <p className="text-[11px] tracking-[0.28em] uppercase text-amber-resin sm:text-xs">
              Collection
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:mt-3 sm:text-5xl md:text-6xl">
              Products
            </h1>
            <p className="mt-10 text-xs tracking-[0.2em] uppercase text-muted">
              Loading collection...
            </p>
          </div>
        }
      >
        <ProductsContent />
      </Suspense>
    </div>
  );
}