import { useState, useRef, useEffect } from 'react';
import { useLocation, useSearch } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Sparkles, MapPin, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTripStore } from '@/store';
import { cn } from '@/lib/utils';
import type { TripWithDays } from '@workspace/api-client-react';

type Question = {
  id: string;
  questionKey: string;
  type: 'single' | 'multi' | 'text';
  options?: { key: string; value: string }[];
};

const QUESTIONS: Question[] = [
  {
    id: 'visitReason',
    questionKey: 'q1',
    type: 'single',
    options: [
      { key: 'first_visit', value: 'First Visit' },
      { key: 'weekend_escape', value: 'Weekend Escape' },
      { key: 'business_trip', value: 'Business Trip' },
      { key: 'family_vacation', value: 'Family Vacation' },
      { key: 'staycation', value: 'Staycation' },
      { key: 'just_exploring', value: 'Just Exploring' },
      { key: 'surprise_me', value: 'Surprise Me' },
    ],
  },
  {
    id: 'durationDays',
    questionKey: 'q2',
    type: 'single',
    options: [
      { key: 'days_1', value: '1' },
      { key: 'days_2_3', value: '3' },
      { key: 'days_4_5', value: '5' },
      { key: 'days_week', value: '7' },
    ],
  },
  {
    id: 'groupType',
    questionKey: 'q3',
    type: 'single',
    options: [
      { key: 'solo', value: 'Solo' },
      { key: 'couple', value: 'Couple' },
      { key: 'family', value: 'Family' },
      { key: 'friends', value: 'Friends' },
      { key: 'colleagues', value: 'Colleagues' },
    ],
  },
  {
    id: 'budget',
    questionKey: 'q4',
    type: 'single',
    options: [
      { key: 'budget_low', value: 'Budget' },
      { key: 'budget_mid', value: 'Moderate' },
      { key: 'budget_high', value: 'Comfortable' },
      { key: 'budget_luxury', value: 'Luxury' },
    ],
  },
  {
    id: 'interests',
    questionKey: 'q5',
    type: 'multi',
    options: [
      { key: 'culture', value: 'Culture & Heritage' },
      { key: 'food', value: 'Food & Dining' },
      { key: 'coffee', value: 'Coffee & Cafés' },
      { key: 'shopping', value: 'Shopping' },
      { key: 'nature', value: 'Nature & Parks' },
      { key: 'entertainment', value: 'Entertainment' },
      { key: 'photography', value: 'Photography' },
      { key: 'nightlife', value: 'Nightlife' },
      { key: 'luxury', value: 'Luxury Experiences' },
      { key: 'hidden_gems', value: 'Hidden Gems' },
    ],
  },
  {
    id: 'additionalNotes',
    questionKey: 'q6',
    type: 'text',
  },
];

// Transform AI JSON response into TripWithDays shape for store
function transformAIResponse(itinerary: Record<string, unknown>): TripWithDays {
  const days = (itinerary.days as Array<Record<string, unknown>>) || [];
  return {
    id: Date.now(),
    title: (itinerary.tripTitle as string) || (itinerary.title as string) || 'Your Riyadh Trip',
    summary: (itinerary.summary as string) || '',
    estimatedBudget: (itinerary.estimatedBudget as string) || 'Varies',
    durationDays: days.length || 3,
    localSecret: (itinerary.localSecret as string) || null,
    whyThisPlan: (itinerary.whyThisPlan as string[]) || [],
    coverImageUrl: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    days: days.map((day, dayIdx) => ({
      id: dayIdx + 1,
      tripId: 0,
      dayNumber: (day.day as number) || (day.dayNumber as number) || dayIdx + 1,
      activities: ((day.activities as Array<Record<string, unknown>>) || []).map((act, actIdx) => ({
        // Use globally unique IDs so React keys don't collide across days
        id: dayIdx * 100 + actIdx + 1,
        tripDayId: dayIdx + 1,
        time: (act.time as string) || 'Morning',
        title: (act.title as string) || '',
        description: (act.description as string) || '',
        location: (act.location as string) || 'Riyadh',
        latitude: (act.latitude as number) || 24.7136,
        longitude: (act.longitude as number) || 46.6753,
        estimatedCost: (act.estimatedCost as string) || 'Varies',
        estimatedDuration: (act.estimatedDuration as string) || '1-2 hours',
        category: (act.category as string) || 'general',
        imageUrl: (act.imageUrl as string) || null,
        reason: (act.reason as string) || null,
        order: actIdx,
      })),
    })),
  };
}

