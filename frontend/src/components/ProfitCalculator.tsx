
"use client";

import { useState } from "react";
import {
  Calculator,
  DollarSign,
  TrendingUp,
  Percent,
  Wallet,
  Package,
  RotateCcw,
} from "lucide-react";

const initialValues = {
  price: "50",
  cost: "12",
  shipping: "4",
  fulfillment: "5",
  advertising: "2",
  fee: "15",
  units: "300",
};

export default function ProfitCalculator() {
  const [values, setValues] = useState(initialValues);

  function updateValue(
    field: keyof typeof initialValues,
    value: string
  ) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // Convert input values into numbers
  const price = Number(values.price);
  const cost = Number(values.cost);
  const shipping = Number(values.shipping);
  const fulfillment = Number(values.fulfillment);
  const advertising = Number(values.advertising);
  const fee = Number(values.fee);
  const units = Number(values.units);

  // Validate calculator inputs
  const valid =
    Object.values(values).every(
      (value) =>
        value.trim() !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0
    ) &&
    price > 0 &&
    fee <= 100 &&
    Number.isInteger(units);

  // Profit calculations
  const referralFee = price * (fee / 100);

  const totalCost =
    cost +
    shipping +
    fulfillment +
    advertising +
    referralFee;

  const profit = price - totalCost;

  const margin = price > 0
    ? (profit / price) * 100
    : 0;

  const roi = totalCost > 0
    ? (profit / totalCost) * 100
    : null;

  const monthlyRevenue = price * units;
  const monthlyProfit = profit * units;

  const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  const fields = [
    { key: "price", label: "Selling price ($)" },
    { key: "cost", label: "Product cost ($)" },
    { key: "shipping", label: "Shipping per unit ($)" },
    { key: "fulfillment", label: "Fulfillment per unit ($)" },
    { key: "advertising", label: "Advertising per unit ($)" },
    { key: "fee", label: "Marketplace fee (%)" },
    { key: "units", label: "Estimated monthly sales" },
  ] as const;

  const results = [
    {
      label: "Profit per unit",
      value: money(profit),
      icon: DollarSign,
      color: profit >= 0
        ? "text-green-400"
        : "text-red-400",
    },
    {
      label: "Profit margin",
      value: `${margin.toFixed(1)}%`,
      icon: Percent,
      color: margin >= 0
        ? "text-violet-400"
        : "text-red-400",
    },
    {
      label: "Monthly revenue",
      value: money(monthlyRevenue),
      icon: Wallet,
      color: "text-white",
    },
    {
      label: "Estimated monthly profit",
      value: money(monthlyProfit),
      icon: TrendingUp,
      color: monthlyProfit >= 0
        ? "text-green-400"
        : "text-red-400",
    },
    {
      label: "ROI on modeled costs",
      value: roi === null
        ? "—"
        : `${roi.toFixed(1)}%`,
      icon: TrendingUp,
      color: "text-violet-400",
    },
    {
      label: "Total cost per unit",
      value: money(totalCost),
      icon: Package,
      color: "text-white",
    },
  ];

  const breakdown = [
    {
      label: "Product cost",
      value: cost,
      color: "#64748b",
    },
    {
      label: "Logistics",
      value: shipping + fulfillment,
      color: "#3b82f6",
    },
    {
      label: "Advertising",
      value: advertising,
      color: "#eab308",
    },
    {
      label: "Marketplace fees",
      value: referralFee,
      color: "#8b5cf6",
    },
    {
      label: "Profit",
      value: profit,
      color: "#22c55e",
    },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111119] p-6">

      {/* Calculator Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <Calculator
              size={24}
              className="text-violet-400"
            />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              Profit Calculator
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Estimate your product profitability.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setValues(initialValues)}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
        >
          <RotateCcw size={16} />
          Reset
        </button>

      </div>

      {/* Input Fields */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

        {fields.map((field) => (
          <div key={field.key}>

            <label
              htmlFor={`profit-${field.key}`}
              className="mb-2 block text-sm text-gray-400"
            >
              {field.label}
            </label>

            <input
              id={`profit-${field.key}`}
              type="number"
              min="0"
              max={field.key === "fee" ? 100 : undefined}
              step={field.key === "units" ? "1" : "0.01"}
              value={values[field.key]}
              onChange={(e) =>
                updateValue(field.key, e.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
            />

          </div>
        ))}

      </div>

      {!valid ? (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          Enter valid nonnegative numbers, a positive
          selling price, a fee between 0 and 100%,
          and a whole number of monthly sales.
        </div>
      ) : (
        <>
          {/* Calculation Results */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {results.map((result) => {
              const Icon = result.icon;

              return (
                <div
                  key={result.label}
                  className="rounded-xl border border-white/10 bg-[#09090f] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40"
                >
                  <div className="flex items-center justify-between gap-2">

                    <p className="text-sm text-gray-400">
                      {result.label}
                    </p>

                    <Icon
                      size={18}
                      className={result.color}
                    />
                  </div>

                  <p
                    className={`mt-4 text-2xl font-bold ${result.color}`}
                  >
                    {result.value}
                  </p>

                </div>
              );
            })}

          </div>

          {/* Cost Breakdown */}
          {profit >= 0 && (
            <div className="mt-8">

              <h3 className="mb-4 text-sm font-semibold">
                Selling Price Breakdown
              </h3>

              <div className="flex h-5 overflow-hidden rounded-full bg-white/5">

                {breakdown.map((item) => (
                  <div
                    key={item.label}
                    title={`${item.label}: ${money(item.value)}`}
                    style={{
                      width: `${(item.value / price) * 100}%`,
                      backgroundColor: item.color,
                    }}
                    className="transition-all duration-500"
                  />
                ))}

              </div>

              <div className="mt-4 flex flex-wrap gap-5">

                {breakdown.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 text-xs text-gray-400"
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: item.color,
                      }}
                    />

                    {item.label}: {money(item.value)}
                  </div>
                ))}

              </div>
            </div>
          )}

          {/* Loss Warning */}
          {profit < 0 && (
            <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              Warning: This product has a negative
              estimated profit margin. Consider
              reducing costs or increasing the selling price.
            </div>
          )}
        </>
      )}

      <p className="mt-6 text-xs leading-relaxed text-gray-500">
        All calculations are estimates in USD.
        Taxes, returns, storage and other unentered
        expenses are not included.
      </p>

    </div>
  );
}
