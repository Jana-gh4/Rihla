import { Router } from "express";
import { db } from "@workspace/db";
import {
  tripsTable,
  tripDaysTable,
  activitiesTable,
} from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  CreateTripBody,
  UpdateTripBody,
  GetTripParams,
  UpdateTripParams,
  DeleteTripParams,
} from "@workspace/api-zod";

const router = Router();

// List trips for authenticated user
router.get("/trips", async (req, res) => {
  const userId = req.isAuthenticated() ? req.user.id : null;
  if (!userId) {
    res.json([]);
    return;
  }
  const trips = await db
    .select()
    .from(tripsTable)
    .where(eq(tripsTable.userId, userId))
    .orderBy(desc(tripsTable.updatedAt));
  res.json(trips);
});

// Create trip
router.post("/trips", async (req, res) => {
  const userId = req.isAuthenticated() ? req.user.id : "guest";
  const parsed = CreateTripBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid trip data" });
    return;
  }

  const { days, ...tripData } = parsed.data;

  const [trip] = await db
    .insert(tripsTable)
    .values({
      userId,
      ...tripData,
      whyThisPlan: tripData.whyThisPlan ?? [],
    })
    .returning();

  for (const dayData of days) {
    const [tripDay] = await db
      .insert(tripDaysTable)
      .values({ tripId: trip.id, dayNumber: dayData.dayNumber })
      .returning();

    for (const act of dayData.activities) {
      await db.insert(activitiesTable).values({
        tripDayId: tripDay.id,
        ...act,
      });
    }
  }

  res.status(201).json(trip);
});

// Get trip with days and activities
router.get("/trips/:id", async (req, res) => {
  const parsed = GetTripParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid trip id" });
    return;
  }

  const userId = req.isAuthenticated() ? req.user.id : "guest";
  const [trip] = await db
    .select()
    .from(tripsTable)
    .where(
      and(
        eq(tripsTable.id, parsed.data.id),
        eq(tripsTable.userId, userId)
      )
    );

  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  const tripDays = await db
    .select()
    .from(tripDaysTable)
    .where(eq(tripDaysTable.tripId, trip.id))
    .orderBy(tripDaysTable.dayNumber);

  const daysWithActivities = await Promise.all(
    tripDays.map(async (day) => {
      const activities = await db
        .select()
        .from(activitiesTable)
        .where(eq(activitiesTable.tripDayId, day.id))
        .orderBy(activitiesTable.order);
      return { ...day, activities };
    })
  );

  res.json({ ...trip, days: daysWithActivities });
});

// Update trip
router.patch("/trips/:id", async (req, res) => {
  const paramsParsed = UpdateTripParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateTripBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }

  const userId = req.isAuthenticated() ? req.user.id : "guest";
  const [trip] = await db
    .update(tripsTable)
    .set({ ...bodyParsed.data, updatedAt: new Date() })
    .where(
      and(
        eq(tripsTable.id, paramsParsed.data.id),
        eq(tripsTable.userId, userId)
      )
    )
    .returning();

  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }
  res.json(trip);
});

// Delete trip
router.delete("/trips/:id", async (req, res) => {
  const parsed = DeleteTripParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const userId = req.isAuthenticated() ? req.user.id : "guest";
  await db
    .delete(tripsTable)
    .where(
      and(
        eq(tripsTable.id, parsed.data.id),
        eq(tripsTable.userId, userId)
      )
    );
  res.status(204).send();
});

export default router;