// Pre-filled answers for each experience card on the home page
const PRESETS: Record<string, { label: string; answers: Record<string, unknown> }> = {
  sunset: {
    label: 'Sunset Escape',
    answers: { visitReason: 'weekend_escape', durationDays: '1', groupType: 'couple', budget: 'Comfortable', interests: ['Entertainment', 'Photography'] },
  },
  coffee: {
    label: 'Coffee Lover',
    answers: { visitReason: 'just_exploring', durationDays: '1', groupType: 'solo', budget: 'Moderate', interests: ['Coffee & Cafés', 'Food & Dining'] },
  },
  heritage: {
    label: 'Heritage Journey',
    answers: { visitReason: 'first_visit', durationDays: '2', groupType: 'solo', budget: 'Moderate', interests: ['Culture & Heritage', 'Photography'] },
  },
  night: {
    label: 'Riyadh After Dark',
    answers: { visitReason: 'weekend_escape', durationDays: '1', groupType: 'friends', budget: 'Comfortable', interests: ['Nightlife', 'Entertainment', 'Food & Dining'] },
  },
  food: {
    label: 'Food Explorer',
    answers: { visitReason: 'just_exploring', durationDays: '1', groupType: 'couple', budget: 'Moderate', interests: ['Food & Dining', 'Coffee & Cafés'] },
  },
  photo: {
    label: 'Photography Tour',
    answers: { visitReason: 'just_exploring', durationDays: '2', groupType: 'solo', budget: 'Moderate', interests: ['Photography', 'Culture & Heritage'] },
  },
  luxury: {
    label: 'Luxury Experience',
    answers: { visitReason: 'weekend_escape', durationDays: '2', groupType: 'couple', budget: 'Luxury', interests: ['Luxury Experiences', 'Food & Dining'] },
  },
  nature: {
    label: 'Nature Escape',
    answers: { visitReason: 'weekend_escape', durationDays: '1', groupType: 'solo', budget: 'Budget', interests: ['Nature & Parks', 'Photography'] },
  },
};

const LOADING_STAGES = [
  { icon: '✨', key: 'plan.loading.msg1' },
  { icon: '📍', key: 'plan.loading.msg2' },
  { icon: '☀️', key: 'plan.loading.msg3' },
  { icon: '🍽', key: 'plan.loading.msg4' },
  { icon: '🕌', key: 'plan.loading.msg5' },
];

