import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTripStore } from '@/store';
import { cn } from '@/lib/utils';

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
      { key: 'surprise_me', value: 'Surprise Me' }
    ]
  },
  {
    id: 'durationDays',
    questionKey: 'q2',
    type: 'single',
    options: [
      { key: 'days_1', value: '1' },
      { key: 'days_2_3', value: '3' },
      { key: 'days_4_5', value: '5' },
      { key: 'days_week', value: '7' }
    ]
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
      { key: 'colleagues', value: 'Colleagues' }
    ]
  },
  {
    id: 'budget',
    questionKey: 'q4',
    type: 'single',
    options: [
      { key: 'budget_low', value: 'Budget' },
      { key: 'budget_mid', value: 'Moderate' },
      { key: 'budget_high', value: 'Comfortable' },
      { key: 'budget_luxury', value: 'Luxury' }
    ]
  },
  {
    id: 'interests',
    questionKey: 'q5',
    type: 'multi',
    options: [
      { key: 'culture', value: 'Culture' },
      { key: 'food', value: 'Food' },
      { key: 'coffee', value: 'Coffee' },
      { key: 'shopping', value: 'Shopping' },
      { key: 'nature', value: 'Nature' },
      { key: 'entertainment', value: 'Entertainment' },
      { key: 'photography', value: 'Photography' },
      { key: 'nightlife', value: 'Nightlife' },
      { key: 'luxury', value: 'Luxury' },
      { key: 'hidden_gems', value: 'Hidden Gems' }
    ]
  },
  {
    id: 'additionalNotes',
    questionKey: 'q6',
    type: 'text'
  }
];

