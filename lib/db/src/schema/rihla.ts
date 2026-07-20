import {
  pgTable,
  serial,
  text,
  integer,
  real,
  timestamp,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Places / Attractions (curated Riyadh data)
export const placesTable = pgTable("places", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  description: text("description").notNull(),
  descriptionAr: text("description_ar"),
  category: text("category").notNull(), // food, coffee, heritage, entertainment, shopping, nature, luxury, hidden_gem
  imageUrl: text("image_url").notNull(),
  rating: real("rating").notNull().default(4.0),
  location: text("location").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  openingHours: text("opening_hours"),
  website: text("website"),
  phone: text("phone"),
  isHiddenGem: boolean("is_hidden_gem").notNull().default(false),
  isTrending: boolean("is_trending").notNull().default(false),
  isLuxury: boolean("is_luxury").notNull().default(false),
  isFamilyFriendly: boolean("is_family_friendly").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPlaceSchema = createInsertSchema(placesTable).omit({ id: true, createdAt: true });
export type InsertPlace = z.infer<typeof insertPlaceSchema>;
export type Place = typeof placesTable.$inferSelect;

// Trips
export const tripsTable = pgTable("trips", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  estimatedBudget: text("estimated_budget").notNull(),
  durationDays: integer("duration_days").notNull(),
  localSecret: text("local_secret"),
  whyThisPlan: jsonb("why_this_plan").$type<string[]>().notNull().default([]),
  coverImageUrl: text("cover_image_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTripSchema = createInsertSchema(tripsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTrip = z.infer<typeof insertTripSchema>;
export type Trip = typeof tripsTable.$inferSelect;

// Trip Days
export const tripDaysTable = pgTable("trip_days", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull().references(() => tripsTable.id, { onDelete: "cascade" }),
  dayNumber: integer("day_number").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTripDaySchema = createInsertSchema(tripDaysTable).omit({ id: true, createdAt: true });
export type InsertTripDay = z.infer<typeof insertTripDaySchema>;
export type TripDay = typeof tripDaysTable.$inferSelect;

// Activities
export const activitiesTable = pgTable("activities", {
  id: serial("id").primaryKey(),
  tripDayId: integer("trip_day_id").notNull().references(() => tripDaysTable.id, { onDelete: "cascade" }),
  time: text("time").notNull(), // "Morning", "Lunch", "Afternoon", etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  estimatedCost: text("estimated_cost").notNull(),
  estimatedDuration: text("estimated_duration").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url"),
  reason: text("reason"),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertActivitySchema = createInsertSchema(activitiesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activitiesTable.$inferSelect;

// Favorites
export const favoritesTable = pgTable("favorites", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  placeId: integer("place_id").notNull().references(() => placesTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertFavoriteSchema = createInsertSchema(favoritesTable).omit({ id: true, createdAt: true });
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favoritesTable.$inferSelect;

// User Preferences
export const userPreferencesTable = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  language: text("language").notNull().default("en"),
  budgetRange: text("budget_range").notNull().default("moderate"),
  travelStyle: text("travel_style").notNull().default("explorer"),
  favoriteCategories: jsonb("favorite_categories").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferencesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferencesTable.$inferSelect;
