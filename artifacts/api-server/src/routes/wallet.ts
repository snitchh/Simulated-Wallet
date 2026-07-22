import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { assetHoldings, walletSettings, simulatedTransactions } from "@workspace/db";
import { requireAuth } from "../middlewares/auth.js";
import { AuthRequest } from "../middlewares/auth.js";
import { buildWalletState } from "../lib/walletBuilder.js";

const router = Router();

// GET /api/wallet
router.get("/wallet", requireAuth, async (req, res) => {
  const user = (req as AuthRequest).user;

  const [holdings, settings, txRows] = await Promise.all([
    db.select().from(assetHoldings).where(eq(assetHoldings.userId, user.id)),
    db.select().from(walletSettings).where(eq(walletSettings.userId, user.id)).limit(1),
    db.select().from(simulatedTransactions).where(eq(simulatedTransactions.userId, user.id)),
  ]);

  const effectiveSettings = settings[0] ?? { showPriceChanges: true };

  res.json(buildWalletState(user.id, holdings, txRows, effectiveSettings));
});

export default router;
