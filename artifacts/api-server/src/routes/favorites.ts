import { Router } from "express";
import { db } from "@workspace/db";
import { favoritesTable, placesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { AddFavoriteBody, RemoveFavoriteParams } from "@workspace/api-zod";

const router = Router();

router.get("/favorites", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.json([]);
    return;
  }
  const results = await db
    .select({
      id: favoritesTable.id,
      placeId: favoritesTable.placeId,
      placeName: placesTable.name,
      placeCategory: placesTable.category,
      placeImageUrl: placesTable.imageUrl,
      placeLocation: placesTable.location,
      createdAt: favoritesTable.createdAt,
    })
    .from(favoritesTable)
    .innerJoin(placesTable, eq(favoritesTable.placeId, placesTable.id))
    .where(eq(favoritesTable.userId, req.user.id));

  res.json(results);
});

router.post("/favorites", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const parsed = AddFavoriteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }

  // Check if already favorited
  const [existing] = await db
    .select()
    .from(favoritesTable)
    .where(
      and(
        eq(favoritesTable.userId, req.user.id),
        eq(favoritesTable.placeId, parsed.data.placeId)
      )
    );

  if (existing) {
    res.status(201).json(existing);
    return;
  }

  const [fav] = await db
    .insert(favoritesTable)
    .values({ userId: req.user.id, placeId: parsed.data.placeId })
    .returning();

  res.status(201).json(fav);
});

router.delete("/favorites/:id", async (req, res) => {
  const parsed = RemoveFavoriteParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  await db
    .delete(favoritesTable)
    .where(
      and(
        eq(favoritesTable.id, parsed.data.id),
        eq(favoritesTable.userId, req.user.id)
      )
    );
  res.status(204).send();
});

export default router;
