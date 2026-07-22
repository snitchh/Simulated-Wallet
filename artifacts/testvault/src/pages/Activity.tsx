import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useGetWallet } from "@workspace/api-client-react";
import { allTransactions } from "@/data/mockData";

type FilterType = "all" | "receive" | "send" | "swap";

export function Activity() {
  const { data: wallet, isLoading } = useGetWallet();
  const [filter, setFilter] = useState<FilterType>("all");

  if (isLoading || !wallet) {
    return (
      <AppShell>
        <div className="flex flex-col min-h-full px-5 pt-8 animate-pulse">
          <div className="h-10 bg-secondary rounded-lg w-32 mb-6" />
          <div className="flex gap-2 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 bg-secondary rounded-full w-24" />
            ))}
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-secondary rounded-2xl" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  const filteredTxs = wallet.transactions.filter((tx) =>
    filter === "all" ? true : tx.type === filter
  );

  // Group by date
  const groupedTxs = filteredTxs.reduce((groups, tx) => {
    const date = new Date(tx.timestamp);
    const today = new Date();
    
    let dateLabel = "";
    if (date.toDateString() === today.toDateString()) {
      dateLabel = "Today";
    } else {
      dateLabel = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }

    if (!groups[dateLabel]) {
      groups[dateLabel] = [];
    }
    groups[dateLabel].push(tx);
    return groups;
  }, {} as Record<string, typeof allTransactions>);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const tabs: {id: FilterType, label: string}[] = [
    { id: "all", label: "All" },
    { id: "receive", label: "Received" },
    { id: "send", label: "Sent" },
    { id: "swap", label: "Swapped" },
  ];

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col min-h-full px-5 pt-8"
      >
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Activity</h1>
        </header>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === tab.id 
                  ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20' 
                  : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-6 pb-8">
          {Object.entries(groupedTxs).length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              No transactions found.
            </div>
          ) : (
            Object.entries(groupedTxs).map(([date, txs], groupIndex) => (
              <motion.div 
                key={date}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: groupIndex * 0.1 }}
              >
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">{date}</h3>
                <div className="flex flex-col gap-4">
                  {txs.map((tx) => (
                    <div key={tx.id} className="flex items-center gap-3 p-3 -mx-3 rounded-2xl hover:bg-card/50 transition-colors">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-foreground">
                          {tx.type === 'receive' && <ArrowDownLeft size={22} className="text-green-500" />}
                          {tx.type === 'send' && <ArrowUpRight size={22} className="text-muted-foreground" />}
                          {tx.type === 'swap' && <ArrowLeftRight size={22} className="text-primary" />}
                        </div>
                        <div 
                          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-background font-bold text-[8px] text-white"
                          style={{ backgroundColor: tx.colorHex }}
                        >
                          {tx.symbol.slice(0, 1)}
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold capitalize truncate">
                          {tx.type === 'receive' ? 'Received' : tx.type === 'send' ? 'Sent' : 'Swapped'} {tx.name}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                          Confirmed
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className={`font-semibold ${tx.type === 'receive' ? 'text-green-500' : ''}`}>
                          {tx.type === 'receive' ? '+' : tx.type === 'send' ? '-' : ''}{tx.amountCrypto} {tx.symbol}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">{formatCurrency(tx.amountUsd)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </AppShell>
  );
}
