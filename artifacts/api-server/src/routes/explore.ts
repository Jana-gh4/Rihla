import { Router } from "express";
import { db } from "@workspace/db";
import { placesTable } from "@workspace/db";
import { eq, or, ilike } from "drizzle-orm";
import { SearchExploreQueryParams } from "@workspace/api-zod";

const router = Router();

const SECTION_CONFIGS = [
  { category: "trending", title: "Trending Now", filter: (p: { isTrending: boolean }) => p.isTrending },
  { category: "hidden_gem", title: "Hidden Gems", filter: (p: { isHiddenGem: boolean }) => p.isHiddenGem },
  { category: "luxury", title: "Luxury Experiences", filter: (p: { isLuxury: boolean }) => p.isLuxury },
  { category: "family", title: "Family Friendly", filter: (p: { isFamilyFriendly: boolean }) => p.isFamilyFriendly },
  { category: "food", title: "Food & Dining", filter: (p: { category: string }) => p.category === "food" },
  { category: "coffee", title: "Coffee & Cafés", filter: (p: { category: string }) => p.category === "coffee" },
  { category: "heritage", title: "History & Heritage", filter: (p: { category: string }) => p.category === "heritage" },
  { category: "nature", title: "Nature & Outdoors", filter: (p: { category: string }) => p.category === "nature" },
  { category: "entertainment", title: "Entertainment", filter: (p: { category: string }) => p.category === "entertainment" },
  { category: "shopping", title: "Shopping", filter: (p: { category: string }) => p.category === "shopping" },
];

router.get("/explore", async (req, res) => {
  const allPlaces = await db.select().from(placesTable);

  const sections = SECTION_CONFIGS.map((config) => ({
    category: config.category,
    title: config.title,
    places: allPlaces.filter(config.filter as (p: typeof allPlaces[0]) => boolean),
  })).filter((s) => s.places.length > 0);

  res.json({ sections });
});

router.get("/explore/search", async (req, res) => {
  const parsed = SearchExploreQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query" });
    return;
  }

  const { q, category } = parsed.data;
  const searchTerm = `%${q}%`;

  const places = await db
    .select()
    .from(placesTable)
    .where(
      or(
        ilike(placesTable.name, searchTerm),
        ilike(placesTable.description, searchTerm),
        ilike(placesTable.location, searchTerm)
      )
    );

  const filtered = category
    ? places.filter((p) => p.category === category)
    : places;

  res.json(filtered);
});

export default router;
