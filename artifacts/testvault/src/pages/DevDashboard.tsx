import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { LogOut, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { AssetIcon } from "@/components/AssetIcon";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  useListUsers,
  useGetAdminUserWallet,
  useUpdateUserSettings,
  useUpdateUserAssets,
  useAddUserTransaction,
  useDeleteUserTransaction,
  useResetUserWallet,
  getListUsersQueryKey,
  getGetAdminUserWalletQueryKey,
} from "@workspace/api-client-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const DEFAULT_PRICES = {
  btc: 67840.22,
  eth: 3412.88,
  sol: 178.34,
  usdc: 1.0,
};

export function DevDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  // Asset holdings form state
  const [btcHoldings, setBtcHoldings] = useState("");
  const [btcPrice, setBtcPrice] = useState("");
  const [ethHoldings, setEthHoldings] = useState("");
  const [ethPrice, setEthPrice] = useState("");
  const [solHoldings, setSolHoldings] = useState("");
  const [solPrice, setSolPrice] = useState("");
  const [usdcHoldings, setUsdcHoldings] = useState("");
  const [usdcPrice, setUsdcPrice] = useState("");

  // Transaction form state
  const [txAsset, setTxAsset] = useState("btc");
  const [txType, setTxType] = useState<"send" | "receive" | "swap">("receive");
  const [txAmountCrypto, setTxAmountCrypto] = useState("");
  const [txAmountUsd, setTxAmountUsd] = useState("");
  const [txNote, setTxNote] = useState("");
  const [txTimestamp, setTxTimestamp] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [txStatus, setTxStatus] = useState<"confirmed" | "pending">("confirmed");

  // Queries
  const { data: users } = useListUsers();
  const { data: wallet, isLoading: walletLoading } = useGetAdminUserWallet(
    selectedUserId!,
    {
      query: {
        enabled: !!selectedUserId,
        queryKey: getGetAdminUserWalletQueryKey(selectedUserId!),
      },
    }
  );

  // Mutations
  const updateSettings = useUpdateUserSettings();
  const updateAssets = useUpdateUserAssets();
  const addTransaction = useAddUserTransaction();
  const deleteTransaction = useDeleteUserTransaction();
  const resetWallet = useResetUserWallet();

  // Initialize form when user is selected
  const selectedUserEmail = useMemo(() => {
    if (!selectedUserId || !users) return "";
    const u = users.find((user) => user.id === selectedUserId);
    return u?.email || "";
  }, [selectedUserId, users]);

  useMemo(() => {
    if (wallet) {
      const btcAsset = wallet.assets.find((a) => a.id === "btc");
      const ethAsset = wallet.assets.find((a) => a.id === "eth");
      const solAsset = wallet.assets.find((a) => a.id === "sol");
      const usdcAsset = wallet.assets.find((a) => a.id === "usdc");

      setBtcHoldings(btcAsset?.holdings.toString() || "0");
      setBtcPrice("");
      setEthHoldings(ethAsset?.holdings.toString() || "0");
      setEthPrice("");
      setSolHoldings(solAsset?.holdings.toString() || "0");
      setSolPrice("");
      setUsdcHoldings(usdcAsset?.holdings.toString() || "0");
      setUsdcPrice("");
    }
  }, [wallet]);

  const computedTotal = useMemo(() => {
    const btc = parseFloat(btcHoldings || "0") * (parseFloat(btcPrice) || DEFAULT_PRICES.btc);
    const eth = parseFloat(ethHoldings || "0") * (parseFloat(ethPrice) || DEFAULT_PRICES.eth);
    const sol = parseFloat(solHoldings || "0") * (parseFloat(solPrice) || DEFAULT_PRICES.sol);
    const usdc = parseFloat(usdcHoldings || "0") * (parseFloat(usdcPrice) || DEFAULT_PRICES.usdc);
    return btc + eth + sol + usdc;
  }, [btcHoldings, btcPrice, ethHoldings, ethPrice, solHoldings, solPrice, usdcHoldings, usdcPrice]);

  const handleSelectUser = (userId: number) => {
    setSelectedUserId(userId);
  };

  const handleToggleSettings = async () => {
    if (!wallet || !selectedUserId) return;
    const newValue = !wallet.settings.showPriceChanges;
    updateSettings.mutate(
      { userId: selectedUserId, data: { showPriceChanges: newValue } },
      {
        onSuccess: () => {
          toast({ title: "Settings updated" });
          queryClient.invalidateQueries({
            queryKey: getGetAdminUserWalletQueryKey(selectedUserId),
          });
        },
      }
    );
  };

  const handleSaveAssets = async () => {
    if (!selectedUserId) return;

    const assets = [
      {
        assetId: "btc",
        holdings: parseFloat(btcHoldings || "0"),
        priceUsd: btcPrice ? parseFloat(btcPrice) : null,
      },
      {
        assetId: "eth",
        holdings: parseFloat(ethHoldings || "0"),
        priceUsd: ethPrice ? parseFloat(ethPrice) : null,
      },
      {
        assetId: "sol",
        holdings: parseFloat(solHoldings || "0"),
        priceUsd: solPrice ? parseFloat(solPrice) : null,
      },
      {
        assetId: "usdc",
        holdings: parseFloat(usdcHoldings || "0"),
        priceUsd: usdcPrice ? parseFloat(usdcPrice) : null,
      },
    ];

    updateAssets.mutate(
      { userId: selectedUserId, data: { assets } },
      {
        onSuccess: () => {
          toast({ title: "Asset holdings updated" });
          queryClient.invalidateQueries({
            queryKey: getGetAdminUserWalletQueryKey(selectedUserId),
          });
        },
      }
    );
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;

    addTransaction.mutate(
      {
        userId: selectedUserId,
        data: {
          assetId: txAsset,
          type: txType,
          amountCrypto: parseFloat(txAmountCrypto),
          amountUsd: parseFloat(txAmountUsd),
          timestamp: new Date(txTimestamp).toISOString(),
          note: txNote,
          status: txStatus,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Transaction added" });
          setTxAmountCrypto("");
          setTxAmountUsd("");
          setTxNote("");
          queryClient.invalidateQueries({
            queryKey: getGetAdminUserWalletQueryKey(selectedUserId),
          });
        },
      }
    );
  };

  const handleDeleteTransaction = (txId: number) => {
    if (!selectedUserId) return;
    deleteTransaction.mutate(
      { userId: selectedUserId, txId },
      {
        onSuccess: () => {
          toast({ title: "Transaction removed" });
          queryClient.invalidateQueries({
            queryKey: getGetAdminUserWalletQueryKey(selectedUserId),
          });
        },
      }
    );
  };

  const handleResetWallet = () => {
    if (!selectedUserId) return;
    resetWallet.mutate(
      { userId: selectedUserId },
      {
        onSuccess: () => {
          toast({ title: "Wallet reset to defaults" });
          setResetDialogOpen(false);
          queryClient.invalidateQueries({
            queryKey: getGetAdminUserWalletQueryKey(selectedUserId),
          });
        },
      }
    );
  };

  return (
    <AppShell hideNav>
      <div className="min-h-[100dvh] w-full bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card px-5 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold">Developer Panel</h1>
            <span className="text-xs font-bold tracking-widest uppercase bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full border border-yellow-500/20">
              SIMULATION ADMIN
            </span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </header>

        <div className="max-w-7xl mx-auto px-5 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: User Selector */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-bold mb-4">Test Users</h2>
              <div className="flex flex-col gap-2">
                {users?.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => handleSelectUser(u.id)}
                    className={`p-4 rounded-xl text-left transition-colors ${
                      selectedUserId === u.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border hover:bg-secondary/50"
                    }`}
                  >
                    <p className="font-medium text-sm truncate">{u.email}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Wallet Editor */}
            <div className="lg:col-span-2">
              {!selectedUserId ? (
                <div className="text-center py-20 text-muted-foreground">
                  Select a user to view and edit their wallet
                </div>
              ) : walletLoading ? (
                <div className="text-center py-20">
                  <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-muted-foreground text-sm">Loading wallet...</p>
                </div>
              ) : wallet ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-8"
                >
                  <div>
                    <h2 className="text-lg font-bold mb-1">{selectedUserEmail}</h2>
                    <p className="text-sm text-muted-foreground">User ID: {wallet.userId}</p>
                  </div>

                  {/* Balance Section */}
                  <section className="bg-card border border-border rounded-2xl p-6">
                    <h3 className="font-bold mb-4">Simulated Balance</h3>
                    <div className="text-3xl font-bold mb-6">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(computedTotal)}
                    </div>

                    <div className="flex flex-col gap-4">
                      {/* BTC */}
                      <div className="flex items-center gap-3 p-4 bg-background rounded-xl">
                        <AssetIcon symbol="BTC" colorHex="#F7931A" size={40} />
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Holdings</label>
                            <input
                              type="number"
                              step="0.00000001"
                              value={btcHoldings}
                              onChange={(e) => setBtcHoldings(e.target.value)}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Price Override (USD)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={btcPrice}
                              onChange={(e) => setBtcPrice(e.target.value)}
                              placeholder={DEFAULT_PRICES.btc.toString()}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Value USD</label>
                            <div className="px-3 py-2 bg-muted rounded-lg text-sm font-medium">
                              {new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency: "USD",
                              }).format(
                                parseFloat(btcHoldings || "0") *
                                  (parseFloat(btcPrice) || DEFAULT_PRICES.btc)
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ETH */}
                      <div className="flex items-center gap-3 p-4 bg-background rounded-xl">
                        <AssetIcon symbol="ETH" colorHex="#627EEA" size={40} />
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Holdings</label>
                            <input
                              type="number"
                              step="0.0001"
                              value={ethHoldings}
                              onChange={(e) => setEthHoldings(e.target.value)}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Price Override (USD)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={ethPrice}
                              onChange={(e) => setEthPrice(e.target.value)}
                              placeholder={DEFAULT_PRICES.eth.toString()}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Value USD</label>
                            <div className="px-3 py-2 bg-muted rounded-lg text-sm font-medium">
                              {new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency: "USD",
                              }).format(
                                parseFloat(ethHoldings || "0") *
                                  (parseFloat(ethPrice) || DEFAULT_PRICES.eth)
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* SOL */}
                      <div className="flex items-center gap-3 p-4 bg-background rounded-xl">
                        <AssetIcon symbol="SOL" colorHex="#9945FF" size={40} />
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Holdings</label>
                            <input
                              type="number"
                              step="0.001"
                              value={solHoldings}
                              onChange={(e) => setSolHoldings(e.target.value)}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Price Override (USD)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={solPrice}
                              onChange={(e) => setSolPrice(e.target.value)}
                              placeholder={DEFAULT_PRICES.sol.toString()}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Value USD</label>
                            <div className="px-3 py-2 bg-muted rounded-lg text-sm font-medium">
                              {new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency: "USD",
                              }).format(
                                parseFloat(solHoldings || "0") *
                                  (parseFloat(solPrice) || DEFAULT_PRICES.sol)
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* USDC */}
                      <div className="flex items-center gap-3 p-4 bg-background rounded-xl">
                        <AssetIcon symbol="USDC" colorHex="#2775CA" size={40} />
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Holdings</label>
                            <input
                              type="number"
                              step="0.01"
                              value={usdcHoldings}
                              onChange={(e) => setUsdcHoldings(e.target.value)}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Price Override (USD)
                            </label>
                            <input
                              type="number"
                              step="0.0001"
                              value={usdcPrice}
                              onChange={(e) => setUsdcPrice(e.target.value)}
                              placeholder={DEFAULT_PRICES.usdc.toString()}
                              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Value USD</label>
                            <div className="px-3 py-2 bg-muted rounded-lg text-sm font-medium">
                              {new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency: "USD",
                              }).format(
                                parseFloat(usdcHoldings || "0") *
                                  (parseFloat(usdcPrice) || DEFAULT_PRICES.usdc)
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleSaveAssets}
                      disabled={updateAssets.isPending}
                      className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
                    >
                      {updateAssets.isPending ? "Saving..." : "Save Asset Changes"}
                    </button>
                  </section>

                  {/* Settings Section */}
                  <section className="bg-card border border-border rounded-2xl p-6">
                    <h3 className="font-bold mb-4">Simulation Settings</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Show price changes</span>
                      <button
                        onClick={handleToggleSettings}
                        disabled={updateSettings.isPending}
                        className={`w-12 h-6 rounded-full relative transition-colors ${
                          wallet.settings.showPriceChanges ? "bg-primary" : "bg-secondary"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                            wallet.settings.showPriceChanges ? "translate-x-6" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  </section>

                  {/* Transactions Section */}
                  <section className="bg-card border border-border rounded-2xl p-6">
                    <h3 className="font-bold mb-4">Simulated Transactions</h3>

                    {/* Add Transaction Form */}
                    <form onSubmit={handleAddTransaction} className="mb-6 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Asset</label>
                          <select
                            value={txAsset}
                            onChange={(e) => setTxAsset(e.target.value)}
                            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm"
                            data-testid="select-tx-asset"
                          >
                            <option value="btc">BTC</option>
                            <option value="eth">ETH</option>
                            <option value="sol">SOL</option>
                            <option value="usdc">USDC</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Type</label>
                          <select
                            value={txType}
                            onChange={(e) => setTxType(e.target.value as any)}
                            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm"
                            data-testid="select-tx-type"
                          >
                            <option value="receive">Received</option>
                            <option value="send">Sent</option>
                            <option value="swap">Swapped</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">
                            Amount (Crypto)
                          </label>
                          <input
                            type="number"
                            step="0.00000001"
                            value={txAmountCrypto}
                            onChange={(e) => setTxAmountCrypto(e.target.value)}
                            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm"
                            data-testid="input-tx-amount-crypto"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Amount (USD)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={txAmountUsd}
                            onChange={(e) => setTxAmountUsd(e.target.value)}
                            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm"
                            data-testid="input-tx-amount-usd"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Note</label>
                        <input
                          type="text"
                          value={txNote}
                          onChange={(e) => setTxNote(e.target.value)}
                          className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm"
                          data-testid="input-tx-note"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Timestamp</label>
                          <input
                            type="datetime-local"
                            value={txTimestamp}
                            onChange={(e) => setTxTimestamp(e.target.value)}
                            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm"
                            data-testid="input-tx-timestamp"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Status</label>
                          <select
                            value={txStatus}
                            onChange={(e) => setTxStatus(e.target.value as any)}
                            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="pending">Pending</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={addTransaction.isPending}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-2.5 rounded-lg font-medium transition-all disabled:opacity-50 text-sm"
                        data-testid="button-add-tx"
                      >
                        {addTransaction.isPending ? "Adding..." : "Add Transaction"}
                      </button>
                    </form>

                    {/* Transaction List */}
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {wallet.transactions
                        .slice()
                        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                        .map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center gap-3 p-3 bg-background rounded-lg"
                          >
                            <AssetIcon symbol={tx.symbol} colorHex={tx.colorHex} size={32} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className={`text-xs font-medium px-2 py-0.5 rounded ${
                                    tx.type === "receive"
                                      ? "bg-green-500/10 text-green-500"
                                      : tx.type === "send"
                                      ? "bg-muted text-muted-foreground"
                                      : "bg-primary/10 text-primary"
                                  }`}
                                >
                                  {tx.type}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(tx.timestamp).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                              <p className="text-sm font-medium truncate">
                                {tx.amountCrypto} {tx.symbol} · ${tx.amountUsd.toFixed(2)}
                              </p>
                              {tx.note && <p className="text-xs text-muted-foreground truncate">{tx.note}</p>}
                            </div>
                            <button
                              onClick={() => handleDeleteTransaction(tx.id)}
                              className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                              data-testid={`button-delete-tx-${tx.id}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                    </div>
                  </section>

                  {/* Danger Zone */}
                  <section className="bg-destructive/5 border border-destructive/20 rounded-2xl p-6">
                    <h3 className="font-bold text-destructive mb-4">Danger Zone</h3>
                    <button
                      onClick={() => setResetDialogOpen(true)}
                      className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground py-3 rounded-xl font-semibold transition-all"
                    >
                      Reset Wallet to Defaults
                    </button>
                  </section>
                </motion.div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Wallet?</AlertDialogTitle>
            <AlertDialogDescription>
              This will reset all assets, transactions, and settings to default values for this user.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetWallet} className="bg-destructive hover:bg-destructive/90">
              Reset Wallet
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
