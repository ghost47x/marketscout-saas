
import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  Search,
  BarChart3,
  Calculator,
  Bookmark,
  Layers,
  ShieldCheck,
  Check,
  Crown,
  Sparkles,
} from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Search,
      title: "Product Discovery",
      description:
        "Explore products and identify potential market opportunities in one powerful workspace.",
    },
    {
      icon: BarChart3,
      title: "Market Analytics",
      description:
        "Visualize product prices, customer ratings and review performance.",
    },
    {
      icon: Layers,
      title: "Competitor Analysis",
      description:
        "Compare products within the same category and understand their pricing differences.",
    },
    {
      icon: Calculator,
      title: "Profit Calculator",
      description:
        "Calculate potential revenue, costs, profit margins and return on investment.",
    },
    {
      icon: Bookmark,
      title: "Personal Watchlist",
      description:
        "Save interesting products and organize your research in one place.",
    },
    {
      icon: ShieldCheck,
      title: "Secure Workspace",
      description:
        "Keep your account and personal watchlist protected with authenticated access.",
    },
  ];

  const freeFeatures = [
    "Product discovery",
    "Basic market analytics",
    "Profit calculator",
    "Save up to 5 products",
  ];

  const proFeatures = [
    "Everything in Free",
    "Unlimited saved products",
    "Competitor analysis",
    "Subscription management",
  ];

  const chartData = [
    { name: "Headphones", value: 49.99 },
    { name: "Keyboard", value: 89.99 },
    { name: "Blender", value: 29.99 },
    { name: "Mouse", value: 39.99 },
    { name: "Watch", value: 129.99 },
    { name: "USB Hub", value: 34.99 },
    { name: "Coffee", value: 79.99 },
    { name: "Air Fryer", value: 99.99 },
    { name: "Dumbbells", value: 149.99 },
    { name: "Bands", value: 19.99 },
  ];

  return (
    <main className="ms-home min-h-screen overflow-hidden bg-[#09090f] text-white">

      {/* Custom Animations */}
      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes logoEntrance {
          from {
            opacity: 0;
            transform: translateX(-20px) scale(0.85);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes growBar {
          from {
            transform: scaleY(0);
            opacity: 0.3;
          }
          to {
            transform: scaleY(1);
            opacity: 1;
          }
        }

        @keyframes glowPulse {
          0%, 100% {
            opacity: 0.4;
          }
          50% {
            opacity: 0.8;
          }
        }

        @media (prefers-reduced-motion: no-preference) {
          html:has(.ms-home) {
            scroll-behavior: smooth;
          }

          .ms-fade-up {
            animation: fadeUp 0.8s ease both;
          }

          .ms-delay-1 {
            animation-delay: 0.15s;
          }

          .ms-delay-2 {
            animation-delay: 0.3s;
          }

          .ms-delay-3 {
            animation-delay: 0.45s;
          }

          .ms-logo {
            animation: logoEntrance 0.9s ease both;
          }

          .ms-bar {
            transform-origin: bottom;
            animation: growBar 1s ease both;
          }

          .ms-glow {
            animation: glowPulse 5s ease-in-out infinite;
          }
        }
      `}</style>


      {/* Navigation */}
      <header className="relative z-20 border-b border-white/5">

        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 lg:px-8">

          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl"
          >
            <Image
              src="/marketscout-logo.svg"
              alt=""
              width={38}
              height={38}
              className="ms-logo"
              priority
            />

            <span>
              Market<span className="text-violet-500">Scout.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-gray-400 md:flex">

            <a
              href="#features"
              className="transition hover:text-white"
            >
              Features
            </a>

            <a
              href="#preview"
              className="transition hover:text-white"
            >
              Preview
            </a>

            <a
              href="#pricing"
              className="transition hover:text-white"
            >
              Pricing
            </a>

          </div>

          <div className="flex items-center gap-4">

            <Link
              href="/login"
              className="text-sm text-gray-400 transition hover:text-white"
            >
              Log in
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
            >
              Get Started
            </Link>

          </div>

        </nav>

      </header>


      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-24 text-center md:pt-32">

        {/* Background Lighting */}
        <div className="ms-glow pointer-events-none absolute left-1/2 top-10 h-[350px] w-[350px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[130px] md:h-[500px] md:w-[500px]" />

        <div className="relative z-10">

          <div className="ms-fade-up inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-xs font-medium text-violet-300 sm:text-sm">

            <Sparkles size={15} />

            Your market research workspace

          </div>

          <h1 className="ms-fade-up ms-delay-1 mx-auto mt-8 max-w-5xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">

            Discover products.

            <span className="mt-2 block bg-gradient-to-r from-violet-300 via-violet-500 to-indigo-400 bg-clip-text text-transparent">
              Make smarter decisions.
            </span>

          </h1>

          <p className="ms-fade-up ms-delay-2 mx-auto mt-7 max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">

            Research products, compare competitors,
            estimate profits and discover market opportunities.
            Everything in one intelligent workspace.

          </p>

          <div className="ms-fade-up ms-delay-3 mt-10 flex flex-wrap justify-center gap-4">

            <Link
              href="/register"
              className="group flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-4 font-semibold shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
            >

              Start for free

              <ArrowRight
                size={18}
                className="transition group-hover:translate-x-1"
              />

            </Link>

            <a
              href="#features"
              className="rounded-xl border border-white/15 bg-white/[0.03] px-7 py-4 font-semibold transition hover:border-violet-500/40 hover:bg-white/5"
            >
              Explore features
            </a>

          </div>

          <p className="mt-5 text-xs text-gray-500">
            Free account · No credit card required
          </p>

        </div>

      </section>


      {/* Dashboard Preview */}
      <section
        id="preview"
        className="relative mx-auto max-w-5xl scroll-mt-8 px-5 pb-24 md:px-8"
      >

        <div className="pointer-events-none absolute inset-x-16 top-10 h-64 rounded-full bg-violet-600/15 blur-[100px]" />

        <div className="ms-fade-up ms-delay-3 relative overflow-hidden rounded-2xl border border-violet-500/20 bg-[#111119] shadow-2xl shadow-violet-900/10">

          {/* Preview Window */}
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">

            <span className="h-3 w-3 rounded-full bg-red-400/70" />
            <span className="h-3 w-3 rounded-full bg-yellow-400/70" />
            <span className="h-3 w-3 rounded-full bg-green-400/70" />

            <span className="ml-3 text-xs text-gray-500">
              MarketScout / Dashboard Preview
            </span>

          </div>

          <div className="grid md:grid-cols-[180px_1fr]">

            {/* Preview Sidebar */}
            <div className="hidden border-r border-white/10 p-5 md:block">

              <div className="flex items-center gap-2 text-sm font-bold">

                <Image
                  src="/marketscout-logo.svg"
                  alt=""
                  width={28}
                  height={28}
                />

                MarketScout

              </div>

              <p className="mb-4 mt-9 text-[10px] tracking-widest text-gray-600">
                WORKSPACE
              </p>

              {[
                { icon: BarChart3, name: "Overview" },
                { icon: Search, name: "Products" },
                { icon: Bookmark, name: "Watchlist" },
                { icon: Calculator, name: "Calculator" },
                { icon: Layers, name: "Competitors" },
              ].map((item, index) => (
                <div
                  key={item.name}
                  className={`mb-2 flex items-center gap-3 rounded-lg p-3 text-xs ${
                    index === 0
                      ? "bg-violet-500/15 text-violet-400"
                      : "text-gray-500"
                  }`}
                >

                  <item.icon size={15} />

                  {item.name}

                </div>
              ))}

            </div>


            {/* Preview Content */}
            <div className="min-w-0 p-5 md:p-7">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>

                  <h2 className="text-xl font-bold">
                    Market Overview
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Your product research at a glance.
                  </p>

                </div>

                <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                  Demo data
                </span>

              </div>

              {/* Preview Statistics */}
              <div className="my-6 grid grid-cols-2 gap-3 lg:grid-cols-4">

                {[
                  { label: "Products", value: "10" },
                  { label: "Average Price", value: "$72.49" },
                  { label: "Total Reviews", value: "14,070" },
                  { label: "Average Rating", value: "4.5 ★" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/5 bg-[#09090f] p-4"
                  >

                    <p className="text-xs text-gray-500">
                      {stat.label}
                    </p>

                    <p className="mt-2 text-xl font-bold">
                      {stat.value}
                    </p>

                  </div>
                ))}

              </div>

              {/* Animated Chart */}
              <div className="rounded-xl border border-white/10 bg-[#09090f] p-5">

                <div className="mb-6 flex items-center justify-between">

                  <div className="flex items-center gap-2">

                    <BarChart3
                      size={18}
                      className="text-violet-400"
                    />

                    <p className="text-sm font-semibold">
                      Product Analytics
                    </p>

                  </div>

                  <span className="rounded-md bg-violet-500/15 px-3 py-1 text-xs text-violet-400">
                    Price
                  </span>

                </div>

                <div className="flex h-44 items-end justify-between gap-2 border-b border-white/10 sm:gap-4">

                  {chartData.map((item, index) => (
                    <div
                      key={item.name}
                      className="ms-bar flex-1 rounded-t-md bg-gradient-to-t from-violet-700 to-violet-400 transition hover:brightness-125"
                      style={{
                        height: `${(item.value / 150) * 100}%`,
                        animationDelay: `${0.5 + index * 0.08}s`,
                      }}
                      title={`${item.name}: $${item.value}`}
                      role="img"
                      aria-label={`${item.name}, ${item.value} US dollars`}
                    />
                  ))}

                </div>

                <div className="mt-4 flex justify-between text-[10px] text-gray-600">

                  <span>Product price comparison</span>
                  <span>USD</span>

                </div>

              </div>

            </div>

          </div>

        </div>

        <p className="mt-5 text-center text-xs text-gray-600">
          Illustrative dashboard preview using our demonstration dataset.
        </p>

      </section>


      {/* Features */}
      <section
        id="features"
        className="mx-auto max-w-7xl scroll-mt-8 px-6 py-20"
      >

        <div className="mx-auto mb-14 max-w-2xl text-center">

          <p className="text-sm font-medium tracking-widest text-violet-400">
            POWERFUL FEATURES
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">

            Everything you need to
            research smarter.

          </h2>

          <p className="mt-5 leading-relaxed text-gray-400">

            A collection of practical research tools
            designed for modern e-commerce sellers.

          </p>

        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-white/10 bg-[#111119] p-7 transition duration-300 hover:border-violet-500/50 hover:shadow-lg hover:shadow-violet-500/5 motion-safe:hover:-translate-y-1"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 transition group-hover:bg-violet-500/20">

                  <feature.icon size={24} />

                </div>

                <ArrowUpRight
                  size={17}
                  className="text-gray-600 transition group-hover:text-violet-400"
                />

              </div>

              <h3 className="mt-6 text-xl font-semibold">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-gray-400">
                {feature.description}
              </p>

            </div>
          ))}

        </div>

      </section>


      {/* Pricing */}
      <section
        id="pricing"
        className="relative mx-auto max-w-5xl scroll-mt-8 px-6 py-24"
      >

        <div className="mb-12 text-center">

          <p className="text-sm font-medium tracking-widest text-violet-400">
            FLEXIBLE MEMBERSHIPS
          </p>

          <h2 className="mt-4 text-4xl font-bold md:text-5xl">
            Simple pricing.
          </h2>

          <p className="mt-4 text-gray-400">
            Start for free and unlock more when you need it.
          </p>

        </div>

        <div className="grid gap-6 md:grid-cols-2">

          {/* Free Plan */}
          <div className="flex flex-col rounded-2xl border border-white/10 bg-[#111119] p-8">

            <h3 className="text-xl font-semibold">
              Free
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              Start exploring market opportunities.
            </p>

            <p className="my-7 text-5xl font-bold">
              $0

              <span className="text-base font-normal text-gray-500">
                {" "}/ month
              </span>
            </p>

            <div className="mb-8 space-y-4 border-t border-white/10 pt-7">

              {freeFeatures.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 text-sm text-gray-300"
                >

                  <Check
                    size={18}
                    className="shrink-0 text-violet-400"
                  />

                  {feature}

                </div>
              ))}

            </div>

            <Link
              href="/register"
              className="mt-auto block rounded-xl border border-white/15 px-6 py-3 text-center font-semibold transition hover:bg-white/5"
            >
              Get started for free
            </Link>

          </div>


          {/* Pro Plan */}
          <div className="relative flex flex-col rounded-2xl border border-violet-500/60 bg-gradient-to-b from-violet-500/10 to-[#111119] p-8 shadow-xl shadow-violet-900/10">

            <div className="flex items-center gap-2">

              <Crown
                size={22}
                className="text-yellow-400"
              />

              <h3 className="text-xl font-semibold text-violet-300">
                MarketScout Pro
              </h3>

            </div>

            <p className="mt-2 text-sm text-gray-400">
              Unlock more powerful research tools.
            </p>

            <p className="my-7 text-5xl font-bold">
              $9.99

              <span className="text-base font-normal text-gray-500">
                {" "}/ month
              </span>
            </p>

            <div className="mb-8 space-y-4 border-t border-violet-500/20 pt-7">

              {proFeatures.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 text-sm text-gray-300"
                >

                  <Check
                    size={18}
                    className="shrink-0 text-violet-400"
                  />

                  {feature}

                </div>
              ))}

            </div>

            <Link
              href="/register"
              className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500"
            >

              Get MarketScout Pro

              <ArrowRight size={17} />

            </Link>

            <p className="mt-3 text-center text-xs text-gray-500">
              Create an account, then upgrade from your dashboard.
            </p>

          </div>

        </div>

        <p className="mt-6 text-center text-xs text-gray-500">

          Development preview. Subscription payments
          are currently processed in Stripe test mode.

        </p>

      </section>


      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-24">

        <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-[#111119] px-6 py-16 text-center">

          <Image
            src="/marketscout-logo.svg"
            alt=""
            width={76}
            height={76}
            className="mx-auto mb-6"
          />

          <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
            Your next opportunity starts here.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-gray-400">

            Start researching products, exploring
            market data and making more informed decisions.

          </p>

          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-4 font-semibold transition hover:bg-violet-500"
          >

            Start exploring

            <ArrowRight size={18} />

          </Link>

        </div>

      </section>


      {/* Footer */}
      <footer className="border-t border-white/10">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-8 md:flex-row">

          <div className="flex items-center gap-2">

            <Image
              src="/marketscout-logo.svg"
              alt=""
              width={28}
              height={28}
            />

            <span className="font-bold">

              Market<span className="text-violet-500">Scout.</span>

            </span>

          </div>

          <p className="text-center text-xs text-gray-500">
            © 2026 MarketScout. Discover. Analyze. Grow.
          </p>

          <div className="flex gap-5 text-xs text-gray-500">

            <a
              href="#features"
              className="transition hover:text-white"
            >
              Features
            </a>

            <a
              href="#pricing"
              className="transition hover:text-white"
            >
              Pricing
            </a>

            <Link
              href="/login"
              className="transition hover:text-white"
            >
              Log in
            </Link>

          </div>

        </div>

      </footer>

    </main>
  );
}
