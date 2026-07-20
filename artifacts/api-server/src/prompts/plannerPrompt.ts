export const plannerPrompt = (preferences: {
  visitReason: string;
  durationDays: number;
  groupType: string;
  budget: string;
  interests: string[];
  additionalNotes?: string | null;
  language?: string;
}) => `Create a personalized ${preferences.durationDays}-day Riyadh itinerary for this traveler:

Visit reason: ${preferences.visitReason}
Group type: ${preferences.groupType}
Daily budget: ${preferences.budget}
Interests: ${preferences.interests.join(", ")}
${preferences.additionalNotes ? `Additional notes: ${preferences.additionalNotes}` : ""}

CRITICAL: You must return a valid JSON object matching exactly this structure. No prose, no markdown, just the JSON:

{
  "tripTitle": "A creative, specific title for this trip",
  "summary": "2-3 sentence engaging summary of the trip experience",
  "estimatedBudget": "Total budget estimate e.g. '800-1200 SAR' per day",
  "days": [
    {
      "day": 1,
      "activities": [
        {
          "time": "Morning",
          "title": "Specific place name",
          "description": "2-3 sentences describing the experience and why it's special",
          "location": "Specific address or area in Riyadh",
          "latitude": 24.7136,
          "longitude": 46.6753,
          "estimatedCost": "e.g. '50 SAR' or 'Free'",
          "estimatedDuration": "e.g. '2 hours'",
          "category": "one of: heritage, food, coffee, shopping, entertainment, nature, luxury, hidden_gem",
          "reason": "One sentence explaining why this is perfect for this traveler"
        }
      ]
    }
  ],
  "localSecret": "One specific insider tip about Riyadh that most tourists don't know",
  "whyThisPlan": [
    "Reason 1: e.g. I scheduled outdoor attractions in the morning to avoid peak temperatures",
    "Reason 2: e.g. I grouped nearby locations to minimize travel time",
    "Reason 3: e.g. The restaurants match your stated budget and preference for local cuisine"
  ]
}

Guidelines:
- Use REAL Riyadh attractions, restaurants, and locations with ACCURATE coordinates
- Schedule outdoor activities in morning/evening, indoor ones midday (it's hot!)
- Account for prayer times — venues close briefly 5 times daily
- Match budget strictly: Budget = SAR venues, Luxury = premium experiences
- Each day should have 4-6 activities across different times (Morning, Lunch, Afternoon, Coffee Break, Evening, Late Night)
- Make it feel personal to the ${preferences.visitReason} traveler, not generic
- Include at least one local/authentic experience per day
${preferences.language === 'ar' ? '- Keep all descriptions in Arabic' : '- Keep all descriptions in English'}`;
