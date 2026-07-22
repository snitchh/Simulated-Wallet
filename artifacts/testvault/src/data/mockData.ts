// All prices, balances, and values are completely fictional simulation data.
// This file represents the entire state of the simulated wallet.

export const WALLET_ADDRESS = "0xDEMO...S1MUL4T10N";

export const portfolioSummary = {
  totalUsd: 84231.47,
  change24hUsd: +1847.32,
  change24hPct: +2.24,
  chartData: [
    { day: "Jun 22", value: 76400 },
    { day: "Jun 23", value: 78100 },
    { day: "Jun 24", value: 77300 },
    { day: "Jun 25", value: 79800 },
    { day: "Jun 26", value: 81200 },
    { day: "Jun 27", value: 80500 },
    { day: "Jun 28", value: 82100 },
    { day: "Jun 29", value: 81700 },
    { day: "Jun 30", value: 83400 },
    { day: "Jul 1",  value: 82900 },
    { day: "Jul 2",  value: 84200 },
    { day: "Jul 3",  value: 83800 },
    { day: "Jul 4",  value: 85100 },
    { day: "Jul 5",  value: 84600 },
    { day: "Jul 6",  value: 83200 },
    { day: "Jul 7",  value: 84900 },
    { day: "Jul 8",  value: 86100 },
    { day: "Jul 9",  value: 85400 },
    { day: "Jul 10", value: 84800 },
    { day: "Jul 11", value: 83600 },
    { day: "Jul 12", value: 84200 },
    { day: "Jul 13", value: 82900 },
    { day: "Jul 14", value: 83500 },
    { day: "Jul 15", value: 84700 },
    { day: "Jul 16", value: 85900 },
    { day: "Jul 17", value: 85200 },
    { day: "Jul 18", value: 84100 },
    { day: "Jul 19", value: 83700 },
    { day: "Jul 20", value: 84500 },
    { day: "Jul 21", value: 84231 },
  ]
};

export type Transaction = {
  id: string;
  type: "receive" | "send" | "swap";
  amountCrypto: number;
  amountUsd: number;
  timestamp: string;
  status: "confirmed" | "pending";
  note: string;
};

export type Asset = {
  id: string;
  symbol: string;
  name: string;
  colorHex: string;
  holdings: number;
  priceUsd: number;
  valueUsd: number;
  change24hPct: number;
  change24hUsd: number;
  priceChart: { day: string; price: number }[];
  transactions: Transaction[];
};

