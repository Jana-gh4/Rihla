export const plannerPrompt = (preferences: {
  visitReason: string;
  durationDays: number;
  groupType: string;
  budget: string;
  interests: string[];
  additionalNotes?: string | null;
  language?: string;
}) => {
  const isArabic = preferences.language === "ar";

  return `${isArabic ? "CRITICAL LANGUAGE REQUIREMENT: You MUST write ALL text fields (tripTitle, summary, estimatedBudget, localSecret, whyThisPlan array items, and every activity field: time, title, description, location, estimatedCost, estimatedDuration, reason) entirely in Arabic. Do not use any English words in these fields." : "Write all text fields in English."}

Create a personalized ${preferences.durationDays}-day Riyadh itinerary for this traveler:

Visit reason: ${preferences.visitReason}
Group type: ${preferences.groupType}
Daily budget: ${preferences.budget}
Interests: ${preferences.interests.join(", ")}
${preferences.additionalNotes ? `Additional notes: ${preferences.additionalNotes}` : ""}

CRITICAL: You must return a valid JSON object matching exactly this structure. No prose, no markdown, just the JSON:

{
  "tripTitle": "${isArabic ? "عنوان الرحلة بالعربية" : "A creative, specific title for this trip"}",
  "summary": "${isArabic ? "ملخص بالعربية" : "2-3 sentence engaging summary of the trip experience"}",
  "estimatedBudget": "${isArabic ? "مثال: 800-1200 ريال يومياً" : "Total budget estimate e.g. '800-1200 SAR per day'"}",
  "days": [
    {
      "day": 1,
      "activities": [
        {
          "time": "${isArabic ? "الصباح" : "Morning"}",
          "title": "${isArabic ? "اسم المكان بالعربية" : "Specific place name"}",
          "description": "${isArabic ? "وصف التجربة بالعربية" : "2-3 sentences describing the experience and why it's special"}",
          "location": "${isArabic ? "العنوان بالعربية" : "Specific address or area in Riyadh"}",
          "latitude": 24.7136,
          "longitude": 46.6753,
          "estimatedCost": "${isArabic ? "مثال: 50 ريال أو مجاناً" : "e.g. '50 SAR' or 'Free'"}",
          "estimatedDuration": "${isArabic ? "مثال: ساعتان" : "e.g. '2 hours'"}",
          "category": "one of: heritage, food, coffee, shopping, entertainment, nature, luxury, hidden_gem",
          "reason": "${isArabic ? "سبب اختيار هذا المكان بالعربية" : "One sentence explaining why this is perfect for this traveler"}"
        }
      ]
    }
  ],
  "localSecret": "${isArabic ? "نصيحة محلية سرية بالعربية" : "One specific insider tip about Riyadh that most tourists don't know"}",
  "whyThisPlan": [
    "${isArabic ? "السبب الأول بالعربية" : "Reason 1: e.g. I scheduled outdoor attractions in the morning to avoid peak temperatures"}",
    "${isArabic ? "السبب الثاني بالعربية" : "Reason 2"}",
    "${isArabic ? "السبب الثالث بالعربية" : "Reason 3"}"
  ]
}

Guidelines:
- Use REAL Riyadh attractions, restaurants, and locations with ACCURATE coordinates
- Schedule outdoor activities in morning/evening, indoor ones midday (it's hot!)
- Account for prayer times — venues close briefly 5 times daily
- All cost estimates must use SAR (Saudi Riyals) only — never use $ or USD
- Match budget strictly: Budget = SAR venues, Luxury = premium experiences
- Each day should have 4-6 activities across different times (Morning, Lunch, Afternoon, Coffee Break, Evening, Late Night)
- Make it feel personal to the ${preferences.visitReason} traveler, not generic
- Include at least one local/authentic experience per day
${isArabic ? "- REMINDER: Every single text field in the JSON must be written in Arabic. This is mandatory." : ""}`;
};
