import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { testUsers, assetHoldings, walletSettings, simulatedTransactions } from "@workspace/db";
import { signToken } from "../lib/token.js";
import { requireAuth } from "../middlewares/auth.js";
import { AuthRequest } from "../middlewares/auth.js";
import { DEFAULT_ASSETS, DEV_PASSWORD, ADMIN_EMAIL } from "../lib/defaults.js";

const router = Router();

// Ensure user has default data in DB
async function ensureUserDefaults(userId: number) {
  const existingHoldings = await db
    .select()
    .from(assetHoldings)
    .where(eq(assetHoldings.userId, userId));

  if (existingHoldings.length === 0) {
    // Insert default asset holdings
    for (const def of DEFAULT_ASSETS) {
      await db.insert(assetHoldings).values({
        userId,
        assetId: def.id,
        holdings: String(def.defaultHoldings),
        priceUsd: null,
      }).onConflictDoNothing();
    }
    // Insert default transactions
    for (const def of DEFAULT_ASSETS) {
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
  }

  const existingSettings = await db
    .select()
    .from(walletSettings)
    .where(eq(walletSettings.userId, userId));

  if (existingSettings.length === 0) {
    await db.insert(walletSettings).values({
      userId,
      showPriceChanges: true,
    }).onConflictDoNothing();
  }
}

// POST /api/auth/login
router.post("/auth/login", async (req, res) => {
  const { email } = req.body as { email?: string };
  if (!email || typeof email !== "string") {
    res.status(400).json({ error: "Email is required" });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await db
    .select()
    .from(testUsers)
    .where(eq(testUsers.email, normalizedEmail))
    .limit(1);

  if (user.length === 0 || !user[0].isActive || user[0].isAdmin) {
    res.status(401).json({ error: "This email is not on the test user whitelist." });
    return;
  }

  await ensureUserDefaults(user[0].id);

  const token = signToken({ id: user[0].id, email: user[0].email, isAdmin: false });
  res.json({
    token,
    user: { id: user[0].id, email: user[0].email, isAdmin: false },
  });
});

// POST /api/auth/dev-login
router.post("/auth/dev-login", async (req, res) => {
  const { password } = req.body as { password?: string };
  if (!password || password !== DEV_PASSWORD) {
    res.status(401).json({ error: "Invalid developer password." });
    return;
  }

  const admin = await db
    .select()
    .from(testUsers)
    .where(eq(testUsers.email, ADMIN_EMAIL))
    .limit(1);

  if (admin.length === 0) {
    res.status(500).json({ error: "Admin user not seeded. Contact system admin." });
    return;
  }

  const token = signToken({ id: admin[0].id, email: admin[0].email, isAdmin: true });
  res.json({
    token,
    user: { id: admin[0].id, email: admin[0].email, isAdmin: true },
  });
});

// GET /api/auth/me
router.get("/auth/me", requireAuth, (req, res) => {
  const user = (req as AuthRequest).user;
  res.json({ id: user.id, email: user.email, isAdmin: user.isAdmin });
});

export default router;
