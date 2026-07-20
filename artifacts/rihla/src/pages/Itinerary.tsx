import { useEffect, useRef, useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useTripStore, useUIStore } from '@/store';
import { Button } from '@/components/ui/button';
import {
  MapPin, Clock, Calendar, Heart,
  Sparkles, RefreshCw, Loader2, ArrowLeft, Tag,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
  useCreateTrip,
  useGetCurrentAuthUser,
  getListTripsQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom numbered marker
function createNumberedIcon(n: number, isActive = false) {
  return L.divIcon({
    className: '',
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
    html: `<div style="
      width:32px;height:32px;border-radius:50%;
      background:${isActive ? '#d97706' : '#15573a'};
      color:white;font-weight:700;font-size:13px;
      display:flex;align-items:center;justify-content:center;
      border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);
      cursor:pointer;transition:transform 0.15s;
    ">${n}</div>`,
  });
}

// Fly to marker on demand
function MapController({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, 15, { duration: 0.8 });
  }, [center, map]);
  return null;
}

const CATEGORY_COLORS: Record<string, string> = {
  food: 'bg-orange-100 text-orange-700 border-orange-200',
  coffee: 'bg-amber-100 text-amber-700 border-amber-200',
  heritage: 'bg-stone-100 text-stone-700 border-stone-200',
  entertainment: 'bg-purple-100 text-purple-700 border-purple-200',
  shopping: 'bg-pink-100 text-pink-700 border-pink-200',
  nature: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  luxury: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  hidden_gem: 'bg-teal-100 text-teal-700 border-teal-200',
  general: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function Itinerary() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { currentTrip, setCurrentTrip } = useTripStore();
  const { language } = useUIStore();
  const { data: authData } = useGetCurrentAuthUser();
  const createTrip = useCreateTrip();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [activeActivityIdx, setActiveActivityIdx] = useState<number | null>(null);
  const [activeCenter, setActiveCenter] = useState<[number, number] | null>(null);
  const [replacingId, setReplacingId] = useState<number | null>(null);
  const [activeDay, setActiveDay] = useState(0);
  const cardRefs = useRef<Record<number, HTMLDivElement>>({});

  useEffect(() => {
    if (!currentTrip) setLocation('/plan');
  }, [currentTrip, setLocation]);

  if (!currentTrip) return null;

  const allActivities = currentTrip.days.flatMap((d) => d.activities);

  const handleMarkerClick = (actIdx: number, lat: number, lng: number) => {
    setActiveActivityIdx(actIdx);
    setActiveCenter([lat, lng]);
    cardRefs.current[actIdx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCardClick = (actIdx: number, lat: number, lng: number) => {
    setActiveActivityIdx(actIdx);
    setActiveCenter([lat, lng]);
  };

  const handleSaveTrip = () => {
    if (!authData?.user) {
      toast({ title: 'Sign in to save trips', description: 'Log in from the Profile page.', variant: 'destructive' });
      setLocation('/profile');
      return;
    }

    if (!currentTrip) return;

    // Strip DB-only fields and convert null → undefined so Zod accepts the payload
    const payload = {
      title:           currentTrip.title,
      summary:         currentTrip.summary,
      estimatedBudget: currentTrip.estimatedBudget,
      durationDays:    currentTrip.durationDays,
      ...(currentTrip.localSecret   ? { localSecret:   currentTrip.localSecret }   : {}),
      ...(currentTrip.whyThisPlan?.length ? { whyThisPlan: currentTrip.whyThisPlan } : {}),
      ...(currentTrip.coverImageUrl ? { coverImageUrl: currentTrip.coverImageUrl } : {}),
      days: currentTrip.days.map((day, di) => ({
        dayNumber: day.dayNumber ?? di + 1,
        activities: day.activities.map((act, ai) => ({
          time:              act.time,
          title:             act.title,
          description:       act.description,
          location:          act.location,
          latitude:          act.latitude,
          longitude:         act.longitude,
          estimatedCost:     act.estimatedCost,
          estimatedDuration: act.estimatedDuration,
          category:          act.category,
          order:             act.order ?? ai,
          ...(act.imageUrl ? { imageUrl: act.imageUrl } : {}),
          ...(act.reason   ? { reason:   act.reason }   : {}),
        })),
      })),
    };

    createTrip.mutate({ data: payload as any }, {
      onSuccess: () => {
        toast({ title: '✓ Trip saved!', description: 'Find it any time under Saved.' });
        queryClient.invalidateQueries({ queryKey: getListTripsQueryKey() });
      },
      onError: () => toast({ title: 'Could not save', variant: 'destructive' }),
    });
  };

  const handleReplaceActivity = async (activityId: number, activityTitle: string) => {
    setReplacingId(activityId);
    try {
      const response = await fetch(`/api/activities/${activityId}/replace`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          tripId: currentTrip?.id || 0,
          context: `User wants a different option instead of "${activityTitle}"`,
          activityTitle,   // backend uses this when activity isn't in DB
          language,        // so replacement is in the same language
        }),
      });

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No stream');
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.done && parsed.activity) {
              // Update the activity in the store's currentTrip
              const updated = {
                ...currentTrip,
                days: currentTrip.days.map((day) => ({
                  ...day,
                  activities: day.activities.map((a) =>
                    a.id === activityId ? { ...a, ...parsed.activity } : a
                  ),
                })),
              };
              setCurrentTrip(updated);
              toast({ title: '✓ Activity replaced!' });
            }
          } catch { /* ignore */ }
        }
      }
    } catch {
      toast({ title: 'Could not replace activity', variant: 'destructive' });
    } finally {
      setReplacingId(null);
    }
  };

  const mapCenter: [number, number] = [24.7136, 46.6753];
  let globalActivityIdx = 0;

  return (
    <div className="w-full h-[calc(100dvh-4rem)] flex flex-col md:flex-row overflow-hidden bg-background">

      {/* ── Left Panel: Timeline ────────────────────────────── */}
      <div className="w-full md:w-[45%] lg:w-[42%] h-full flex flex-col overflow-hidden border-r border-border">

        {/* Trip header */}
        <div className="relative shrink-0 h-52 md:h-60 w-full bg-muted overflow-hidden">
          {currentTrip.coverImageUrl ? (
            <img
              src={currentTrip.coverImageUrl}
              alt={currentTrip.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary)/0.5) 100%)',
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          <div className="absolute top-4 left-4">
            <Link href="/plan">
              <button className="flex items-center gap-1.5 text-white/80 hover:text-white text-sm transition-colors">
                <ArrowLeft className="w-4 h-4" /> Replan
              </button>
            </Link>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl md:text-2xl font-bold leading-tight line-clamp-2">{currentTrip.title}</h1>
              <Button
                size="sm"
                onClick={handleSaveTrip}
                disabled={createTrip.isPending}
                className="shrink-0 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/20 text-white text-xs h-8"
              >
                {createTrip.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Heart className="w-3.5 h-3.5" />}
                <span className="ml-1.5">{createTrip.isPending ? 'Saving…' : t('itinerary.save')}</span>
              </Button>
            </div>
            <div className="flex items-center gap-4 mt-2.5 text-xs text-white/70">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{currentTrip.durationDays} Days</span>
              <span className="flex items-center gap-1">ر.س {currentTrip.estimatedBudget}</span>
            </div>
          </div>
        </div>

        {/* Day tabs */}
        {currentTrip.days.length > 1 && (
          <div className="shrink-0 flex gap-1 px-4 py-2 border-b border-border bg-background overflow-x-auto hide-scrollbar">
            {currentTrip.days.map((day, i) => (
              <button
                key={day.id}
                onClick={() => setActiveDay(i)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                  activeDay === i
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                Day {day.dayNumber}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          <div className="p-5 space-y-6">

            {/* AI insights */}
            {(currentTrip.whyThisPlan.length > 0 || currentTrip.localSecret) && (
              <div className="space-y-3">
                {currentTrip.whyThisPlan.length > 0 && (
                  <div className="bg-primary/5 border border-primary/15 rounded-xl p-4">
                    <h3 className="text-xs font-semibold text-primary flex items-center gap-1.5 mb-2">
                      <Sparkles className="w-3.5 h-3.5" /> {t('itinerary.why_this_plan')}
                    </h3>
                    <ul className="space-y-1.5 text-sm text-muted-foreground">
                      {currentTrip.whyThisPlan.map((reason, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-primary shrink-0" />
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {currentTrip.localSecret && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 dark:bg-amber-950/20 dark:border-amber-800/30">
                    <h3 className="text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5 mb-1.5">
                      <MapPin className="w-3.5 h-3.5" /> {t('itinerary.local_secret')}
                    </h3>
                    <p className="text-sm text-amber-800 dark:text-amber-300">{currentTrip.localSecret}</p>
                  </div>
                )}
              </div>
            )}

            {/* Timeline for active day */}
            {currentTrip.days
              .filter((_, i) => currentTrip.days.length === 1 || i === activeDay)
              .map((day) => {
                let dayActivityStartIdx = 0;
                for (let d = 0; d < currentTrip.days.indexOf(day); d++) {
                  dayActivityStartIdx += currentTrip.days[d].activities.length;
                }

                return (
                  <div key={day.id}>
                    {currentTrip.days.length === 1 && (
                      <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">
                        Day {day.dayNumber}
                      </h2>
                    )}

                    <div className="relative">
                      {/* Vertical timeline line */}
                      <div className="absolute left-[15px] top-5 bottom-5 w-px bg-border" />

                      <div className="space-y-4">
                        {day.activities.map((activity, idx) => {
                          const globalIdx = dayActivityStartIdx + idx;
                          const isActive = activeActivityIdx === globalIdx;
                          const catColor = CATEGORY_COLORS[activity.category?.toLowerCase()] || CATEGORY_COLORS.general;

                          return (
                            <motion.div
                              key={`${day.id}-${activity.id}`}
                              ref={(el) => { if (el) cardRefs.current[globalIdx] = el; }}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className="relative pl-10"
                              onClick={() => handleCardClick(globalIdx, activity.latitude, activity.longitude)}
                            >
                              {/* Timeline dot */}
                              <div className={cn(
                                'absolute left-0 top-4 w-[30px] h-[30px] rounded-full flex items-center justify-center text-[11px] font-bold ring-4 ring-background transition-colors z-10',
                                isActive ? 'bg-amber-500 text-white' : 'bg-primary text-primary-foreground'
                              )}>
                                {globalIdx + 1}
                              </div>

                              {/* Card */}
                              <div className={cn(
                                'bg-card rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden',
                                isActive
                                  ? 'border-amber-400 shadow-md shadow-amber-100 dark:shadow-amber-900/20'
                                  : 'border-border hover:border-primary/30 hover:shadow-sm'
                              )}>
                                {/* Time badge */}
                                <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                                    {activity.time}
                                  </span>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleReplaceActivity(activity.id, activity.title); }}
                                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded-md hover:bg-muted"
                                  >
                                    {replacingId === activity.id
                                      ? <Loader2 className="w-3 h-3 animate-spin" />
                                      : <RefreshCw className="w-3 h-3" />
                                    }
                                    {replacingId === activity.id ? 'Replacing…' : 'Replace'}
                                  </button>
                                </div>

                                <div className="px-4 pb-4">
                                  <h4 className="font-semibold text-base text-foreground mb-1 leading-snug">
                                    {activity.title}
                                  </h4>
                                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed line-clamp-2">
                                    {activity.description}
                                  </p>

                                  {activity.reason && (
                                    <p className="text-xs text-primary/70 italic mb-3 border-l-2 border-primary/20 pl-2">
                                      {activity.reason}
                                    </p>
                                  )}

                                  {/* Badges */}
                                  <div className="flex flex-wrap gap-1.5 mb-3">
                                    <span className="flex items-center gap-1 text-[11px] bg-muted text-muted-foreground px-2 py-0.5 rounded-md border border-border">
                                      <Clock className="w-2.5 h-2.5" /> {activity.estimatedDuration}
                                    </span>
                                    <span className="flex items-center gap-1 text-[11px] bg-muted text-muted-foreground px-2 py-0.5 rounded-md border border-border">
                                      ر.س {activity.estimatedCost}
                                    </span>
                                    <span className={cn('flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border capitalize', catColor)}>
                                      <Tag className="w-2.5 h-2.5" /> {activity.category}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <MapPin className="w-3 h-3 text-primary shrink-0" />
                                    <span className="truncate">{activity.location}</span>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* ── Right Panel: Map ────────────────────────────────── */}
      <div className="hidden md:block flex-1 h-full relative z-0">
        <MapContainer
          center={mapCenter}
          zoom={12}
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={activeCenter} />
          {allActivities.map((activity, idx) => (
            <Marker
              key={activity.id}
              position={[activity.latitude, activity.longitude]}
              icon={createNumberedIcon(idx + 1, activeActivityIdx === idx)}
              eventHandlers={{ click: () => handleMarkerClick(idx, activity.latitude, activity.longitude) }}
            >
              <Popup>
                <div className="font-sans min-w-[180px] p-1">
                  <div className="font-bold text-sm mb-1">{activity.title}</div>
                  <div className="text-xs text-gray-500 mb-1">{activity.time}</div>
                  <div className="text-xs text-gray-600">{activity.location}</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend overlay */}
        <div className="absolute bottom-6 left-4 bg-white/90 dark:bg-black/80 backdrop-blur rounded-xl p-3 shadow-lg border border-border text-xs text-muted-foreground max-w-[180px]">
          <p className="font-semibold text-foreground mb-1">{currentTrip.days.length} day{currentTrip.days.length > 1 ? 's' : ''} · {allActivities.length} stops</p>
          <p>Tap a marker or card to sync</p>
        </div>
      </div>
    </div>
  );
}
