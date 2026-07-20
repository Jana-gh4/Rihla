import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { systemPrompt } from "../prompts/systemPrompt.js";
import { plannerPrompt } from "../prompts/plannerPrompt.js";
import { GenerateItineraryBody } from "@workspace/api-zod";

const router = Router();

router.post("/plan", async (req, res) => {
  const parsed = GenerateItineraryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { preferences } = parsed.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.6-luna",
      max_completion_tokens: 4096,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: plannerPrompt(preferences) },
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

    // Try to parse the JSON and send it as a complete event
    try {
      // Extract JSON from the response (in case there's surrounding text)
      const jsonMatch = fullResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const itinerary = JSON.parse(jsonMatch[0]);
        res.write(`data: ${JSON.stringify({ done: true, itinerary })}\n\n`);
      } else {
        res.write(`data: ${JSON.stringify({ done: true, error: "Could not parse itinerary" })}\n\n`);
      }
    } catch {
      res.write(`data: ${JSON.stringify({ done: true, error: "Could not parse itinerary JSON" })}\n\n`);
    }

    res.end();
  } catch (err) {
    req.log.error({ err }, "Error generating itinerary");
    res.write(`data: ${JSON.stringify({ done: true, error: "Failed to generate itinerary" })}\n\n`);
    res.end();
  }
});

export default router;
