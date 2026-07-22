import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";

export function Login() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(email);
    } catch (err) {
      setError("This email is not on the whitelist.");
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              <span className="text-xs font-bold tracking-widest uppercase text-primary">
                DEMO · SIMULATION
              </span>
            </div>
          </div>

          {/* Card */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-2">Sign In to TestVault</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Enter your whitelisted test email to access the simulated wallet.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  data-testid="input-email"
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
                data-testid="button-signin"
              >
                {isLoading ? "Signing In..." : "Sign In"}
              </button>
            </form>
          </div>

          {/* Dev Link */}
          <div className="text-center mt-6">
            <Link href="/dev-login">
              <span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Developer access →
              </span>
            </Link>
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
}