export default function Plan() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const { setGenerating, setCurrentTrip } = useTripStore();

  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [presetLabel, setPresetLabel] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [isGeneratingFlow, setIsGeneratingFlow] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [streamedChars, setStreamedChars] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isGeneratingFlow) {
      const interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_STAGES.length);
      }, 2800);
      return () => clearInterval(interval);
    }
  }, [isGeneratingFlow]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStep, answers]);

  // Detect ?preset=<id> from Home page experience cards and auto-generate
  useEffect(() => {
    const params = new URLSearchParams(search);
    const preset = params.get('preset');
    if (preset && PRESETS[preset]) {
      setPresetLabel(PRESETS[preset].label);
      handleGenerate(PRESETS[preset].answers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectOption = (questionId: string, value: string, isMulti: boolean) => {
    if (isMulti) {
      const current = (answers[questionId] as string[]) || [];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      setAnswers({ ...answers, [questionId]: updated });
      // Don't auto-advance; user clicks the Next button
    } else {
      setAnswers({ ...answers, [questionId]: value });
      setTimeout(() => {
        if (currentStep < QUESTIONS.length - 1) {
          setCurrentStep(currentStep + 1);
        }
      }, 400);
    }
  };

  const handleNextStep = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      setAnswers({ ...answers, [QUESTIONS[currentStep].id]: textInput });
    }
    handleGenerate();
  };

  const handleGenerate = async (overrideAnswers?: Record<string, unknown>) => {
    const a = overrideAnswers ?? answers;
    setIsGeneratingFlow(true);
    setGenerating(true);
    setStreamedChars(0);

    try {
      const storedLanguage = (() => {
        try { return JSON.parse(localStorage.getItem('rihla-ui-storage') || '{}')?.state?.language || 'en'; }
        catch { return 'en'; }
      })();

      const payload = {
        preferences: {
          visitReason: (a.visitReason as string) || 'Exploring',
          durationDays: parseInt((a.durationDays as string) || '3'),
          groupType: (a.groupType as string) || 'Solo',
          budget: (a.budget as string) || 'Moderate',
          interests: (a.interests as string[]) || ['Culture & Heritage', 'Food & Dining'],
          additionalNotes: (a.additionalNotes as string) || null,
          language: storedLanguage,
        },
      };

      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No response body');

      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        // Keep the last (potentially incomplete) line in the buffer
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const rawData = line.slice(6).trim();
          if (!rawData) continue;

          try {
            const parsed = JSON.parse(rawData);

            if (parsed.done && parsed.itinerary) {
              // Got the complete itinerary
              const tripWithDays = transformAIResponse(parsed.itinerary);
              setCurrentTrip(tripWithDays);
              setIsGeneratingFlow(false);
              setGenerating(false);
              setLocation('/itinerary');
              return;
            } else if (parsed.done && parsed.error) {
              throw new Error(parsed.error);
            } else if (parsed.chunk) {
              setStreamedChars((c) => c + parsed.chunk.length);
            }
          } catch (parseErr) {
            // ignore partial JSON chunks
          }
        }
      }

      throw new Error('Stream ended without itinerary');
    } catch (err) {
      console.error('Plan generation error:', err);
      // Show fallback mock trip so the UX doesn't dead-end
      const mock = transformAIResponse({
        tripTitle: 'A Glimpse of Riyadh',
        summary: 'A curated experience blending modern energy with deep heritage.',
        estimatedBudget: '300–600 SAR/day',
        localSecret: 'Ask for the mint tea at Najd Village — it is not on the menu.',
        whyThisPlan: [
          'Outdoor sites in the morning to beat the heat',
          'Clustered locations to minimise driving',
          'Mix of free and paid attractions for balance',
        ],
        days: [
          {
            day: 1,
            activities: [
              {
                time: 'Morning',
                title: 'Breakfast at Bujairi Terrace',
                description: 'Start with Riyadh\'s most scenic breakfast overlooking the Diriyah UNESCO site as the morning light hits the mud-brick walls.',
                location: 'Bujairi District, Diriyah',
                latitude: 24.7330,
                longitude: 46.5730,
                estimatedCost: '80–150 SAR',
                estimatedDuration: '1.5 hours',
                category: 'food',
                reason: 'Best sunrise views in the city.',
              },
              {
                time: 'Late Morning',
                title: 'Explore Diriyah (At-Turaif)',
                description: 'Walk the UNESCO-listed mud-brick district where the Saudi state was founded. Audio guides available in Arabic and English.',
                location: 'At-Turaif District, Diriyah',
                latitude: 24.7339,
                longitude: 46.5713,
                estimatedCost: '95 SAR',
                estimatedDuration: '2.5 hours',
                category: 'heritage',
                reason: 'The single most important historical site in Saudi Arabia.',
              },
              {
                time: 'Lunch',
                title: 'Najd Village',
                description: 'Authentic Najdi cuisine in a traditional mud-brick courtyard. Order the Jareesh and slow-cooked lamb.',
                location: 'Al-Andalus Street, Riyadh',
                latitude: 24.7136,
                longitude: 46.6753,
                estimatedCost: '100–180 SAR',
                estimatedDuration: '1.5 hours',
                category: 'food',
                reason: 'Matches your interest in local food culture.',
              },
              {
                time: 'Afternoon',
                title: 'National Museum of Saudi Arabia',
                description: 'Eight galleries charting Arabia\'s story from pre-history to the modern kingdom. Air-conditioned — perfect for midday.',
                location: 'King Faisal Road, Al-Murabba',
                latitude: 24.6925,
                longitude: 46.7069,
                estimatedCost: 'Free',
                estimatedDuration: '2 hours',
                category: 'heritage',
                reason: 'Best way to understand the country\'s deep history.',
              },
              {
                time: 'Evening',
                title: '% Arabica Coffee',
                description: 'End the day with Riyadh\'s most Instagrammable coffee. The Diriyah branch has outdoor seating with fortress views.',
                location: 'Bujairi Terrace, Diriyah',
                latitude: 24.7320,
                longitude: 46.5730,
                estimatedCost: '25–45 SAR',
                estimatedDuration: '1 hour',
                category: 'coffee',
                reason: 'Perfect golden-hour wind-down spot.',
              },
            ],
          },
        ],
      });
      setCurrentTrip(mock);
      setIsGeneratingFlow(false);
      setGenerating(false);
      setLocation('/itinerary');
    }
  };

  // ── Loading Screen ───────────────────────────────────────────
  if (isGeneratingFlow) {
    const stage = LOADING_STAGES[loadingMsgIdx];
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Ambient background rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute rounded-full border border-primary/10"
              initial={{ width: 200, height: 200, opacity: 0.6 }}
              animate={{ width: 200 + i * 140, height: 200 + i * 140, opacity: 0 }}
              transition={{ duration: 3, delay: i * 0.8, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
        </div>

        {/* Central orb */}
        <div className="relative w-28 h-28 mb-10">
          <motion.div
            className="absolute inset-0 rounded-full bg-primary/20"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="absolute inset-0 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            >
              <MapPin className="w-10 h-10 text-primary" />
            </motion.div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={loadingMsgIdx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4 }}
            className="text-center max-w-sm"
          >
            {presetLabel && (
              <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">
                {presetLabel}
              </p>
            )}
            <p className="text-2xl font-semibold text-foreground mb-2">
              {t(stage.key)}
            </p>
            <p className="text-sm text-muted-foreground">
              {streamedChars > 0 && `${streamedChars} characters of your plan written…`}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots */}
        <div className="flex gap-2 mt-10">
          {LOADING_STAGES.map((_, i) => (
            <motion.div
              key={i}
              className={cn(
                'w-2 h-2 rounded-full transition-colors duration-300',
                i <= loadingMsgIdx ? 'bg-primary' : 'bg-primary/20'
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  // ── Conversation UI ──────────────────────────────────────────
  return (
    <div className="w-full max-w-2xl mx-auto min-h-[calc(100vh-4rem)] flex flex-col py-8 px-4">
      <div className="flex-1 space-y-10 pb-24">
        {QUESTIONS.slice(0, currentStep + 1).map((q, idx) => {
          const isCurrent = idx === currentStep;
          const isAnswered = !isCurrent && answers[q.id] !== undefined;
          // For multi, show chips as long as it's the current step (regardless of selection state)
          const showOptions = isCurrent && q.type !== 'text' && (q.type === 'multi' || !answers[q.id]);

          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-4"
            >
              {/* Rihla question bubble */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground shrink-0 mt-0.5 shadow">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className={cn(
                  "bg-card border border-border rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm transition-opacity",
                  !isCurrent && !isAnswered && "opacity-50"
                )}>
                  <p className="text-base font-medium text-foreground">{t(`plan.${q.questionKey}`)}</p>
                </div>
              </div>

              {/* Option chips (single or multi) */}
              {showOptions && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="ml-12 flex flex-wrap gap-2"
                >
                  {q.options?.map((opt) => {
                    const isSelected = Array.isArray(answers[q.id])
                      ? (answers[q.id] as string[]).includes(opt.value)
                      : answers[q.id] === opt.value;

                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleSelectOption(q.id, opt.value, q.type === 'multi')}
                        className={cn(
                          'px-4 py-2 rounded-full border text-sm font-medium transition-all duration-150 flex items-center gap-1.5',
                          isSelected
                            ? 'bg-primary border-primary text-primary-foreground shadow-sm'
                            : 'bg-background border-border text-foreground hover:border-primary/60 hover:bg-primary/5'
                        )}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        {t(`plan.options.${opt.key}`)}
                      </button>
                    );
                  })}

                  {/* Multi-select: Next / Generate button */}
                  {q.type === 'multi' && (
                    <div className="w-full flex items-center justify-between mt-3 pt-3 border-t border-border">
                      <span className="text-xs text-muted-foreground">
                        {((answers[q.id] as string[]) || []).length} selected
                      </span>
                      <div className="flex gap-2">
                        {/* Skip remaining, go straight to generate */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-full text-muted-foreground"
                          onClick={handleGenerate}
                          disabled={!((answers[q.id] as string[])?.length > 0)}
                        >
                          Generate now
                          <Sparkles className="w-3.5 h-3.5 ml-1.5" />
                        </Button>
                        <Button
                          size="sm"
                          className="rounded-full"
                          onClick={handleNextStep}
                          disabled={!((answers[q.id] as string[])?.length > 0)}
                        >
                          Next
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Text input step (additionalNotes) */}
              {isCurrent && q.type === 'text' && (
                <motion.form
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleTextSubmit}
                  className="ml-12 flex flex-col gap-3"
                >
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={t('plan.type_placeholder')}
                    className="w-full bg-background border border-border rounded-2xl p-4 min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="rounded-full"
                      onClick={handleGenerate}
                    >
                      Skip
                    </Button>
                    <Button type="submit" size="sm" className="rounded-full">
                      {t('plan.finish_btn')}
                      <Sparkles className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </div>
                </motion.form>
              )}

              {/* User's answer bubble (shown after the question is answered and we've moved on) */}
              {!isCurrent && answers[q.id] !== undefined && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex justify-end"
                >
                  <div className="bg-primary/10 border border-primary/20 text-foreground rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm text-sm max-w-[80%]">
                    {Array.isArray(answers[q.id])
                      ? (answers[q.id] as string[])
                          .map((val) => t(`plan.options.${q.options?.find((o) => o.value === val)?.key}`))
                          .join(', ')
                      : q.type === 'text'
                      ? (answers[q.id] as string)
                      : t(`plan.options.${q.options?.find((o) => o.value === answers[q.id])?.key}`)}
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
        <div ref={chatEndRef} />
      </div>
    </div>
  );
}
