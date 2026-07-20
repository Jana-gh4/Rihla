import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, X, Send, Loader2, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore, useTripStore } from '@/store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useGetCurrentAuthUser, useListTrips, getTrip } from '@workspace/api-client-react';

export default function FloatingChat() {
  const { t } = useTranslation();
  const { isOpen, toggleChat, messages, addMessage, clearMessages } = useChatStore();
  const { currentTrip, setCurrentTrip } = useTripStore();
  const { data: authData } = useGetCurrentAuthUser();
  const user = authData?.user;

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [loadingTripId, setLoadingTripId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Only fetch saved trips when the chat is open and there's no active trip
  const { data: savedTrips } = useListTrips({
    query: { enabled: isOpen && !currentTrip && !!user },
  });

  const quickActions = [
    t('chat.quick_actions.replace_lunch'),
    t('chat.quick_actions.more_cafes'),
    t('chat.quick_actions.luxury_options'),
    t('chat.quick_actions.hidden_gems'),
    t('chat.quick_actions.shorten_trip'),
    t('chat.quick_actions.rainy_day'),
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen]);

  /** Load a saved trip fully and make it the active editing context. */
  const handleSelectTrip = async (id: number) => {
    setLoadingTripId(id);
    try {
      const full = await getTrip(id);
      setCurrentTrip(full as any);
      addMessage({
        role: 'assistant',
        content: `Got it — I've loaded **${full.title}** (${full.durationDays} days). What would you like to change?`,
      });
    } catch {
      addMessage({ role: 'assistant', content: 'Sorry, I could not load that trip. Please try again.' });
    } finally {
      setLoadingTripId(null);
    }
  };

  /**
   * Parse any [TRIP_UPDATE]…[/TRIP_UPDATE] block, apply it to the store,
   * and return the clean display text (block removed).
   *
   * Supports:
   *  - "replace_activity" — swap individual activities by dayNumber + order
   *  - "full_trip"        — replace the entire trip structure
   */
  const applyTripUpdate = (raw: string): string => {
    const match = raw.match(/\[TRIP_UPDATE\]([\s\S]*?)\[\/TRIP_UPDATE\]/);
    if (!match || !currentTrip) return raw;

    try {
      const patch = JSON.parse(match[1].trim()) as {
        type: 'replace_activity' | 'full_trip';
        updates?: Array<{
          dayNumber: number;
          order: number;
          activity: Record<string, unknown>;
        }>;
        trip?: {
          title?: string;
          summary?: string;
          estimatedBudget?: string;
          durationDays?: number;
          whyThisPlan?: string[];
          localSecret?: string;
          coverImageUrl?: string;
          days: Array<{
            dayNumber: number;
            activities: Array<Record<string, unknown>>;
          }>;
        };
      };

      if (patch.type === 'full_trip' && patch.trip) {
        const newDays = patch.trip.days.map((d, di) => {
          const existingDay =
            currentTrip.days.find(ed => ed.dayNumber === d.dayNumber) ??
            currentTrip.days[di] ??
            { id: di + 1, tripId: currentTrip.id, dayNumber: d.dayNumber };

          const newActivities = d.activities.map((a, ai) => {
            const existingAct = (existingDay.activities ?? [])[ai];
            return {
              ...(existingAct ?? {}),
              ...a,
              id: existingAct?.id ?? (d.dayNumber * 100 + ai + 1),
              tripDayId: existingDay.id,
              order: (a.order as number) ?? ai,
            } as typeof currentTrip.days[number]['activities'][number];
          });

          return { ...existingDay, dayNumber: d.dayNumber, activities: newActivities };
        });

        setCurrentTrip({
          ...currentTrip,
          title:           patch.trip.title           ?? currentTrip.title,
          summary:         patch.trip.summary         ?? currentTrip.summary,
          estimatedBudget: patch.trip.estimatedBudget ?? currentTrip.estimatedBudget,
          durationDays:    patch.trip.durationDays    ?? currentTrip.durationDays,
          whyThisPlan:     patch.trip.whyThisPlan     ?? currentTrip.whyThisPlan,
          localSecret:     patch.trip.localSecret     ?? currentTrip.localSecret,
          days:            newDays,
        });

      } else if (patch.type === 'replace_activity' && patch.updates) {
        const updatedDays = currentTrip.days.map(d => ({
          ...d,
          activities: [...d.activities],
        }));

        for (const u of patch.updates) {
          const day = updatedDays.find(d => d.dayNumber === u.dayNumber);
          if (day) {
            const idx = day.activities.findIndex(a => (a as any).order === u.order);
            if (idx !== -1) {
              day.activities[idx] = {
                ...day.activities[idx],
                ...u.activity,
              } as typeof day.activities[number];
            }
          }
        }

        setCurrentTrip({ ...currentTrip, days: updatedDays });
      }
    } catch (e) {
      console.error('Failed to apply TRIP_UPDATE', e);
    }

    return raw.replace(/\n*\[TRIP_UPDATE\][\s\S]*?\[\/TRIP_UPDATE\]/, '').trim();
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;

    addMessage({ role: 'user', content: text });
    setInput('');
    setIsTyping(true);

    try {
      let currentConvId = conversationId;
      if (!currentConvId && user) {
        const res = await fetch('/api/openai/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Trip Chat' }),
        });
        if (res.ok) {
          const data = await res.json();
          currentConvId = data.id;
          setConversationId(data.id);
        }
      }

      if (currentConvId) {
        const tripContext = currentTrip
          ? JSON.stringify(currentTrip, null, 2)
          : undefined;

        const response = await fetch(
          `/api/openai/conversations/${currentConvId}/messages`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: text, tripContext }),
          },
        );

        if (!response.ok) throw new Error('SSE failed');

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let done = false;
        let streamText = '';

        while (reader && !done) {
          const { value, done: doneReading } = await reader.read();
          done = doneReading;
          if (value) {
            const chunk = decoder.decode(value, { stream: true });
            for (const line of chunk.split('\n')) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') { done = true; break; }
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.content) streamText += parsed.content;
                } catch (_) {}
              }
            }
          }
        }

        setIsTyping(false);
        const displayText = applyTripUpdate(streamText);
        addMessage({
          role: 'assistant',
          content: displayText || "I've noted that. Let me know if you'd like anything else adjusted.",
        });
      } else {
        setTimeout(() => {
          setIsTyping(false);
          addMessage({
            role: 'assistant',
            content: 'Sign in to let me update your itinerary directly.',
          });
        }, 1500);
      }
    } catch (error) {
      console.error(error);
      setIsTyping(false);
      addMessage({ role: 'assistant', content: 'Sorry, I had trouble with that. Please try again.' });
    }
  };

  /** Empty state: trip picker (no active trip) or help text (trip loaded) */
  const renderEmptyState = () => {
    if (currentTrip) {
      return (
        <div className="text-center text-muted-foreground text-sm mt-8 px-2">
          <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="font-medium mb-1">Editing: {currentTrip.title}</p>
          <p className="text-xs opacity-70">
            Ask me to swap activities, shorten the trip, find alternatives, or anything else — I'll update the plan live.
          </p>
        </div>
      );
    }

    if (!user) {
      return (
        <div className="text-center text-muted-foreground text-sm mt-8 px-2">
          <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="font-medium mb-1">Your itinerary assistant</p>
          <p className="text-xs opacity-70">Sign in and open a trip to start editing it with AI.</p>
        </div>
      );
    }

    if (!savedTrips || savedTrips.length === 0) {
      return (
        <div className="text-center text-muted-foreground text-sm mt-8 px-2">
          <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="font-medium mb-1">No saved trips yet</p>
          <p className="text-xs opacity-70">Generate a trip from the Plan page, then come back here to edit it with AI.</p>
        </div>
      );
    }

    return (
      <div className="mt-4 px-1">
        <p className="text-xs text-muted-foreground text-center mb-3 font-medium uppercase tracking-wider">
          Which trip do you want to edit?
        </p>
        <div className="space-y-2">
          {savedTrips.map(trip => (
            <button
              key={trip.id}
              onClick={() => handleSelectTrip(trip.id)}
              disabled={loadingTripId === trip.id}
              className="w-full text-left rounded-xl border border-border bg-muted/40 hover:bg-muted transition-colors px-4 py-3 flex items-center gap-3 group disabled:opacity-60"
            >
              {loadingTripId === trip.id
                ? <Loader2 className="w-4 h-4 shrink-0 animate-spin text-primary" />
                : <MapPin className="w-4 h-4 shrink-0 text-primary group-hover:scale-110 transition-transform" />
              }
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{trip.title}</p>
                <p className="text-xs text-muted-foreground">{trip.durationDays} days · ر.س {trip.estimatedBudget}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleChat}
            className="fixed bottom-20 md:bottom-8 right-4 md:right-8 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center z-50 hover-elevate-2"
          >
            <Sparkles className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Drawer / Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-16 md:bottom-24 right-0 md:right-8 w-full md:w-96 h-[60vh] md:h-[500px] max-h-[80vh] bg-card border border-border shadow-2xl z-50 flex flex-col md:rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-muted/30 shrink-0">
              <div className="flex items-center gap-2 text-primary font-medium">
                <Sparkles className="w-5 h-5" />
                <span>
                  {t('chat.title')}
                  {currentTrip && (
                    <span className="text-xs font-normal text-muted-foreground ml-2 truncate max-w-[120px] inline-block align-middle">
                      · {currentTrip.title}
                    </span>
                  )}
                </span>
              </div>
              <div className="flex gap-1 shrink-0">
                {currentTrip && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setCurrentTrip(null); clearMessages(); }}
                    className="text-xs h-8 text-muted-foreground"
                    title="Switch trip"
                  >
                    Switch
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={clearMessages} className="text-xs h-8">
                  Clear
                </Button>
                <Button variant="ghost" size="icon" onClick={toggleChat} className="rounded-full h-8 w-8">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && renderEmptyState()}
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-2 text-sm',
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground ml-auto rounded-br-sm'
                      : 'bg-muted text-foreground mr-auto rounded-bl-sm',
                  )}
                >
                  {msg.content}
                </div>
              ))}
              {isTyping && (
                <div className="bg-muted text-foreground mr-auto rounded-2xl rounded-bl-sm px-4 py-2 max-w-[85%] flex items-center gap-1 w-16 h-9">
                  <div className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick actions — only shown when a trip is loaded */}
            {currentTrip && (
              <div className="px-3 py-2 flex overflow-x-auto hide-scrollbar gap-2 border-t border-border/50 bg-background shrink-0">
                {quickActions.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(action)}
                    className="whitespace-nowrap px-3 py-1.5 rounded-full bg-secondary/50 text-secondary-foreground text-xs font-medium hover:bg-secondary transition-colors"
                  >
                    {action}
                  </button>
                ))}
              </div>
            )}

            {/* Input — only shown when a trip is loaded */}
            {currentTrip && (
              <div className="p-3 bg-background border-t border-border shrink-0">
                <form
                  onSubmit={e => { e.preventDefault(); handleSend(input); }}
                  className="flex items-center gap-2 bg-muted/50 rounded-full px-4 py-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder={t('chat.placeholder')}
                    className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-muted-foreground"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    className="text-primary disabled:opacity-50 transition-opacity"
                  >
                    {isTyping
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Send className="w-4 h-4" />
                    }
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
