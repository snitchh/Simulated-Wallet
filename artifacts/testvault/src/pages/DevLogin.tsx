import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";

export function DevLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { devLogin } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await devLogin(password);
    } catch (err) {
      setError("Invalid developer password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppShell hideNav>
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-5 py-10 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield size={32} className="text-primary" />
              <h1 className="text-2xl font-bold">TestVault</h1>
            </div>
          </div>

          {/* Card */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Developer Access</h2>

            {/* Warning */}
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6 flex gap-3">
              <AlertTriangle size={20} className="text-yellow-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-500 mb-1">
                  Authorized Access Only
                </p>
                <p className="text-xs text-yellow-500/80">
                  This panel is for authorized developers only. All data is simulated.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                  Developer Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  data-testid="input-dev-password"
                  disabled={isLoading}
                  required
                />
              </div>

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
              >
                {isLoading ? "Authenticating..." : "Access Developer Panel"}
              </button>
            </form>
          </div>

          {/* Back Link */}
          <div className="text-center mt-6">
            <Link href="/login">
              <span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                ← Back to user login
              </span>
            </Link>
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
}
