// components/StudioAuthButton.tsx
"use client";

import { useState } from "react";
import { unlockStudioAction, lockStudioAction } from "@/app/products/action";

export function StudioAuthButton({ isAdmin }: { isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUnlock(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await unlockStudioAction(new FormData(e.currentTarget));
    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setOpen(false);
  }

  if (isAdmin) {
    return (
      <form action={lockStudioAction}>
        <button
          type="submit"
          className="text-[11px] tracking-[0.16em] uppercase text-muted transition hover:text-ink"
        >
          Lock Studio
        </button>
      </form>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="text-[11px] tracking-[0.16em] uppercase text-muted/60 transition hover:text-ink"
      >
        Studio Login
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-sm rounded-2xl border border-white/15 bg-obsidian p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-serif text-2xl">Studio Access</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm text-muted hover:text-ink"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleUnlock} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-muted">
                  Studio Passcode
                </label>
                <input
                  name="passcode"
                  type="password"
                  required
                  autoFocus
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-surface px-3.5 py-2.5 text-ink outline-none focus:border-amber-resin"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-amber-resin py-3 text-xs font-semibold tracking-[0.2em] uppercase text-obsidian transition hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Unlock Admin Controls"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}