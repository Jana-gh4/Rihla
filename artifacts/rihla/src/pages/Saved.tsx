import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Compass, Calendar, DollarSign, MoreVertical, Trash2, Edit2, Loader2 } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useListTrips, useDeleteTrip, getListTripsQueryKey, getTrip } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useTripStore } from '@/store';

import sunsetImg from '@assets/generated_images/sunset_escape.jpg';

export default function SavedTrips() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { setCurrentTrip } = useTripStore();
  const queryClient = useQueryClient();
  
  const { data: savedTrips, isLoading } = useListTrips();
  const deleteTrip = useDeleteTrip();

  const handleDelete = (id: number) => {
    deleteTrip.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTripsQueryKey() });
      }
    });
  };

  const [loadingTripId, setLoadingTripId] = useState<number | null>(null);

  const handleOpen = async (trip: any) => {
    setLoadingTripId(trip.id);
    try {
      // Fetch the full trip (with days + activities) before navigating
      const full = await getTrip(trip.id);
      setCurrentTrip(full as any);
      setLocation('/itinerary');
    } catch {
      // fallback — navigate anyway so user isn't stuck
      setCurrentTrip(trip);
      setLocation('/itinerary');
    } finally {
      setLoadingTripId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-8 md:py-12 min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8 md:py-12 min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold mb-8">{t('saved.title')}</h1>

      {!savedTrips || savedTrips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-3xl bg-card/50">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6">
            <Compass className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold mb-2">{t('saved.no_trips')}</h2>
          <p className="text-muted-foreground mb-6 max-w-md">
            Start planning a trip and save it here to access it anytime, even offline.
          </p>
          <Link href="/plan">
            <Button size="lg" className="rounded-full px-8">
              {t('saved.start_planning')}
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedTrips.map((trip, i) => (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className="relative h-48">
                <img 
                  src={trip.coverImageUrl || sunsetImg} 
                  alt={trip.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors z-10">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit2 className="w-4 h-4 mr-2" />
                      {t('saved.rename_trip')}
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-destructive focus:text-destructive"
                      onClick={() => handleDelete(trip.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      {t('saved.delete_trip')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <div className="absolute bottom-4 left-4 right-4 text-white pointer-events-none">
                  <h3 className="font-bold text-xl mb-1 line-clamp-1">{trip.title}</h3>
                  <div className="flex items-center gap-3 text-sm text-white/80">
                    <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {trip.durationDays} Days</span>
                    <span className="flex items-center"><DollarSign className="w-3 h-3 mr-1" /> {trip.estimatedBudget}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 flex gap-2">
                <Button variant="secondary" className="w-full" onClick={() => handleOpen(trip)}>
                  {t('saved.reopen_trip')}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}