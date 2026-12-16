
import Image from "next/image";
import SubscriptionCard from "@/components/SubscriptionCard";
import CompetitorAnalysis from "@/components/CompetitorAnalysis";
import ProfitCalculator from "@/components/ProfitCalculator";
import ProductAnalytics from "@/components/ProductAnalytics";
import UpgradeButton from "@/components/UpgradeButton";
import { Lock, Crown } from "lucide-react";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { apiFetch } from "@/lib/api";
import LogoutButton from "@/components/LogoutButton";
import ProductExplorer, {
  type Product,
} from "@/components/ProductExplorer";


// The Render backend can take 1-2 minutes to wake up, so give the
// dashboard enough time to wait for it instead of failing early.
export const maxDuration = 180;


// Fetch protected product data
async function getProducts(
  accessToken: string
): Promise<Product[]> {
  const response = await apiFetch(
    "/api/products",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    console.error(
      "Failed to fetch products",
      response.status,
      await response.text().catch(() => "")
    );
    throw new Error("Failed to fetch products");
  }

  return response.json();
}


// Verify subscription on the server
async function getProStatus(
  accessToken: string
): Promise<boolean | null> {
  try {
    const response = await apiFetch(
      "/api/billing/status",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (typeof data.is_pro !== "boolean") {
      return null;
    }

    return data.is_pro;

  } catch {
    return null;
  }
}


async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  // Verify user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const fullName =
    user.user_metadata?.full_name || "User";

  // Retrieve access token
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    redirect("/login");
  }

  let products: Product[] = [];
  let error = false;

  // Verify membership
  const [proResult, productsResult] =
    await Promise.allSettled([
      getProStatus(session.access_token),
      getProducts(session.access_token),
    ]);

  const isPro =
    proResult.status === "fulfilled"
      ? proResult.value
      : null;

  if (productsResult.status === "fulfilled") {
    products = productsResult.value;
  } else {
    console.error(
      "Dashboard products error",
      productsResult.reason
    );
    error = true;
  }

  // Dashboard statistics
  const averagePrice = products.length
    ? products.reduce(
        (sum, p) => sum + p.price, 0
      ) / products.length
    : 0;

  const totalReviews = products.reduce(
    (sum, p) => sum + p.reviews,
    0
  );

  const averageRating = products.filter(
    (p) => p.rating !== null
  );

  const rating = averageRating.length
    ? averageRating.reduce(
        (sum, p) => sum + (p.rating ?? 0),
        0
      ) / averageRating.length
    : 0;

  const statistics = [
    {
      label: "Total Products",
      value: products.length,
    },
    {
      label: "Average Price",
      value: `$${averagePrice.toFixed(2)}`,
    },
    {
      label: "Total Reviews",
      value: totalReviews.toLocaleString(),
    },
    {
      label: "Average Rating",
      value: averageRating.length
        ? `★ ${rating.toFixed(1)}`
        : "—",
    },
  ];

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-white/10 bg-[#111119] p-6 md:flex">

        <Link
  href="/"
  className="flex items-center gap-2 text-2xl font-bold"
>
  <Image
    src="/marketscout-logo.svg"
    alt="MarketScout logo"
    width={36}
    height={36}
    priority
  />

  <span>
    Market<span className="text-violet-500">Scout.</span>
  </span>
</Link>

        <p className="mb-4 mt-12 text-xs font-semibold tracking-widest text-gray-500">
          WORKSPACE
        </p>

        <nav className="space-y-2">

          <a
            href="#overview"
            className="block rounded-lg bg-violet-500/15 px-4 py-3 text-sm font-medium text-violet-400"
          >
            Overview
          </a>

          <a
            href="#products"
            className="block rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            Product Explorer
          </a>

          <a
            href="#watchlist"
            className="block rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            My Watchlist
          </a>

          <a
            href="#calculator"
            className="block rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            Profit Calculator
          </a>

          <a
            href="#competitors"
            className="flex items-center justify-between rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-white/5 hover:text-white"
          >
            Competitor Analysis

            {isPro === true ? (
              <Crown
                size={14}
                className="text-yellow-400"
              />
            ) : (
              <Lock
                size={14}
                className="text-violet-400"
              />
            )}
          </a>

        </nav>

        <div className="mt-auto">

          <SubscriptionCard />

          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-white"
          >
            Back to website
          </Link>

        </div>

      </aside>


      {/* Main Dashboard */}
      <div className="md:ml-64">

        {/* Top Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5">

          <Link
            href="/"
            className="text-xl font-bold md:hidden"
          >
            Market<span className="text-violet-500">Scout.</span>
          </Link>

          <span className="hidden text-sm text-gray-400 md:block">
            Workspace / Overview
          </span>

          <div className="flex items-center gap-4">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20 font-bold text-violet-400">
              {fullName.charAt(0).toUpperCase()}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold">
                {fullName}
              </p>

              <p className="text-xs text-gray-500">
                {user.email}
              </p>
            </div>

            <LogoutButton />

          </div>

        </header>


        <section className="mx-auto max-w-7xl p-6 lg:p-10">

          {/* Welcome Section */}
          <div id="overview" className="scroll-mt-6">

            <h1 className="text-3xl font-bold tracking-tight">
              Market Overview
            </h1>

            <p className="mt-2 text-gray-400">
              Welcome back, {fullName.split(" ")[0]}.
              Discover your next product opportunity.
            </p>

          </div>


          {/* API Connection Status */}
          <div className="mt-6 flex items-center gap-2 text-sm">

            <span
              className={`h-2 w-2 rounded-full ${
                error
                  ? "bg-red-500"
                  : "animate-pulse bg-green-500"
              }`}
            />

            <span
              className={
                error
                  ? "text-red-400"
                  : "text-green-400"
              }
            >
              {error
                ? "API unavailable"
                : "API connected"}
            </span>

          </div>


          {/* Statistics Cards */}
          <div className="my-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {statistics.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-[#111119] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40"
              >

                <p className="text-sm text-gray-400">
                  {stat.label}
                </p>

                <h2 className="mt-3 text-3xl font-bold">
                  {error ? "—" : stat.value}
                </h2>

              </div>
            ))}

          </div>


          {/* Product Analytics */}
          {!error && (
            <div className="mb-8">
              <ProductAnalytics products={products} />
            </div>
          )}


          {/* Product Explorer */}
          <div id="products" className="scroll-mt-6">

            {error ? (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-red-400">
                Unable to load products.
                Check your backend server and authentication.
              </div>
            ) : (
              <ProductExplorer products={products} />
            )}

          </div>


          {/* Profit Calculator */}
          <div
            id="calculator"
            className="mt-8 scroll-mt-6"
          >
            <ProfitCalculator />
          </div>


          {/* Competitor Analysis — Pro Feature */}
          {!error && (
            <div
              id="competitors"
              className="mt-8 scroll-mt-6"
            >

              {isPro === true ? (

                <CompetitorAnalysis
                  products={products}
                />

              ) : isPro === null ? (

                <div className="rounded-xl border border-white/10 bg-[#111119] p-8 text-center">

                  <Lock
                    size={28}
                    className="mx-auto text-gray-500"
                  />

                  <h2 className="mt-4 text-xl font-bold">
                    Subscription unavailable
                  </h2>

                  <p className="mt-2 text-sm text-gray-400">
                    Unable to verify your membership.
                    Please refresh the page.
                  </p>

                </div>

              ) : (

                <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-[#111119] p-10 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10">

                    <Lock
                      size={30}
                      className="text-violet-400"
                    />

                  </div>

                  <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-400">

                    <Crown size={14} />
                    PRO FEATURE

                  </span>

                  <h2 className="mt-4 text-2xl font-bold">
                    Unlock Competitor Analysis
                  </h2>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-400">
                    Compare products, analyze competitor
                    pricing, discover market opportunities,
                    and make better product decisions
                    with MarketScout Pro.
                  </p>

                  <div className="mx-auto mt-6 max-w-xs">
                    <UpgradeButton />
                  </div>

                </div>

              )}

            </div>
          )}


          <footer className="mt-10 text-center text-xs text-gray-600">
            © 2026 MarketScout. Development preview.
          </footer>

        </section>

      </div>

    </main>
  );
}


// Loading Animation
function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090f] text-white">

      <div className="flex flex-col items-center gap-4">

        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />

        <h2 className="text-xl font-semibold">
          Market<span className="text-violet-500">Scout.</span>
        </h2>

        <p className="animate-pulse text-sm text-gray-400">
          Loading market data...
        </p>

      </div>

    </div>
  );
}


export default function Dashboard() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
