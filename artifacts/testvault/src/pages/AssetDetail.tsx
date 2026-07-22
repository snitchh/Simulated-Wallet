import { useState } from "react";
import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { ChevronLeft, ArrowUpRight, ArrowDownLeft, ArrowLeftRight } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip } from "recharts";
import { AppShell } from "@/components/AppShell";
import { AssetIcon } from "@/components/AssetIcon";
import { useGetWallet } from "@workspace/api-client-react";

export function AssetDetail() {
  const params = useParams();
  const { data: wallet, isLoading } = useGetWallet();
  const [activeTab, setActiveTab] = useState<"chart" | "transactions">("chart");

  const asset = wallet?.assets.find((a) => a.id === params.id);
  const transactions = wallet?.transactions.filter((t) => t.assetId === asset?.id) || [];

  if (isLoading || !wallet || !asset) {
    return (
      <AppShell hideNav={true}>
        <div className="flex flex-col h-full bg-background animate-pulse">
          <header className="px-4 py-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary rounded-full" />
            <div className="h-6 bg-secondary rounded w-32" />
          </header>
          <section className="px-5 pt-4 pb-6">
            <div className="h-10 bg-secondary rounded-lg w-40 mb-4" />
            <div className="h-20 bg-secondary rounded-2xl" />
          </section>
          <section className="px-5 h-[250px]">
            <div className="h-full bg-secondary rounded-xl" />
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const isPositive = asset.change24hPct >= 0;

  return (
    <AppShell hideNav={true}>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col h-full bg-background relative"
      >
        {/* Header */}
        <header className="px-4 py-4 flex items-center gap-3 sticky top-0 bg-background/80 backdrop-blur-md z-10">
          <Link href="/">
            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-secondary transition-colors" data-testid="button-back">
              <ChevronLeft size={24} />
            </button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: asset.colorHex }} />
            <h1 className="font-semibold text-lg">{asset.name} ({asset.symbol})</h1>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto pb-28">
          {/* Price Header */}
          <section className="px-5 pt-4 pb-6">
            <h2 className="text-4xl font-bold tracking-tighter" data-testid="text-asset-price">
              {formatCurrency(asset.priceUsd)}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <span className={`font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                {isPositive ? '+' : ''}{formatCurrency(Math.abs(asset.change24hUsd))} ({isPositive ? '+' : ''}{asset.change24hPct.toFixed(2)}%)
              </span>
              <span className="text-muted-foreground text-sm">Past 24h</span>
            </div>
            
            <div className="mt-4 p-4 rounded-2xl bg-card border border-border/50 flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Your Balance</p>
                <p className="font-semibold text-lg">{asset.holdings} {asset.symbol}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground mb-1">Value</p>
                <p className="font-semibold text-lg">{formatCurrency(asset.valueUsd)}</p>
              </div>
            </div>
          </section>

          {/* Tabs */}
          <div className="px-5 mb-4">
            <div className="flex p-1 bg-secondary rounded-lg">
              <button 
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'chart' ? 'bg-background shadow text-foreground' : 'text-muted-foreground'}`}
                onClick={() => setActiveTab("chart")}
              >
                Chart
              </button>
              <button 
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'transactions' ? 'bg-background shadow text-foreground' : 'text-muted-foreground'}`}
                onClick={() => setActiveTab("transactions")}
              >
                Transactions
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="px-5">
            {activeTab === "chart" && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-[250px] w-full pt-4"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={asset.priceChart}>
                    <defs>
                      <linearGradient id={`color-${asset.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={asset.colorHex} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={asset.colorHex} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <YAxis domain={['dataMin', 'dataMax']} hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value: number) => [formatCurrency(value), "Price"]}
                      labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke={asset.colorHex} 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill={`url(#color-${asset.id})`} 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            )}

            {activeTab === "transactions" && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col gap-4 pt-2"
              >
                {transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/40">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground flex-shrink-0">
                      {tx.type === 'receive' && <ArrowDownLeft size={20} className="text-green-500" />}
                      {tx.type === 'send' && <ArrowUpRight size={20} className="text-muted-foreground" />}
                      {tx.type === 'swap' && <ArrowLeftRight size={20} className="text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold capitalize truncate">{tx.type} {asset.symbol}</p>
                      <p className="text-xs text-muted-foreground truncate">{formatDate(tx.timestamp)}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${tx.type === 'receive' ? 'text-green-500' : ''}`}>
                        {tx.type === 'receive' ? '+' : tx.type === 'send' ? '-' : ''}{tx.amountCrypto} {asset.symbol}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatCurrency(tx.amountUsd)}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-5 bg-background/90 backdrop-blur border-t border-border/50 flex gap-3 pb-safe pt-4 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
          <Link href="/receive" className="flex-1">
            <button className="w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary/80 text-foreground py-3.5 rounded-xl font-semibold transition-all">
              <ArrowDownLeft size={18} />
              Receive
            </button>
          </Link>
          <Link href="/send" className="flex-1">
            <button className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-primary/20">
              <ArrowUpRight size={18} />
              Send
            </button>
          </Link>
        </div>
      </motion.div>
    </AppShell>
  );
}
