
"use client";

import { useState } from "react";
import { Crown, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";

export default function UpgradeButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpgrade() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        window.location.assign("/login");
        return;
      }

      const response = await apiFetch(
        "/api/billing/checkout",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to start checkout."
        );
      }

      if (!data.checkout_url) {
        throw new Error("Checkout URL is missing.");
      }

      window.location.assign(data.checkout_url);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">

      <button
        type="button"
        disabled={loading}
        onClick={handleUpgrade}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
      >
        {loading ? (
          <Loader2
            size={16}
            className="animate-spin"
          />
        ) : (
          <Crown size={16} />
        )}

        {loading ? "Redirecting..." : "Upgrade to Pro"}
      </button>

      {error && (
        <p
          role="alert"
          className="mt-3 text-xs text-red-400"
        >
          {error}
        </p>
      )}

      <p className="mt-2 text-center text-xs text-gray-500">
        $9.99/month · Test mode
      </p>

    </div>
  );
}
