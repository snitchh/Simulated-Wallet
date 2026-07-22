import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/AppShell";
import { Shield, Info, RefreshCw, Smartphone, LogOut, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useGetWallet } from "@workspace/api-client-react";

export function Settings() {
  const { user, logout } = useAuth();
  const { data: wallet, isLoading } = useGetWallet();
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [showBanner, setShowBanner] = useState(true);
  const [toastMessage, setToastMessage] = useState("");

  const handleReset = () => {
    setToastMessage("Simulation data reset");
    setTimeout(() => setToastMessage(""), 2000);
  };

  if (isLoading || !wallet) {
    return (
      <AppShell>
        <div className="flex flex-col min-h-full px-5 pt-8 pb-10 animate-pulse">
          <div className="h-10 bg-secondary rounded-lg w-32 mb-6" />
          <div className="space-y-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-secondary rounded-2xl" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col min-h-full px-5 pt-8 pb-10"
      >
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        </header>

        <div className="flex flex-col gap-8">
          
          {/* Account Section */}
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Account</h3>
            <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
              <div className="p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-foreground">
                  <User size={16} />
                </div>
                <div className="flex-1 flex flex-col">
                  <span className="font-medium">Email</span>
                  <span className="text-xs text-muted-foreground">{user?.email}</span>
                </div>
              </div>
              <button
                onClick={logout}
                className="w-full p-4 flex items-center gap-3 text-left hover:bg-secondary/50 transition-colors"
                data-testid="button-logout"
              >
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-foreground">
                  <LogOut size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">Sign Out</span>
                  <span className="text-xs text-muted-foreground">Return to login</span>
                </div>
              </button>
            </div>
          </section>
          
          {/* Demo Box */}
          <section className="bg-primary/10 border border-primary/20 rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 text-primary/10">
              <Shield size={100} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <Info size={18} className="text-primary" />
                <h3 className="font-bold text-primary">DEMO · SIMULATION</h3>
              </div>
              <p className="text-sm text-primary/80 leading-relaxed">
                TestVault is a crypto wallet simulator for software testing and UI prototyping purposes only. 
                It does not connect to any blockchain network and does not handle real cryptocurrency or money.
              </p>
            </div>
          </section>

          {/* Simulation Settings */}
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Simulation</h3>
            <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
              <div className="p-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-medium">Show price changes</span>
                  <span className="text-xs text-muted-foreground">
                    {wallet.settings.showPriceChanges ? "Enabled by admin" : "Disabled by admin"}
                  </span>
                </div>
                <div className={`w-12 h-6 rounded-full relative ${wallet.settings.showPriceChanges ? 'bg-primary' : 'bg-secondary'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${wallet.settings.showPriceChanges ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-medium">Auto-update prices</span>
                  <span className="text-xs text-muted-foreground">Simulate price fluctuations</span>
                </div>
                <button 
                  onClick={() => setAutoUpdate(!autoUpdate)}
                  className={`w-12 h-6 rounded-full relative transition-colors ${autoUpdate ? 'bg-primary' : 'bg-secondary'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${autoUpdate ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-medium">Show test mode banner</span>
                  <span className="text-xs text-muted-foreground">Display badge on home screen</span>
                </div>
                <button 
                  onClick={() => setShowBanner(!showBanner)}
                  className={`w-12 h-6 rounded-full relative transition-colors ${showBanner ? 'bg-primary' : 'bg-secondary'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${showBanner ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
            </div>
          </section>

          {/* Data */}
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Data</h3>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <button 
                onClick={handleReset}
                className="w-full p-4 flex items-center gap-3 text-left hover:bg-secondary/50 transition-colors"
                data-testid="button-reset-data"
              >
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-foreground">
                  <RefreshCw size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="font-medium">Reset simulation data</span>
                  <span className="text-xs text-muted-foreground">Restore defaults</span>
                </div>
              </button>
            </div>
          </section>

          {/* App Info */}
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">App Info</h3>
            <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
              <div className="p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-foreground">
                  <Smartphone size={16} />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-medium">Version</span>
                  <span className="text-xs text-muted-foreground">1.0.0 (Demo Build)</span>
                </div>
              </div>
            </div>
          </section>

        </div>
        
        {/* Toast */}
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-foreground text-background px-4 py-2 rounded-lg text-sm font-medium shadow-xl z-50 whitespace-nowrap"
          >
            {toastMessage}
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  );
}
