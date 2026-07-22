import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownLeft, User } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import { AssetIcon } from "@/components/AssetIcon";
import { useGetWallet } from "@workspace/api-client-react";

export function Portfolio() {
  const { data: wallet, isLoading } = useGetWallet();
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!wallet) return;
    
    // Animate the portfolio value count up
    const duration = 1000;
    const steps = 30;
    const stepTime = Math.abs(Math.floor(duration / steps));
    let currentStep = 0;
    
    const target = wallet.portfolio.totalUsd;
    
    const timer = setInterval(() => {
      currentStep += 1;
      const progress = currentStep / steps;
      // easeOutQuart
      const ease = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(target * ease);
      
      if (currentStep >= steps) {
        setDisplayValue(target);
        clearInterval(timer);
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [wallet]);

  if (isLoading || !wallet) {
    return (
      <AppShell>
        <div className="flex flex-col min-h-full animate-pulse">
          <header className="px-5 pt-6 pb-2">
            <div className="h-8 bg-secondary rounded-lg w-40 mb-2" />
          </header>
          <section className="px-5 pt-4 pb-6">
            <div className="h-4 bg-secondary rounded w-24 mb-2" />
            <div className="h-12 bg-secondary rounded-lg w-48 mb-4" />
          </section>
          <section className="h-[180px] w-full mb-8 px-5">
            <div className="h-full bg-secondary rounded-xl" />
          </section>
          <section className="px-5 pb-6">
            <div className="h-6 bg-secondary rounded w-32 mb-4" />
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 bg-secondary rounded-2xl" />
              ))}
            </div>
          </section>
        </div>
      </AppShell>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const isPositive = wallet.portfolio.change24hPct >= 0;

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col min-h-full"
      >
        {/* Header */}
        <header className="px-5 pt-6 pb-2 flex justify-between items-center">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              TestVault
              <span className="text-[9px] font-bold tracking-widest uppercase bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">
                Demo
              </span>
            </h1>
          </div>
          <button className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <User size={18} />
          </button>
        </header>

        {/* Portfolio Value */}
        <section className="px-5 pt-4 pb-6">
          <p className="text-sm font-medium text-muted-foreground mb-1">Total Balance</p>
          <div className="flex items-baseline gap-2">
            <h2 
              className="text-4xl sm:text-5xl font-bold tracking-tighter"
              data-testid="text-portfolio-total"
            >
              {formatCurrency(displayValue)}
            </h2>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className={`flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-md ${isPositive ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10'}`}>
              {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
              <span data-testid="text-portfolio-change-usd">{Math.abs(wallet.portfolio.change24hUsd).toLocaleString("en-US", { style: "currency", currency: "USD" })}</span>
              <span>({Math.abs(wallet.portfolio.change24hPct).toFixed(2)}%)</span>
            </div>
            <span className="text-xs text-muted-foreground">Today</span>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="px-5 pb-8 flex gap-3">
          <Link href="/receive" className="flex-1">
            <div className="flex items-center justify-center gap-2 bg-secondary hover:bg-secondary/80 text-foreground py-3.5 rounded-2xl font-semibold transition-all active:scale-[0.98] cursor-pointer" data-testid="button-receive">
              <ArrowDownLeft size={18} />
              Receive
            </div>
          </Link>
          <Link href="/send" className="flex-1">
            <div className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground py-3.5 rounded-2xl font-semibold shadow-lg shadow-primary/20 transition-all active:scale-[0.98] cursor-pointer" data-testid="button-send">
              <ArrowUpRight size={18} />
              Send
            </div>
          </Link>
        </section>

        {/* Chart */}
        <section className="h-[180px] w-full mb-8 relative px-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={wallet.portfolio.chartData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis domain={['dataMin - 1000', 'dataMax + 1000']} hide />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorValue)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </section>

        {/* Assets List */}
        <section className="px-5 pb-6">
          <div className="flex justify-between items-end mb-4">
            <h3 className="text-lg font-bold">Your Assets</h3>
            <Link href="/assets" className="text-sm text-primary font-medium p-1 -m-1">
              See All
            </Link>
          </div>
          
          <div className="flex flex-col gap-3">
            {wallet.assets.map((asset, index) => (
              <motion.div
                key={asset.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
              >
                <Link href={`/assets/${asset.id}`}>
                  <div 
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-secondary/50 transition-colors cursor-pointer"
                    data-testid={`link-asset-${asset.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <AssetIcon symbol={asset.symbol} colorHex={asset.colorHex} size={40} />
                      <div>
                        <p className="font-semibold">{asset.name}</p>
                        <p className="text-sm text-muted-foreground">{asset.holdings.toLocaleString()} {asset.symbol}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(asset.valueUsd)}</p>
                      <p className={`text-sm font-medium ${asset.change24hPct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {asset.change24hPct > 0 ? '+' : ''}{asset.change24hPct.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </motion.div>
    </AppShell>
  );
}
