import { Router } from "express";
import { db } from "@workspace/db";
import { activitiesTable, tripDaysTable, tripsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import { systemPrompt } from "../prompts/systemPrompt.js";
import { modifierPrompt } from "../prompts/modifierPrompt.js";
import {
  ReplaceActivityParams,
  ReplaceActivityBody,
  UpdateActivityParams,
  UpdateActivityBody,
} from "@workspace/api-zod";

const router = Router();

// Replace a single activity with AI
router.post("/activities/:id/replace", async (req, res) => {
  const paramsParsed = ReplaceActivityParams.safeParse({
    id: Number(req.params.id),
  });
  const bodyParsed = ReplaceActivityBody.safeParse(req.body);

  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const [activity] = await db
    .select()
    .from(activitiesTable)
    .where(eq(activitiesTable.id, paramsParsed.data.id));

  if (!activity) {
    res.status(404).json({ error: "Activity not found" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.6-luna",
      max_completion_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: modifierPrompt(activity.title, bodyParsed.data.context),
        },
      ],
      stream: true,
    });

    let fullResponse = "";

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ chunk: content })}\n\n`);
      }
    }

    try {
      const jsonMatch = fullResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const replacement = JSON.parse(jsonMatch[0]);
        // Update the activity in DB
        const [updated] = await db
          .update(activitiesTable)
          .set({
            title: replacement.title,
            description: replacement.description,
            location: replacement.location,
            latitude: replacement.latitude,
            longitude: replacement.longitude,
            estimatedCost: replacement.estimatedCost,
            estimatedDuration: replacement.estimatedDuration,
            category: replacement.category,
            reason: replacement.reason,
            updatedAt: new Date(),
          })
          .where(eq(activitiesTable.id, activity.id))
          .returning();

        res.write(
          `data: ${JSON.stringify({ done: true, activity: updated })}\n\n`
        );
      } else {
        res.write(
          `data: ${JSON.stringify({ done: true, error: "Could not parse replacement" })}\n\n`
        );
      }
    } catch {
      res.write(
        `data: ${JSON.stringify({ done: true, error: "Parse error" })}\n\n`
      );
    }

    res.end();
  } catch (err) {
    req.log.error({ err }, "Error replacing activity");
    res.write(
      `data: ${JSON.stringify({ done: true, error: "Failed to replace activity" })}\n\n`
    );
    res.end();
  }
});

// Update activity data directly
router.patch("/activities/:id", async (req, res) => {
  const paramsParsed = UpdateActivityParams.safeParse({
    id: Number(req.params.id),
  });
  const bodyParsed = UpdateActivityBody.safeParse(req.body);

  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }

  const [updated] = await db
    .update(activitiesTable)
    .set({ ...bodyParsed.data, updatedAt: new Date() })
    .where(eq(activitiesTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Activity not found" });
    return;
  }

  res.json(updated);
});

export default router;
