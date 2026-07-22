import React, { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, Copy, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { assets, WALLET_ADDRESS } from "@/data/mockData";

export function Receive() {
  const [selectedAsset, setSelectedAsset] = useState(assets[0].id);
  const [copied, setCopied] = useState(false);

  const asset = assets.find(a => a.id === selectedAsset)!;

  const handleCopy = () => {
    navigator.clipboard.writeText(WALLET_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-secondary transition-colors" data-testid="button-back">
              <ChevronLeft size={24} />
            </button>
          </Link>
          <h1 className="font-semibold text-lg absolute left-1/2 -translate-x-1/2">Receive</h1>
          <div className="w-10" />
        </header>

        <div className="p-5 flex-1 overflow-y-auto flex flex-col items-center">
          <div className="w-full mb-8">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Select Asset</label>
            <select 
              value={selectedAsset}
              onChange={(e) => setSelectedAsset(e.target.value)}
              className="w-full bg-card border border-border rounded-xl p-4 text-lg font-semibold outline-none focus:border-primary transition-colors appearance-none"
            >
              {assets.map(a => (
                <option key={a.id} value={a.id}>{a.name} ({a.symbol})</option>
              ))}
            </select>
          </div>

          {/* QR Code Placeholder */}
          <div className="bg-white p-4 rounded-2xl mb-8 relative w-64 h-64 flex items-center justify-center border-4 border-white">
            <div 
              className="w-full h-full border border-gray-200" 
              style={{
                backgroundImage: 'repeating-linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000), repeating-linear-gradient(45deg, #000 25%, #fff 25%, #fff 75%, #000 75%, #000)',
                backgroundPosition: '0 0, 10px 10px',
                backgroundSize: '20px 20px',
                opacity: 0.8
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white p-3 rounded-lg font-bold text-black border-2 border-black text-center shadow-lg">
                <span className="block text-xl">SIMULATED</span>
                <span className="block text-sm mt-1">QR CODE</span>
              </div>
            </div>
          </div>

          <p className="text-center text-muted-foreground mb-2">Your {asset.symbol} Address</p>
          
          <div className="w-full bg-card border border-border rounded-xl p-4 flex items-center justify-between gap-4 mb-8">
            <span className="font-mono text-sm break-all text-left flex-1" data-testid="text-wallet-address">{WALLET_ADDRESS}</span>
            <button 
              onClick={handleCopy}
              className="p-3 rounded-lg bg-secondary text-foreground hover:text-primary transition-colors flex-shrink-0"
              data-testid="button-copy"
            >
              <Copy size={20} />
            </button>
          </div>
          
          <AnimatePresence>
            {copied && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-foreground text-background font-medium px-4 py-2 rounded-lg shadow-lg z-20"
              >
                Copied to clipboard!
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 p-4 rounded-xl flex gap-3 items-start w-full mt-auto">
            <AlertTriangle size={20} className="shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold mb-1">SIMULATION ONLY</p>
              <p className="opacity-90">This address is not real. Do not send actual funds here.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </AppShell>
  );
}
