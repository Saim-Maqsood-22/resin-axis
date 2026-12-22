"use client";

import { useState } from "react";
import { addProductAction } from "@/app/products/action";

export function AddProductButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const result = await addProductAction(new FormData(form));

    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    form.reset();
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-full bg-amber-resin px-5 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-obsidian transition hover:opacity-90 sm:w-auto"
      >
        + Add Product
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-obsidian p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl">Add Product</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm text-muted hover:text-ink"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-sm">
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
                  placeholder="Resin Bowl, Wall Clock, etc."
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
                    placeholder="Optional"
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
                  className="mt-1.5 w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-xs file:text-ink hover:file:bg-white/20"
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
                {loading ? "Uploading to Sanity..." : "Publish Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}