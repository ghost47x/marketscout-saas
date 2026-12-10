
"use client";

import { useEffect, useState } from "react";
import { Crown, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import UpgradeButton from "@/components/UpgradeButton";

type Subscription = {
  plan: string;
  is_pro: boolean;
  status: string;
  current_period_end?: string;
  cancel_at_period_end?: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function billingRequest(
  endpoint: string,
  method = "GET"
) {
  const supabase = createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Not authenticated");
  }

  const response = await fetch(
    `${API_URL}/api/billing/${endpoint}`,
    {
      method,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Request failed"
    );
  }

  return data;
}

export default function SubscriptionCard() {
  const [subscription, setSubscription] =
    useState<Subscription | null>(null);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSubscription() {
      try {
        const data = await billingRequest("status");
        setSubscription(data);
      } catch {
        setError("Unable to load subscription.");
      } finally {
        setLoading(false);
      }
    }

    loadSubscription();
  }, []);

  async function handleRenewal() {
    if (!subscription || updating) return;

    const isCancelled =
      subscription.cancel_at_period_end;

    const action = isCancelled ? "resume" : "cancel";

    const confirmed = window.confirm(
      isCancelled
        ? "Restore automatic subscription renewal?"
        : "Cancel automatic renewal? You will keep Pro access until the end of your current billing period."
    );

    if (!confirmed) return;

    setUpdating(true);
    setError("");
    setMessage("");

    try {
      const result = await billingRequest(
        action,
        "POST"
      );

      const updated = await billingRequest("status");

      setSubscription(updated);
      setMessage(result.message);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update subscription."
      );
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="mb-6 rounded-xl border border-white/10 p-4">
        <Loader2
          size={18}
          className="animate-spin text-violet-400"
        />
        <p className="mt-2 text-xs text-gray-400">
          Checking subscription...
        </p>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="mb-6 rounded-xl border border-red-500/20 p-4">
        <p className="text-xs text-red-400">
          {error || "Subscription unavailable."}
          {" "}Please refresh the page.
        </p>
      </div>
    );
  }

  if (subscription.is_pro) {
    const cancelled =
      subscription.cancel_at_period_end;

    return (
      <div className="mb-6 rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">

        <div className="flex items-center gap-2">
          <Crown
            size={18}
            className="text-yellow-400"
          />

          <p className="text-sm font-bold text-violet-300">
            MarketScout Pro
          </p>
        </div>

        <p
          className={`mt-2 text-xs ${
            cancelled
              ? "text-yellow-400"
              : "text-green-400"
          }`}
        >
          {cancelled
            ? "● Cancellation scheduled"
            : "● Active subscription"}
        </p>

        <p className="mt-3 text-xs text-gray-400">
          {cancelled
            ? "You retain Pro access until your subscription expires."
            : "Your Pro membership is active."}
        </p>

        {subscription.current_period_end && (
          <p className="mt-3 text-xs text-gray-500">
            {cancelled ? "Expires: " : "Renews: "}

            {new Date(
              subscription.current_period_end
            ).toLocaleDateString()}
          </p>
        )}

        <button
          type="button"
          disabled={updating}
          onClick={handleRenewal}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition disabled:opacity-50 ${
            cancelled
              ? "bg-violet-600 text-white hover:bg-violet-500"
              : "border border-red-500/30 text-red-400 hover:bg-red-500/10"
          }`}
        >
          {updating && (
            <Loader2
              size={14}
              className="animate-spin"
            />
          )}

          {updating
            ? "Updating..."
            : cancelled
              ? "Resume subscription"
              : "Cancel subscription"}
        </button>

        {message && (
          <p role="status" className="mt-3 text-xs text-green-400">
            {message}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-3 text-xs text-red-400">
            {error}
          </p>
        )}

      </div>
    );
  }

  return (
    <div className="mb-6 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">

      <p className="text-sm font-semibold text-violet-400">
        Free Plan
      </p>

      <p className="mt-2 text-xs text-gray-400">
        Unlock more features with MarketScout Pro.
      </p>

      <UpgradeButton />

    </div>
  );
}