export const assets: Asset[] = [
  {
    id: "btc",
    symbol: "BTC",
    name: "Bitcoin",
    colorHex: "#F7931A",
    holdings: 0.8432,
    priceUsd: 67840.22,
    valueUsd: 57196.13,
    change24hPct: +2.81,
    change24hUsd: +1857.23,
    priceChart: [
      { day: "Jun 22", price: 64200 }, { day: "Jun 25", price: 65800 },
      { day: "Jun 28", price: 64900 }, { day: "Jul 1",  price: 66400 },
      { day: "Jul 4",  price: 67100 }, { day: "Jul 7",  price: 65700 },
      { day: "Jul 10", price: 66900 }, { day: "Jul 13", price: 65400 },
      { day: "Jul 16", price: 67500 }, { day: "Jul 19", price: 66800 },
      { day: "Jul 21", price: 67840 },
    ],
    transactions: [
      { id: "btc-1", type: "receive", amountCrypto: 0.25, amountUsd: 16960, timestamp: "2025-07-18T10:24:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "btc-2", type: "send",    amountCrypto: 0.05, amountUsd: 3392, timestamp: "2025-07-14T15:40:00Z", status: "confirmed", note: "Simulated transfer" },
      { id: "btc-3", type: "receive", amountCrypto: 0.50, amountUsd: 33920, timestamp: "2025-07-08T09:15:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "btc-4", type: "send",    amountCrypto: 0.12, amountUsd: 8141,  timestamp: "2025-07-01T18:05:00Z", status: "confirmed", note: "Simulated transfer" },
    ],
  },
  {
    id: "eth",
    symbol: "ETH",
    name: "Ethereum",
    colorHex: "#627EEA",
    holdings: 4.2150,
    priceUsd: 3412.88,
    valueUsd: 14389.30,
    change24hPct: +1.44,
    change24hUsd: +204.77,
    priceChart: [
      { day: "Jun 22", price: 3100 }, { day: "Jun 25", price: 3240 },
      { day: "Jun 28", price: 3180 }, { day: "Jul 1",  price: 3310 },
      { day: "Jul 4",  price: 3290 }, { day: "Jul 7",  price: 3200 },
      { day: "Jul 10", price: 3380 }, { day: "Jul 13", price: 3260 },
      { day: "Jul 16", price: 3440 }, { day: "Jul 19", price: 3390 },
      { day: "Jul 21", price: 3413 },
    ],
    transactions: [
      { id: "eth-1", type: "receive", amountCrypto: 2.0,  amountUsd: 6826,  timestamp: "2025-07-17T11:30:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "eth-2", type: "swap",    amountCrypto: 0.50, amountUsd: 1706,  timestamp: "2025-07-12T14:20:00Z", status: "confirmed", note: "Simulated swap" },
      { id: "eth-3", type: "receive", amountCrypto: 1.5,  amountUsd: 5119,  timestamp: "2025-07-05T08:45:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "eth-4", type: "send",    amountCrypto: 0.25, amountUsd: 853,    timestamp: "2025-06-28T17:00:00Z", status: "confirmed", note: "Simulated transfer" },
    ],
  },
  {
    id: "sol",
    symbol: "SOL",
    name: "Solana",
    colorHex: "#9945FF",
    holdings: 48.750,
    priceUsd: 178.34,
    valueUsd: 8694.08,
    change24hPct: +4.12,
    change24hUsd: +343.62,
    priceChart: [
      { day: "Jun 22", price: 155 }, { day: "Jun 25", price: 162 },
      { day: "Jun 28", price: 158 }, { day: "Jul 1",  price: 167 },
      { day: "Jul 4",  price: 171 }, { day: "Jul 7",  price: 164 },
      { day: "Jul 10", price: 170 }, { day: "Jul 13", price: 165 },
      { day: "Jul 16", price: 174 }, { day: "Jul 19", price: 171 },
      { day: "Jul 21", price: 178 },
    ],
    transactions: [
      { id: "sol-1", type: "receive", amountCrypto: 20,  amountUsd: 3567, timestamp: "2025-07-16T09:00:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "sol-2", type: "send",    amountCrypto: 5,   amountUsd: 892,   timestamp: "2025-07-10T13:15:00Z", status: "confirmed", note: "Simulated transfer" },
      { id: "sol-3", type: "receive", amountCrypto: 25,  amountUsd: 4459, timestamp: "2025-07-03T10:30:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "sol-4", type: "swap",    amountCrypto: 8,   amountUsd: 1427, timestamp: "2025-06-25T16:45:00Z", status: "confirmed", note: "Simulated swap" },
    ],
  },
  {
    id: "usdc",
    symbol: "USDC",
    name: "USD Coin",
    colorHex: "#2775CA",
    holdings: 3951.96,
    priceUsd: 1.0000,
    valueUsd: 3951.96,
    change24hPct: 0.00,
    change24hUsd: 0.00,
    priceChart: [
      { day: "Jun 22", price: 1.000 }, { day: "Jun 25", price: 1.000 },
      { day: "Jun 28", price: 1.000 }, { day: "Jul 1",  price: 1.000 },
      { day: "Jul 4",  price: 1.001 }, { day: "Jul 7",  price: 1.000 },
      { day: "Jul 10", price: 0.999 }, { day: "Jul 13", price: 1.000 },
      { day: "Jul 16", price: 1.000 }, { day: "Jul 19", price: 1.000 },
      { day: "Jul 21", price: 1.000 },
    ],
    transactions: [
      { id: "usdc-1", type: "receive", amountCrypto: 2000, amountUsd: 2000, timestamp: "2025-07-20T12:00:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "usdc-2", type: "receive", amountCrypto: 1500, amountUsd: 1500, timestamp: "2025-07-13T08:00:00Z", status: "confirmed", note: "Simulated deposit" },
      { id: "usdc-3", type: "send",    amountCrypto: 548,  amountUsd: 548,  timestamp: "2025-07-07T11:00:00Z", status: "confirmed", note: "Simulated transfer" },
      { id: "usdc-4", type: "swap",    amountCrypto: 1000, amountUsd: 1000, timestamp: "2025-06-30T14:30:00Z", status: "confirmed", note: "Simulated swap" },
    ],
  },
];

// All transactions across all assets, sorted newest first
export const allTransactions = assets
  .flatMap(a => a.transactions.map(t => ({ ...t, assetId: a.id, symbol: a.symbol, name: a.name, colorHex: a.colorHex })))
  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