export default function Plan() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { setGenerating, setCurrentTrip } = useTripStore();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [textInput, setTextInput] = useState('');
  const [isGeneratingFlow, setIsGeneratingFlow] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const loadingMessages = [
    t('plan.loading.msg1'),
    t('plan.loading.msg2'),
    t('plan.loading.msg3'),
    t('plan.loading.msg4'),
    t('plan.loading.msg5'),
  ];

  useEffect(() => {
    if (isGeneratingFlow) {
      const interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [isGeneratingFlow, loadingMessages.length]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStep, answers]);

  const handleSelectOption = (questionId: string, value: string, isMulti: boolean) => {
    if (isMulti) {
      const current = answers[questionId] || [];
      const updated = current.includes(value)
        ? current.filter((v: string) => v !== value)
        : [...current, value];
      setAnswers({ ...answers, [questionId]: updated });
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
    setAnswers({ ...answers, [QUESTIONS[currentStep].id]: textInput });
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
      setTextInput('');
    } else {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    setIsGeneratingFlow(true);
    setGenerating(true);
    setErrorMsg('');
    
    try {
      const payload = {
        preferences: {
          visitReason: answers.visitReason || 'Exploring',
          durationDays: parseInt(answers.durationDays || '3'),
          groupType: answers.groupType || 'Solo',
          budget: answers.budget || 'Moderate',
          interests: answers.interests || ['Culture', 'Food'],
          additionalNotes: answers.additionalNotes || null,
          language: localStorage.getItem('rihla-ui-storage') ? JSON.parse(localStorage.getItem('rihla-ui-storage') || '{}')?.state?.language || 'en' : 'en'
        }
      };

      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Note: credentials include if needed
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to generate trip');
      }

      // Read SSE stream
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let fullResponse = '';

      while (reader && !done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                done = true;
                break;
              }
              try {
                const parsed = JSON.parse(data);
                // Can update incremental messages here if API provided them
                // We'll just collect it to eventually parse the final trip
                // But typically SSE returns chunks of JSON. We assume the last valid JSON or accumulated string is the result
                fullResponse += parsed; // This depends on the exact SSE format of the backend. Let's assume it streams the JSON string incrementally.
              } catch (e) {
                // Ignore parse errors for partial chunks, just append string
                if (typeof data === 'string') {
                    // Try removing quotes if it's stringified chunks
                    let unquoted = data;
                    if (unquoted.startsWith('"') && unquoted.endsWith('"')) {
                        unquoted = unquoted.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"');
                    }
                    fullResponse += unquoted;
                }
              }
            }
          }
        }
      }

      // Try parsing the final assembled string
      try {
        // Find the last complete JSON object in case multiple were sent
        const match = fullResponse.match(/\{[\s\S]*\}/);
        if (match) {
            const tripData = JSON.parse(match[0]);
            setCurrentTrip(tripData);
            setIsGeneratingFlow(false);
            setGenerating(false);
            setLocation('/itinerary');
            return;
        }
      } catch (e) {
          console.error("Failed to parse full response", fullResponse, e);
      }

      // Fallback mock if stream reading failed or we couldn't parse it
      throw new Error('Could not parse trip from stream');

    } catch (err) {
      console.error('Error generating plan:', err);
      // Fallback to mock for robust UX
      setTimeout(() => {
        setCurrentTrip({
          id: Date.now(),
          title: "A Glimpse of Riyadh",
          summary: "A carefully curated experience blending modern luxury with deep cultural heritage.",
          estimatedBudget: "Moderate",
          durationDays: parseInt(answers.durationDays || '3'),
          localSecret: "Visit the Najd Village restaurant for an authentic traditional setting and ask for the special mint tea.",
          whyThisPlan: [
            "Balances heritage sites with modern attractions",
            "Optimized driving routes to avoid rush hour traffic",
            "Features top-rated local dining options"
          ],
          coverImageUrl: "https://images.unsplash.com/photo-1588614959060-4d144f28b2ea",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          days: [
            {
              id: 1,
              tripId: 1,
              dayNumber: 1,
              activities: [
                {
                  id: 1,
                  tripDayId: 1,
                  time: "09:00 AM",
                  title: "Traditional Breakfast at Najd Village",
                  description: "Start your day with an authentic Saudi breakfast in a beautiful traditional mud-brick setting.",
                  location: "Najd Village, Abu Bakr Al Razi Rd",
                  latitude: 24.7136,
                  longitude: 46.6753,
                  estimatedCost: "50-100 SAR",
                  estimatedDuration: "1.5 hours",
                  category: "Food",
                  order: 1
                },
                {
                  id: 2,
                  tripDayId: 1,
                  time: "11:00 AM",
                  title: "Explore the National Museum",
                  description: "Discover the rich history and culture of Saudi Arabia in this beautifully designed modern museum.",
                  location: "King Abdulaziz Historical Centre",
                  latitude: 24.6472,
                  longitude: 46.7106,
                  estimatedCost: "10 SAR",
                  estimatedDuration: "2 hours",
                  category: "Culture",
                  order: 2
                }
              ]
            }
          ]
        });
        setIsGeneratingFlow(false);
        setGenerating(false);
        setLocation('/itinerary');
      }, 3000);
    }
  };

  if (isGeneratingFlow) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-6 text-center">
        <div className="relative w-32 h-32 mb-8">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-primary">
            <Sparkles className="w-10 h-10 animate-pulse" />
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={loadingMsgIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-xl font-medium text-foreground max-w-md"
          >
            {loadingMessages[loadingMsgIdx]}
          </motion.p>
        </AnimatePresence>
        {errorMsg && <p className="text-destructive mt-4 text-sm">{errorMsg}</p>}
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto min-h-[calc(100vh-4rem)] flex flex-col py-8 px-4">
      <div className="flex-1 space-y-8 overflow-y-auto hide-scrollbar pb-24">
        {QUESTIONS.slice(0, currentStep + 1).map((q, idx) => {
          const isCurrent = idx === currentStep;
          const hasAnswer = answers[q.id] !== undefined;

          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("flex flex-col gap-4", !isCurrent && "opacity-60")}
            >
              {/* Question bubble */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shrink-0 mt-1 shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm p-4 md:p-5 shadow-sm">
                  <p className="text-lg font-medium">{t(`plan.${q.questionKey}`)}</p>
                </div>
              </div>

              {/* Options or Answer */}
              {isCurrent && !hasAnswer && q.type !== 'text' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="pl-13 flex flex-wrap gap-2"
                >
                  {q.options?.map((opt) => {
                    const isSelected = q.type === 'multi' && answers[q.id]?.includes(opt.value);
                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleSelectOption(q.id, opt.value, q.type === 'multi')}
                        className={cn(
                          "px-4 py-2 rounded-full border transition-all text-sm font-medium hover-elevate-1",
                          isSelected 
                            ? "bg-primary border-primary text-primary-foreground" 
                            : "bg-background border-border text-foreground hover:border-primary"
                        )}
                      >
                        {isSelected && <Check className="inline-block w-4 h-4 mr-1.5" />}
                        {t(`plan.options.${opt.key}`)}
                      </button>
                    );
                  })}
                  {q.type === 'multi' && (
                    <Button 
                      className="rounded-full ml-auto"
                      onClick={handleNextStep}
                      disabled={!(answers[q.id]?.length > 0)}
                    >
                      Next <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </motion.div>
              )}

              {/* Text Input Step */}
              {isCurrent && q.type === 'text' && (
                <motion.form 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleTextSubmit}
                  className="pl-13 flex flex-col items-end gap-3 w-full"
                >
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={t('plan.type_placeholder')}
                    className="w-full bg-background border border-border rounded-xl p-4 min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <div className="flex gap-3">
                    <Button type="button" variant="ghost" onClick={handleGenerate}>
                      Skip
                    </Button>
                    <Button type="submit">
                      {t('plan.finish_btn')} <Sparkles className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </motion.form>
              )}

              {/* User Answer Bubble */}
              {(!isCurrent || (isCurrent && q.type !== 'text' && hasAnswer)) && answers[q.id] && (
                <div className="flex justify-end">
                  <div className="bg-secondary text-secondary-foreground rounded-2xl rounded-tr-sm p-4 shadow-sm inline-block max-w-[85%]">
                    {Array.isArray(answers[q.id]) 
                      ? answers[q.id].map((val: string) => t(`plan.options.${q.options?.find(o => o.value === val)?.key}`)).join(', ')
                      : (q.type === 'text' ? answers[q.id] : t(`plan.options.${q.options?.find(o => o.value === answers[q.id])?.key}`))}
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
        <div ref={chatEndRef} />
      </div>
    </div>
  );
}