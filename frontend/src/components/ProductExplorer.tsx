
"use client";

import { useEffect, useState } from "react";

import {
  Bookmark,
  BookmarkCheck,
  Trash2,
  Search,
  RotateCcw,
  Loader2,
} from "lucide-react";

import {
  getWatchlist,
  saveProduct,
  removeProduct,
} from "@/lib/watchlist";

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  rating: number | null;
  reviews: number;
};

export default function ProductExplorer({
  products,
}: {
  products: Product[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Load saved products from the database
  useEffect(() => {
    let cancelled = false;

    async function loadWatchlist() {
      try {
        const ids = await getWatchlist();

        if (!cancelled) {
          setSavedIds(ids);
          setReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load watchlist."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadWatchlist();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  // Save or remove a product
  async function toggleProduct(productId: number) {
    if (!ready || busyId !== null) return;

    setBusyId(productId);
    setError("");

    const alreadySaved = savedIds.includes(productId);

    try {
      if (alreadySaved) {
        await removeProduct(productId);

        setSavedIds((previous) =>
          previous.filter((id) => id !== productId)
        );
      } else {
        await saveProduct(productId);

        setSavedIds((previous) => [
          ...previous,
          productId,
        ]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update watchlist."
      );
    } finally {
      setBusyId(null);
    }
  }

  const categories = [
    "All",
    ...new Set(products.map((p) => p.category)),
  ];

  // Search, filter and sort
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesCategory =
        category === "All" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sort) {
        case "price-low":
          return a.price - b.price;

        case "price-high":
          return b.price - a.price;

        case "rating":
          return (b.rating ?? -1) - (a.rating ?? -1);

        case "reviews":
          return b.reviews - a.reviews;

        default:
          return a.id - b.id;
      }
    });

  const savedProducts = savedIds.flatMap((id) =>
    products.filter((product) => product.id === id)
  );

  const inputStyle =
    "rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500";

  return (
    <div className="space-y-8">

      {/* Product Explorer */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111119]">

        <div className="border-b border-white/10 p-6">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/15 p-3">
                <Search
                  size={22}
                  className="text-violet-400"
                />
              </div>

              <div>
                <h2 className="text-xl font-semibold">
                  Product Explorer
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Discover and save product opportunities.
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-violet-500/10 px-4 py-2 text-sm text-violet-400">
              {ready ? `${savedIds.length} saved` : "Watchlist"}
            </span>

          </div>

          {/* Search and Filters */}
          <div className="mt-6 flex flex-col gap-3 md:flex-row">

            <input
              type="search"
              aria-label="Search products"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputStyle} min-w-0 flex-1`}
            />

            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputStyle}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "All"
                    ? "All Categories"
                    : item}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={inputStyle}
            >
              <option value="default">Default sorting</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="reviews">Most Reviews</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setSort("default");
              }}
              className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <RotateCcw size={16} />
              Reset
            </button>

          </div>

          <p className="mt-4 text-xs text-gray-500">
            Showing {filteredProducts.length} of{" "}
            {products.length} demo products
          </p>

        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="m-4 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            {error}

            {!ready && (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setError("");
                  setLoading(true);
                  setRetry((previous) => previous + 1);
                }}
                className="ml-3 underline disabled:opacity-50"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* Product Table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-white/5 text-gray-400">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Reviews</th>
                <th className="p-4 text-center">Save</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const saved = savedIds.includes(product.id);

                return (
                  <tr
                    key={product.id}
                    className="border-t border-white/10 transition hover:bg-white/5"
                  >
                    <td className="p-4 font-medium">
                      {product.name}
                    </td>

                    <td className="p-4 text-gray-400">
                      {product.category}
                    </td>

                    <td className="p-4 text-green-400">
                      ${product.price.toFixed(2)}
                    </td>

                    <td className="p-4 text-yellow-400">
                      {product.rating === null
                        ? "—"
                        : `★ ${product.rating}`}
                    </td>

                    <td className="p-4">
                      {product.reviews.toLocaleString()}
                    </td>

                    <td className="p-4 text-center">

                      <button
                        type="button"
                        disabled={!ready || busyId !== null}
                        onClick={() => toggleProduct(product.id)}
                        aria-pressed={saved}
                        aria-label={
                          saved
                            ? `Remove ${product.name}`
                            : `Save ${product.name}`
                        }
                        className={`rounded-lg p-2 transition hover:bg-violet-500/10 disabled:opacity-50 ${
                          saved
                            ? "text-violet-400"
                            : "text-gray-500 hover:text-violet-400"
                        }`}
                      >
                        {busyId === product.id ? (
                          <Loader2
                            size={20}
                            className="animate-spin"
                          />
                        ) : saved ? (
                          <BookmarkCheck size={20} />
                        ) : (
                          <Bookmark size={20} />
                        )}
                      </button>

                    </td>
                  </tr>
                );
              })}
            </tbody>

          </table>

          {filteredProducts.length === 0 && (
            <div className="py-16 text-center text-gray-500">
              No products found.
            </div>
          )}

        </div>
      </div>

      {/* My Watchlist */}
      <div
        id="watchlist"
        className="scroll-mt-6 rounded-2xl border border-white/10 bg-[#111119] p-6"
      >

        <div className="mb-6 flex items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-violet-500/15 p-3">
              <Bookmark
                size={22}
                className="text-violet-400"
              />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                My Watchlist
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Your saved product opportunities.
              </p>
            </div>

          </div>

          {ready && (
            <span className="text-sm text-gray-500">
              {savedIds.length} products
            </span>
          )}

        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-gray-400">
            <Loader2
              size={20}
              className="animate-spin"
            />
            Loading watchlist...
          </div>
        ) : !ready ? (
          <p className="py-12 text-center text-gray-400">
            Watchlist unavailable. Retry above.
          </p>
        ) : savedProducts.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">

            <Bookmark
              size={40}
              className="mb-4 text-gray-600"
            />

            <p className="font-semibold text-gray-300">
              Your watchlist is empty
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Bookmark products to research them later.
            </p>

          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">

            {savedProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#09090f] p-5 transition hover:border-violet-500/40"
              >

                <div>
                  <h3 className="font-semibold">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {product.category}
                  </p>

                  <p className="mt-3 font-medium text-green-400">
                    ${product.price.toFixed(2)}
                  </p>

                  <p className="mt-1 text-xs text-yellow-400">
                    {product.rating === null
                      ? "Not rated"
                      : `★ ${product.rating}`}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => toggleProduct(product.id)}
                  aria-label={`Remove ${product.name}`}
                  className="rounded-lg p-3 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  {busyId === product.id ? (
                    <Loader2
                      size={20}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2 size={20} />
                  )}
                </button>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}
