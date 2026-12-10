
"use client";

import { useState } from "react";
import { BarChart3, PackageSearch } from "lucide-react";
import type { Product } from "./ProductExplorer";

export default function CompetitorAnalysis({
  products,
}: {
  products: Product[];
}) {
  const [selectedId, setSelectedId] = useState(
    products[0]?.id.toString() ?? ""
  );

  const [competitorId, setCompetitorId] = useState("");

  const selected = products.find(
    (p) => p.id.toString() === selectedId
  );

  const competitors = products.filter(
    (p) =>
      p.id !== selected?.id &&
      p.category === selected?.category
  );

  const competitor =
    competitors.find(
      (p) => p.id.toString() === competitorId
    ) ?? competitors[0];

  const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  const selectStyle =
    "w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

  const metrics = selected && competitor
    ? [
        {
          label: "Selling Price",
          a: selected.price,
          b: competitor.price,
          max: Math.max(
            selected.price,
            competitor.price,
            1
          ),
          format: money,
        },
        {
          label: "Customer Rating",
          a: selected.rating,
          b: competitor.rating,
          max: 5,
          format: (v: number) => v.toFixed(1),
        },
        {
          label: "Total Reviews",
          a: selected.reviews,
          b: competitor.reviews,
          max: Math.max(
            selected.reviews,
            competitor.reviews,
            1
          ),
          format: (v: number) => v.toLocaleString(),
        },
      ]
    : [];

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111119] p-6">

      {/* Header */}
      <div className="mb-8 flex items-center gap-3">

        <div className="rounded-xl bg-violet-500/15 p-3">
          <BarChart3
            size={24}
            className="text-violet-400"
          />
        </div>

        <div>
          <h2 className="text-xl font-semibold">
            Competitor Analysis
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Compare market opportunities side by side.
          </p>
        </div>

      </div>

      {/* Product selectors */}
      <div className="grid gap-4 md:grid-cols-2">

        <div>
          <label
            htmlFor="selected-product"
            className="mb-2 block text-sm text-gray-400"
          >
            Your Product
          </label>

          <select
            id="selected-product"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setCompetitorId("");
            }}
            className={selectStyle}
          >
            {products.length === 0 && (
              <option value="">No products</option>
            )}

            {products.map((product) => (
              <option
                key={product.id}
                value={product.id.toString()}
              >
                {product.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="comparison-product"
            className="mb-2 block text-sm text-gray-400"
          >
            Comparison Product
          </label>

          <select
            id="comparison-product"
            value={competitor?.id.toString() ?? ""}
            onChange={(e) =>
              setCompetitorId(e.target.value)
            }
            disabled={!competitors.length}
            className={`${selectStyle} disabled:opacity-50`}
          >
            {competitors.length === 0 && (
              <option value="">
                No comparable products
              </option>
            )}

            {competitors.map((product) => (
              <option
                key={product.id}
                value={product.id.toString()}
              >
                {product.name}
              </option>
            ))}
          </select>
        </div>

      </div>

      {selected && competitor ? (
        <>

          {/* Comparison cards */}
          <div className="mt-8 grid gap-4 md:grid-cols-2">

            {[selected, competitor].map((product, i) => (
              <div
                key={product.id}
                className="rounded-xl border border-white/10 bg-[#09090f] p-6 transition hover:border-violet-500/40"
              >
                <p
                  className={`text-xs font-semibold tracking-widest ${
                    i === 0
                      ? "text-violet-400"
                      : "text-blue-400"
                  }`}
                >
                  {i === 0
                    ? "YOUR PRODUCT"
                    : "COMPARISON"}
                </p>

                <h3 className="mt-4 text-lg font-bold">
                  {product.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {product.category}
                </p>

                <div className="mt-6 space-y-5 border-t border-white/10 pt-6">

                  <div>
                    <p className="text-sm text-gray-400">
                      Price
                    </p>
                    <p className="mt-1 text-2xl font-bold">
                      {money(product.price)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">
                      Customer Rating
                    </p>
                    <p className="mt-1 text-2xl font-bold text-yellow-400">
                      {product.rating === null
                        ? "Not rated"
                        : `★ ${product.rating}`}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">
                      Total Reviews
                    </p>
                    <p className="mt-1 text-2xl font-bold">
                      {product.reviews.toLocaleString()}
                    </p>
                  </div>

                </div>
              </div>
            ))}

          </div>

          {/* Comparison bars */}
          <div className="mt-8 space-y-6">

            <h3 className="font-semibold">
              Comparison Results
            </h3>

            {metrics.map((metric) => (
              <div key={metric.label}>

                <p className="mb-3 text-sm text-gray-400">
                  {metric.label}
                </p>

                {[metric.a, metric.b].map((value, i) => (
                  <div
                    key={i}
                    className="mb-2 flex items-center gap-4"
                  >
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/5">

                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          i === 0
                            ? "bg-violet-500"
                            : "bg-blue-500"
                        }`}
                        style={{
                          width: `${
                            ((value ?? 0) / metric.max) * 100
                          }%`,
                        }}
                      />

                    </div>

                    <span className="w-20 text-right text-xs text-gray-300">
                      {value === null
                        ? "N/A"
                        : metric.format(value)}
                    </span>

                  </div>
                ))}

              </div>
            ))}

            <div className="flex flex-wrap gap-6 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-violet-500" />
                Your Product
              </div>

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-blue-500" />
                Comparison Product
              </div>
            </div>

          </div>

          {/* Market insights */}
          <div className="mt-8 rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">

            <h3 className="mb-4 font-semibold text-violet-400">
              Market Insights
            </h3>

            <div className="space-y-3 text-sm leading-relaxed text-gray-300">

              <p>
                {selected.price === competitor.price
                  ? "Both products have the same price."
                  : `Your selected product is ${money(
                      Math.abs(
                        selected.price - competitor.price
                      )
                    )} ${
                      selected.price < competitor.price
                        ? "cheaper"
                        : "more expensive"
                    }.`}
              </p>

              <p>
                {selected.reviews === competitor.reviews
                  ? "Both products have the same review count."
                  : `Your selected product has ${Math.abs(
                      selected.reviews - competitor.reviews
                    ).toLocaleString()} ${
                      selected.reviews > competitor.reviews
                        ? "more"
                        : "fewer"
                    } reviews.`}
              </p>

              <p>
                {selected.rating === null ||
                competitor.rating === null
                  ? "Rating comparison is unavailable."
                  : selected.rating === competitor.rating
                  ? "Both products have the same rating."
                  : `Your selected product has a ${Math.abs(
                      selected.rating - competitor.rating
                    ).toFixed(1)} point ${
                      selected.rating > competitor.rating
                        ? "higher"
                        : "lower"
                    } rating.`}
              </p>

            </div>

          </div>

        </>
      ) : (
        <div className="flex flex-col items-center py-16 text-center">

          <PackageSearch
            size={44}
            className="mb-4 text-gray-600"
          />

          <h3 className="font-semibold">
            No comparable products
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Select a product with alternatives in the same category.
          </p>

        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-gray-500">
        Based on demo product data. Products in the same
        category are not necessarily direct competitors.
        Review counts do not represent actual sales.
      </p>

    </div>
  );
}
