import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "@workspace/db";
import { testUsers, assetHoldings, walletSettings, simulatedTransactions } from "@workspace/db";
import { requireAdmin } from "../middlewares/auth.js";
import { buildWalletState } from "../lib/walletBuilder.js";
import { DEFAULT_ASSETS } from "../lib/defaults.js";

const router = Router();

// All admin routes require admin auth
router.use(requireAdmin);

// GET /api/admin/users
router.get("/admin/users", async (_req, res) => {
  const users = await db
    .select()
    .from(testUsers)
    .where(eq(testUsers.isAdmin, false));

  res.json(
    users.map((u) => ({ id: u.id, email: u.email, isActive: u.isActive })),
  );
});

// GET /api/admin/users/:userId/wallet
router.get("/admin/users/:userId/wallet", async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid userId" }); return; }

  const [holdings, settings, txRows] = await Promise.all([
    db.select().from(assetHoldings).where(eq(assetHoldings.userId, userId)),
    db.select().from(walletSettings).where(eq(walletSettings.userId, userId)).limit(1),
    db.select().from(simulatedTransactions).where(eq(simulatedTransactions.userId, userId)),
  ]);

  const effectiveSettings = settings[0] ?? { showPriceChanges: true };
  res.json(buildWalletState(userId, holdings, txRows, effectiveSettings));
});

// PUT /api/admin/users/:userId/settings
router.put("/admin/users/:userId/settings", async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid userId" }); return; }

  const { showPriceChanges } = req.body as { showPriceChanges: boolean };

  const existing = await db
    .select()
    .from(walletSettings)
    .where(eq(walletSettings.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(walletSettings)
      .set({ showPriceChanges, updatedAt: new Date() })
      .where(eq(walletSettings.userId, userId));
  } else {
    await db.insert(walletSettings).values({ userId, showPriceChanges });
  }

  res.json({ showPriceChanges });
});

// PUT /api/admin/users/:userId/assets
router.put("/admin/users/:userId/assets", async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid userId" }); return; }

  const { assets } = req.body as {
    assets: { assetId: string; holdings: number; priceUsd?: number | null }[];
  };

  for (const item of assets) {
    const existing = await db
      .select()
      .from(assetHoldings)
      .where(and(eq(assetHoldings.userId, userId), eq(assetHoldings.assetId, item.assetId)))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(assetHoldings)
        .set({
          holdings: String(item.holdings),
          priceUsd: item.priceUsd != null ? String(item.priceUsd) : null,
          updatedAt: new Date(),
        })
        .where(and(eq(assetHoldings.userId, userId), eq(assetHoldings.assetId, item.assetId)));
    } else {
      await db.insert(assetHoldings).values({
        userId,
        assetId: item.assetId,
        holdings: String(item.holdings),
        priceUsd: item.priceUsd != null ? String(item.priceUsd) : null,
      });
    }
  }

  // Return updated asset list
  const [holdings, settings] = await Promise.all([
    db.select().from(assetHoldings).where(eq(assetHoldings.userId, userId)),
    db.select().from(walletSettings).where(eq(walletSettings.userId, userId)).limit(1),
  ]);

  const effectiveSettings = settings[0] ?? { showPriceChanges: true };
  const walletState = buildWalletState(userId, holdings, [], effectiveSettings);
  res.json(walletState.assets);
});

// POST /api/admin/users/:userId/transactions
router.post("/admin/users/:userId/transactions", async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid userId" }); return; }

  const { assetId, type, amountCrypto, amountUsd, timestamp, note, status } = req.body as {
    assetId: string;
    type: string;
    amountCrypto: number;
    amountUsd: number;
    timestamp: string;
    note: string;
    status?: string;
  };

  const [inserted] = await db
    .insert(simulatedTransactions)
    .values({
      userId,
      assetId,
      type,
      amountCrypto: String(amountCrypto),
      amountUsd: String(amountUsd),
      txTimestamp: new Date(timestamp),
      note: note ?? "",
      status: status ?? "confirmed",
    })
    .returning();

  const def = DEFAULT_ASSETS.find((a) => a.id === inserted.assetId);
  res.status(201).json({
    id: inserted.id,
    assetId: inserted.assetId,
    symbol: def?.symbol ?? inserted.assetId.toUpperCase(),
    name: def?.name ?? inserted.assetId,
    colorHex: def?.colorHex ?? "#888888",
    type: inserted.type,
    amountCrypto: parseFloat(inserted.amountCrypto),
    amountUsd: parseFloat(inserted.amountUsd),
    timestamp: inserted.txTimestamp.toISOString(),
    note: inserted.note,
    status: inserted.status,
  });
});

// DELETE /api/admin/users/:userId/transactions/:txId
router.delete("/admin/users/:userId/transactions/:txId", async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  const txId = parseInt(req.params.txId, 10);
  if (isNaN(userId) || isNaN(txId)) { res.status(400).json({ error: "Invalid params" }); return; }

  await db
    .delete(simulatedTransactions)
    .where(and(eq(simulatedTransactions.id, txId), eq(simulatedTransactions.userId, userId)));

  res.json({ success: true });
});

// POST /api/admin/users/:userId/reset
router.post("/admin/users/:userId/reset", async (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) { res.status(400).json({ error: "Invalid userId" }); return; }

  // Delete existing data
  await db.delete(assetHoldings).where(eq(assetHoldings.userId, userId));
  await db.delete(simulatedTransactions).where(eq(simulatedTransactions.userId, userId));
  await db.delete(walletSettings).where(eq(walletSettings.userId, userId));

  // Re-insert defaults
  for (const def of DEFAULT_ASSETS) {
    await db.insert(assetHoldings).values({
      userId,
      assetId: def.id,
      holdings: String(def.defaultHoldings),
      priceUsd: null,
    });
    for (const tx of def.transactions) {
      await db.insert(simulatedTransactions).values({
        userId,
        assetId: def.id,
        type: tx.type,
        amountCrypto: String(tx.amountCrypto),
        amountUsd: String(tx.amountUsd),
        txTimestamp: new Date(tx.timestamp),
        note: tx.note,
        status: tx.status,
      });
    }
  }
  await db.insert(walletSettings).values({ userId, showPriceChanges: true });

  const [holdings, settings, txRows] = await Promise.all([
    db.select().from(assetHoldings).where(eq(assetHoldings.userId, userId)),
    db.select().from(walletSettings).where(eq(walletSettings.userId, userId)).limit(1),
    db.select().from(simulatedTransactions).where(eq(simulatedTransactions.userId, userId)),
  ]);

  res.json(buildWalletState(userId, holdings, txRows, settings[0]!));
});

export default router;
