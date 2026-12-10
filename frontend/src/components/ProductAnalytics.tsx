
"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  BarChart3,
  DollarSign,
  Star,
  MessageSquare,
} from "lucide-react";

import type { Product } from "./ProductExplorer";

type Metric = "price" | "reviews" | "rating";

export default function ProductAnalytics({
  products,
}: {
  products: Product[];
}) {
  const [metric, setMetric] = useState<Metric>("price");

  const metrics = [
    {
      key: "price" as const,
      label: "Price",
      icon: DollarSign,
      color: "#8b5cf6",
    },
    {
      key: "reviews" as const,
      label: "Reviews",
      icon: MessageSquare,
      color: "#22c55e",
    },
    {
      key: "rating" as const,
      label: "Rating",
      icon: Star,
      color: "#eab308",
    },
  ];

  const activeMetric = metrics.find(
    (item) => item.key === metric
  )!;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111119] p-6">

      {/* Chart header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <BarChart3
              size={22}
              className="text-violet-400"
            />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Product Analytics
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Compare products across key metrics.
            </p>
          </div>
        </div>

        {/* Metric selector */}
        <div className="flex flex-wrap gap-2">
          {metrics.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={metric === item.key}
                onClick={() => setMetric(item.key)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm transition ${
                  metric === item.key
                    ? "bg-violet-600 text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>

      </div>

      {/* Interactive chart */}
      {products.length > 0 ? (
        <div className="mt-8 h-[320px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={products}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 20,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#27272a"
              />

              <XAxis
                dataKey="name"
                stroke="#71717a"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                stroke="#71717a"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                domain={
                  metric === "rating"
                    ? [0, 5]
                    : [0, "auto"]
                }
                tickFormatter={(value) =>
                  metric === "price"
                    ? `$${value}`
                    : String(value)
                }
              />

              <Tooltip
                cursor={{
                  fill: "rgba(255,255,255,0.04)",
                }}
                contentStyle={{
                  backgroundColor: "#18181f",
                  border: "1px solid #33333f",
                  borderRadius: "12px",
                  color: "#ffffff",
                }}
                labelStyle={{
                  color: "#ffffff",
                }}
                itemStyle={{
                  color: activeMetric.color,
                }}
              />

              <Bar
                dataKey={metric}
                name={activeMetric.label}
                fill={activeMetric.color}
                radius={[6, 6, 0, 0]}
                maxBarSize={90}
                animationDuration={600}
              />

            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="py-20 text-center text-gray-500">
          No product data available.
        </div>
      )}

      <p className="mt-4 text-xs text-gray-500">
        Based on the current product dataset.
      </p>

    </div>
  );
}
