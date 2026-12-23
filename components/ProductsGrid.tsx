// components/ProductsGrid.tsx
"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  addProductAction,
  deleteProductAction,
  updateProductAction,
} from "@/app/products/action";
import type { Product } from "@/lib/sanity";

type OptimisticAction =
  | { type: "add"; product: Product }
  | { type: "update"; product: Product }
  | { type: "delete"; id: string };

export function ProductsGrid({
  initialProducts,
  whatsappNumber,
  isAdmin,
}: {
  initialProducts: Product[];
  whatsappNumber: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [optimisticProducts, applyOptimistic] = useOptimistic(
    initialProducts,
    (state: Product[], action: OptimisticAction) => {
      switch (action.type) {
        case "add":
          return [action.product, ...state];
        case "update":
          return state.map((p) =>
            p._id === action.product._id ? action.product : p
          );
        case "delete":
          return state.filter((p) => p._id !== action.id);
      }
    }
  );

  const cleanNumber = whatsappNumber.replace(/\D/g, "");

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get("image") as File | null;
    const previewUrl =
      file && file.size > 0 ? URL.createObjectURL(file) : "/placeholder.png";

    const tempProduct: Product = {
      _id: `temp-${Date.now()}`,
      title: String(formData.get("title") ?? "").trim(),
      category: String(formData.get("category") ?? "").trim(),
      price: String(formData.get("price") ?? "").trim() || undefined,
      dimensions: String(formData.get("dimensions") ?? "").trim() || undefined,
      featured: formData.get("featured") === "on",
      imageUrl: previewUrl,
    };

    setAddOpen(false);
    startTransition(async () => {
      applyOptimistic({ type: "add", product: tempProduct });
      const res = await addProductAction(formData);
      if (res?.error) {
        setError(res.error);
        router.refresh();
        return;
      }
      form.reset();
      router.refresh();
    });
  }

  function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("id", editing._id);
    const file = formData.get("image") as File | null;
    const nextImageUrl =
      file && file.size > 0 ? URL.createObjectURL(file) : editing.imageUrl;

    const nextProduct: Product = {
      ...editing,
      title: String(formData.get("title") ?? "").trim(),
      category: String(formData.get("category") ?? "").trim(),
      price: String(formData.get("price") ?? "").trim() || undefined,
      dimensions: String(formData.get("dimensions") ?? "").trim() || undefined,
      featured: formData.get("featured") === "on",
      imageUrl: nextImageUrl,
    };

    setEditing(null);
    startTransition(async () => {
      applyOptimistic({ type: "update", product: nextProduct });
      const res = await updateProductAction(formData);
      if (res?.error) {
        setError(res.error);
        router.refresh();
        return;
      }
      router.refresh();
    });
  }

  function handleDelete(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!deleting) return;
    setError(null);
    const targetId = deleting._id;
    const formData = new FormData();
    formData.set("id", targetId);

    setDeleting(null);
    startTransition(async () => {
      applyOptimistic({ type: "delete", id: targetId });
      const res = await deleteProductAction(formData);
      if (res?.error) {
        setError(res.error);
        router.refresh();
        return;
      }
      router.refresh();
    });
  }

  return (
    <>
      {isAdmin && (
        <div className="mb-8 flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAddOpen(true);
            }}
            className="w-full rounded-full bg-amber-resin px-5 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-obsidian transition hover:opacity-90 sm:w-auto"
          >
            + Add Product
          </button>
        </div>
      )}

      {error && (
        <p className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
          {error}
        </p>
      )}

      {optimisticProducts.length === 0 ? (
        <p className="mt-12 text-sm text-muted">
          No pieces published yet.
          {isAdmin && " Click + Add Product to add your first piece."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
          {optimisticProducts.map((item) => {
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

                  {isAdmin && (
                    <div className="mt-2.5 flex items-center gap-4 text-[11px] tracking-[0.14em] uppercase text-muted">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          setError(null);
                          setEditing(item);
                        }}
                        className="transition hover:text-ink disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          setError(null);
                          setDeleting(item);
                        }}
                        className="transition hover:text-red-400 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-obsidian p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl">Add Product</h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="text-sm text-muted hover:text-ink"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleAdd} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Title *
                </label>
                <input
                  name="title"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                />
              </div>

              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Category *
                </label>
                <input
                  name="category"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                    Price
                  </label>
                  <input
                    name="price"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                  />
                </div>
                <div>
                  <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                    Dimensions
                  </label>
                  <input
                    name="dimensions"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Image *
                </label>
                <input
                  name="image"
                  type="file"
                  accept="image/*"
                  required
                  className="mt-1.5 w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-xs file:text-ink"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-muted">
                <input
                  type="checkbox"
                  name="featured"
                  className="accent-amber-resin"
                />
                Feature on Home page
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-amber-resin py-3 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition hover:opacity-90"
              >
                Publish Product
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-obsidian p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl">Edit Product</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-sm text-muted hover:text-ink"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleUpdate} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Title *
                </label>
                <input
                  name="title"
                  defaultValue={editing.title}
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                />
              </div>

              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Category *
                </label>
                <input
                  name="category"
                  defaultValue={editing.category}
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                    Price
                  </label>
                  <input
                    name="price"
                    defaultValue={editing.price ?? ""}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                  />
                </div>
                <div>
                  <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                    Dimensions
                  </label>
                  <input
                    name="dimensions"
                    defaultValue={editing.dimensions ?? ""}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Replace Image (Optional)
                </label>
                <input
                  name="image"
                  type="file"
                  accept="image/*"
                  className="mt-1.5 w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-xs file:text-ink"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-muted">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={Boolean(editing.featured)}
                  className="accent-amber-resin"
                />
                Feature on Home page
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-amber-resin py-3 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition hover:opacity-90"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/15 bg-obsidian p-5 sm:p-6">
            <h2 className="font-serif text-2xl">Remove Product</h2>
            <p className="mt-2 text-sm text-muted">
              This will permanently remove{" "}
              <span className="text-ink">{deleting.title}</span> from Sanity.
            </p>

            <form onSubmit={handleDelete} className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="flex-1 rounded-full border border-white/15 py-2.5 text-xs tracking-[0.18em] uppercase text-ink hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-full bg-red-500 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-white transition hover:bg-red-600"
              >
                Remove
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}