import { Router } from "express";
import { db } from "@workspace/db";
import { userPreferencesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { SavePreferencesBody } from "@workspace/api-zod";

const router = Router();

router.get("/preferences", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const [prefs] = await db
    .select()
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, req.user.id));

  if (!prefs) {
    // Return defaults
    res.json({
      id: 0,
      userId: req.user.id,
      language: "en",
      budgetRange: "moderate",
      travelStyle: "explorer",
      favoriteCategories: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return;
  }
  res.json(prefs);
});

router.put("/preferences", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const parsed = SavePreferencesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid preferences data" });
    return;
  }

  const [existing] = await db
    .select()
    .from(userPreferencesTable)
    .where(eq(userPreferencesTable.userId, req.user.id));

  if (existing) {
    const [updated] = await db
      .update(userPreferencesTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(userPreferencesTable.userId, req.user.id))
      .returning();
    res.json(updated);
  } else {
    const [created] = await db
      .insert(userPreferencesTable)
      .values({ userId: req.user.id, ...parsed.data })
      .returning();
    res.json(created);
  }
});

export default router;
