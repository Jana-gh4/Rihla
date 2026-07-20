export const modifierPrompt = (activityTitle: string, context: string) =>
  `Replace this activity in a Riyadh itinerary:

Activity to replace: "${activityTitle}"
Context: ${context}

Return a JSON object for a SINGLE replacement activity. It must be different from the original but similar in type and fit the same time slot and budget. Use a real Riyadh location with accurate coordinates:

{
  "time": "same time slot as original",
  "title": "Replacement place name",
  "description": "2-3 sentences describing the experience",
  "location": "Specific address or area in Riyadh",
  "latitude": 24.7136,
  "longitude": 46.6753,
  "estimatedCost": "e.g. '80 SAR' or 'Free'",
  "estimatedDuration": "e.g. '1.5 hours'",
  "category": "heritage|food|coffee|shopping|entertainment|nature|luxury|hidden_gem",
  "reason": "Why this is a great alternative"
}

Return ONLY the JSON object, no prose.`;
