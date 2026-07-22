import { DEFAULT_ASSETS, DEFAULT_PORTFOLIO_CHART } from "./defaults.js";

interface HoldingRow {
  assetId: string;
  holdings: string;
  priceUsd: string | null;
}

interface SettingsRow {
  showPriceChanges: boolean;
}

interface TxRow {
  id: number;
  assetId: string;
  type: string;
  amountCrypto: string;
  amountUsd: string;
  txTimestamp: Date;
  note: string;
  status: string;
}

export function buildWalletState(
  userId: number,
  holdings: HoldingRow[],
  txRows: TxRow[],
  settings: SettingsRow,
) {
  const assets = DEFAULT_ASSETS.map((def) => {
    const h = holdings.find((r) => r.assetId === def.id);
    const holdingsAmt = h ? parseFloat(h.holdings) : def.defaultHoldings;
    const priceUsd =
      h?.priceUsd != null ? parseFloat(h.priceUsd) : def.defaultPriceUsd;
    const valueUsd = holdingsAmt * priceUsd;
    const change24hPct = settings.showPriceChanges ? def.change24hPct : 0;
    const change24hUsd = settings.showPriceChanges
      ? holdingsAmt * priceUsd * (def.change24hPct / 100)
      : 0;

    return {
      id: def.id,
      symbol: def.symbol,
      name: def.name,
      colorHex: def.colorHex,
      holdings: holdingsAmt,
      priceUsd,
      valueUsd,
      change24hPct,
      change24hUsd,
      priceChart: def.priceChart,
    };
  });

  const totalUsd = assets.reduce((s, a) => s + a.valueUsd, 0);
  const totalChange24hUsd = assets.reduce((s, a) => s + a.change24hUsd, 0);
  const baseTotal = totalUsd - totalChange24hUsd;
  const change24hPct =
    baseTotal > 0 ? (totalChange24hUsd / baseTotal) * 100 : 0;

  // Scale the default chart to the current total
  const defaultLast =
    DEFAULT_PORTFOLIO_CHART[DEFAULT_PORTFOLIO_CHART.length - 1].value;
  const scale = defaultLast > 0 ? totalUsd / defaultLast : 1;
  const chartData = DEFAULT_PORTFOLIO_CHART.map((p) => ({
    day: p.day,
    value: Math.round(p.value * scale),
  }));

  const transactions = txRows
    .sort(
      (a, b) =>
        new Date(b.txTimestamp).getTime() - new Date(a.txTimestamp).getTime(),
    )
    .map((tx) => {
      const def = DEFAULT_ASSETS.find((a) => a.id === tx.assetId);
      return {
        id: tx.id,
        assetId: tx.assetId,
        symbol: def?.symbol ?? tx.assetId.toUpperCase(),
        name: def?.name ?? tx.assetId,
        colorHex: def?.colorHex ?? "#888888",
        type: tx.type as "send" | "receive" | "swap",
        amountCrypto: parseFloat(tx.amountCrypto),
        amountUsd: parseFloat(tx.amountUsd),
        timestamp: tx.txTimestamp.toISOString(),
        note: tx.note,
        status: tx.status as "confirmed" | "pending",
      };
    });

  return {
    userId,
    portfolio: { totalUsd, change24hUsd: totalChange24hUsd, change24hPct, chartData },
    assets,
    transactions,
    settings: { showPriceChanges: settings.showPriceChanges },
  };
}
