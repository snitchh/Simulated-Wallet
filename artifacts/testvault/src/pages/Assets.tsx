import { Link } from "wouter";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import { AssetIcon } from "@/components/AssetIcon";
import { useGetWallet } from "@workspace/api-client-react";

export function Assets() {
  const { data: wallet, isLoading } = useGetWallet();

  if (isLoading || !wallet) {
    return (
      <AppShell>
        <div className="flex flex-col min-h-full px-5 pt-8 animate-pulse">
          <div className="h-10 bg-secondary rounded-lg w-32 mb-6" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-secondary rounded-2xl" />
            ))}
          </div>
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

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col min-h-full px-5 pt-8"
      >
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Assets</h1>
        </header>

        <div className="flex flex-col gap-4 pb-8">
          {wallet.assets.map((asset, index) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/assets/${asset.id}`}>
                <div 
                  className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border/50 hover:border-border transition-colors cursor-pointer"
                  data-testid={`link-asset-detail-${asset.id}`}
                >
                  <AssetIcon symbol={asset.symbol} colorHex={asset.colorHex} size={44} />
                  
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-center mb-1">
                      <p className="font-bold">{asset.name}</p>
                      <p className="font-bold">{formatCurrency(asset.valueUsd)}</p>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm">
                      <p className="text-muted-foreground">{asset.holdings.toLocaleString()} {asset.symbol}</p>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-6 opacity-70">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={asset.priceChart}>
                              <YAxis domain={['dataMin', 'dataMax']} hide />
                              <Line 
                                type="monotone" 
                                dataKey="price" 
                                stroke={asset.change24hPct >= 0 ? "#22c55e" : "#ef4444"} 
                                strokeWidth={1.5} 
                                dot={false} 
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                        <p className={`font-medium ${asset.change24hPct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {asset.change24hPct > 0 ? '+' : ''}{asset.change24hPct.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </AppShell>
  );
}
