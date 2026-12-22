"use client";

import { useState } from "react";
import {
  updateProductAction,
  deleteProductAction,
} from "@/app/products/action";
import type { Product } from "@/lib/sanity";

export function ProductActions({ product }: { product: Product }) {
  const [mode, setMode] = useState<"edit" | "delete" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set("id", product._id);

    const result = await updateProductAction(formData);
    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setMode(null);
  }

  async function handleDelete(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set("id", product._id);

    const result = await deleteProductAction(formData);
    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setMode(null);
  }

  return (
    <>
      <div className="mt-2.5 flex items-center gap-4 text-[11px] tracking-[0.14em] uppercase text-muted">
        <button
          type="button"
          onClick={() => {
            setError(null);
            setMode("edit");
          }}
          className="transition hover:text-ink"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setMode("delete");
          }}
          className="transition hover:text-red-400"
        >
          Remove
        </button>
      </div>

      {/* Edit Modal */}
      {mode === "edit" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-obsidian p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl">Edit Product</h2>
              <button
                type="button"
                onClick={() => setMode(null)}
                className="text-sm text-muted hover:text-ink"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleEdit} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Title *
                </label>
                <input
                  name="title"
                  defaultValue={product.title}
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
                  defaultValue={product.category}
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
                    defaultValue={product.price ?? ""}
                    placeholder="Optional"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                  />
                </div>
                <div>
                  <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                    Dimensions
                  </label>
                  <input
                    name="dimensions"
                    defaultValue={product.dimensions ?? ""}
                    placeholder="Optional"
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
                  className="mt-1.5 w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-xs file:text-ink hover:file:bg-white/20"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-muted">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={Boolean(product.featured)}
                  className="accent-amber-resin"
                />
                Feature on Home page
              </label>

              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Studio Passcode *
                </label>
                <input
                  name="passcode"
                  type="password"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-amber-resin py-3 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "Saving Changes..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {mode === "delete" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/15 bg-obsidian p-5 sm:p-6">
            <h2 className="font-serif text-2xl">Remove Product</h2>
            <p className="mt-2 text-sm text-muted">
              This will permanently remove{" "}
              <span className="text-ink">{product.title}</span> from Sanity.
            </p>

            <form onSubmit={handleDelete} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Studio Passcode *
                </label>
                <input
                  name="passcode"
                  type="password"
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="flex-1 rounded-full border border-white/15 py-2.5 text-xs tracking-[0.18em] uppercase text-ink hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-full bg-red-500 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-white transition hover:bg-red-600 disabled:opacity-50"
                >
                  {loading ? "Removing..." : "Remove"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}