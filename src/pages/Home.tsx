import { Link } from "react-router";
import { useBranding } from "@/contexts/BrandingContext";
import { trpc } from "@/providers/trpc";
import {
  ArrowRight,
  BarChart3,
  Globe,
  Shield,
  Zap,
  TrendingUp,
  Clock,
  CreditCard,
} from "lucide-react";

export default function Home() {
  const { branding } = useBranding();
  const { data: markets } = trpc.markets.list.useQuery(undefined, {
    refetchInterval: 5000,
  });

  const features = [
    {
      icon: Globe,
      title: "Global Markets",
      desc: "Access 50+ forex and crypto pairs from a single platform",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      desc: "Execute trades in milliseconds with our low-latency infrastructure",
    },
    {
      icon: Shield,
      title: "Bank-Grade Security",
      desc: "Your funds are protected with multi-layer security protocols",
    },
    {
      icon: BarChart3,
      title: "Advanced Charts",
      desc: "Professional trading tools with TradingView integration",
    },
    {
      icon: Clock,
      title: "24/7 Trading",
      desc: "Trade around the clock with uninterrupted market access",
    },
    {
      icon: CreditCard,
      title: "Easy Deposits",
      desc: "Fund your account instantly with multiple payment methods",
    },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl py-20 px-8 text-center">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            background: `linear-gradient(135deg, ${branding.primaryColor}, ${branding.secondaryColor})`,
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Trade the World&apos;s{" "}
            <span style={{ color: branding.primaryColor }}>Markets</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Experience institutional-grade trading with {branding.siteName}.
            Access forex, commodities, and cryptocurrencies with competitive
            spreads and advanced tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              to="/markets"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-white font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: branding.primaryColor }}
            >
              Start Trading
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border font-medium hover:bg-accent transition-colors"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Live Ticker */}
      {markets && markets.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Live Market Prices</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {markets.slice(0, 8).map((market) => (
              <Link
                key={market.symbol}
                to={`/trade/${market.symbol.replace("/", "")}`}
                className="rounded-xl border bg-card p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm">{market.symbol}</span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      (market.change24h ?? 0) >= 0
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {(market.change24h ?? 0) >= 0 ? "+" : ""}
                    {market.change24h?.toFixed(2)}%
                  </span>
                </div>
                <div className="text-lg font-bold">
                  {market.bid?.toFixed(
                    market.symbol.includes("JPY") ? 3 : 5
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Vol: {(market.volume ?? 0).toLocaleString()}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Features */}
      <section>
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">
            Why Choose {branding.siteName}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Professional trading infrastructure designed for serious traders
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border bg-card p-6 hover:shadow-md transition-shadow"
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg mb-4"
                  style={{ backgroundColor: branding.primaryColor + "15" }}
                >
                  <Icon
                    className="h-5 w-5"
                    style={{ color: branding.primaryColor }}
                  />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl py-16 px-8 text-center border">
        <h2 className="text-3xl font-bold mb-4">
          Ready to Start Trading?
        </h2>
        <p className="text-muted-foreground max-w-lg mx-auto mb-6">
          Join thousands of traders who trust {branding.siteName} for their
          trading needs. Get started in minutes.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-8 py-3 rounded-lg text-white font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: branding.primaryColor }}
        >
          Create Account
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
