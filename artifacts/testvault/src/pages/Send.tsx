import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, AlertTriangle, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { assets } from "@/data/mockData";

export function Send() {
  const [_, setLocation] = useLocation();
  const [selectedAsset, setSelectedAsset] = useState(assets[0].id);
  const [amount, setAmount] = useState("");
  const [address, setAddress] = useState("");
  const [step, setStep] = useState<"form" | "confirm" | "success">("form");

  const asset = assets.find(a => a.id === selectedAsset)!;
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      setAmount(val);
    }
  };

  const amountUsd = parseFloat(amount || "0") * asset.priceUsd;

  const handleReview = () => {
    if (parseFloat(amount) > 0 && address.length > 5) {
      setStep("confirm");
    }
  };

  const handleConfirm = () => {
    setStep("success");
    setTimeout(() => {
      setLocation("/");
    }, 2500);
  };

  return (
    <AppShell hideNav={true}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col h-full relative"
      >
        <header className="px-4 py-4 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur z-10 border-b border-border/20">
          <Link href="/">
            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-secondary transition-colors">
              <ChevronLeft size={24} />
            </button>
          </Link>
          <h1 className="font-semibold text-lg absolute left-1/2 -translate-x-1/2">Send</h1>
          <div className="w-10" />
        </header>

        <div className="p-5 flex-1 overflow-y-auto pb-32">
          <AnimatePresence mode="wait">
            {step === "form" && (
              <motion.div 
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6"
              >
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 p-4 rounded-xl flex gap-3 items-start">
                  <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold mb-1">SIMULATION ONLY</p>
                    <p className="opacity-90">No real transaction will be executed. This is a testing sandbox.</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Asset</label>
                  <select 
                    value={selectedAsset}
                    onChange={(e) => setSelectedAsset(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl p-4 text-lg font-semibold outline-none focus:border-primary transition-colors appearance-none"
                    data-testid="select-asset"
                  >
                    {assets.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({a.symbol})</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between">
                    <label className="text-sm font-medium text-muted-foreground">Amount</label>
                    <span className="text-sm text-muted-foreground">Balance: {asset.holdings} {asset.symbol}</span>
                  </div>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={amount}
                      onChange={handleAmountChange}
                      placeholder="0.00"
                      className="w-full bg-card border border-border rounded-xl p-4 text-3xl font-bold outline-none focus:border-primary transition-colors"
                      data-testid="input-amount"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                      <span className="font-bold text-muted-foreground">{asset.symbol}</span>
                      <button 
                        onClick={() => setAmount(asset.holdings.toString())}
                        className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded"
                      >
                        MAX
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground mt-1">
                    ≈ ${amountUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Recipient Address</label>
                  <input 
                    type="text" 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Simulated Address (0x...)"
                    className="w-full bg-card border border-border rounded-xl p-4 text-sm font-mono outline-none focus:border-primary transition-colors"
                    data-testid="input-address"
                  />
                </div>
              </motion.div>
            )}

            {step === "confirm" && (
              <motion.div 
                key="confirm"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6"
              >
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <p className="text-muted-foreground mb-2">You are sending</p>
                  <h2 className="text-4xl font-bold tracking-tighter mb-1">{amount} {asset.symbol}</h2>
                  <p className="text-lg font-medium text-muted-foreground">≈ ${amountUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>

                <div className="bg-card border border-border rounded-xl p-1 divide-y divide-border">
                  <div className="p-4 flex flex-col gap-1">
                    <span className="text-sm text-muted-foreground">To</span>
                    <span className="font-mono text-sm break-all">{address}</span>
                  </div>
                  <div className="p-4 flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Network Fee (Simulated)</span>
                    <span className="font-medium">≈ $0.00</span>
                  </div>
                </div>
                
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 p-4 rounded-xl text-center text-sm font-medium">
                  SIMULATION ONLY
                </div>
              </motion.div>
            )}

            {step === "success" && (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center gap-4 py-20 text-center"
              >
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 }}
                >
                  <CheckCircle2 size={80} className="text-primary" />
                </motion.div>
                <h2 className="text-2xl font-bold mt-4">Simulated Send</h2>
                <p className="text-muted-foreground max-w-[250px]">Your simulated transaction has been "broadcast" successfully.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {step !== "success" && (
          <div className="absolute bottom-0 left-0 right-0 p-5 bg-background/90 backdrop-blur border-t border-border/50 pb-safe pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
            {step === "form" ? (
              <button 
                onClick={handleReview}
                disabled={!parseFloat(amount) || address.length < 5}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary text-primary-foreground py-4 rounded-xl font-semibold transition-all shadow-lg shadow-primary/20"
                data-testid="button-review"
              >
                Review
              </button>
            ) : (
              <div className="flex gap-3">
                <button 
                  onClick={() => setStep("form")}
                  className="flex-1 bg-secondary hover:bg-secondary/80 text-foreground py-4 rounded-xl font-semibold transition-all"
                >
                  Back
                </button>
                <button 
                  onClick={handleConfirm}
                  className="flex-[2] bg-primary hover:bg-primary/90 text-primary-foreground py-4 rounded-xl font-semibold transition-all shadow-lg shadow-primary/20"
                  data-testid="button-confirm"
                >
                  Confirm Send
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </AppShell>
  );
}
