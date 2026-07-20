import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Star, MapPin, Heart, Loader2, X, Clock, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useGetExplore, useSearchExplore, useListFavorites,
  useAddFavorite, useRemoveFavorite,
  getListFavoritesQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

// Fallback placeholder for places without an image
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=700&q=80';

// Map the backend's section.category to an i18n key
const CATEGORY_I18N: Record<string, string> = {
  trending: 'trending',
  hidden_gem: 'hidden_gems',
  luxury: 'luxury',
  family: 'family',
  food: 'food',
  coffee: 'coffee',
  heritage: 'history',
  nature: 'nature',
  entertainment: 'entertainment',
  shopping: 'shopping',
};

type Place = {
  id: number;
  name: string;
  category: string;
  location: string;
  description?: string | null;
  imageUrl?: string | null;
  rating?: string | number | null;
  openingHours?: string | null;
  isTrending?: boolean;
  isHiddenGem?: boolean;
  isLuxury?: boolean;
  isFamilyFriendly?: boolean;
};

export default function Explore() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Place | null>(null);
  const queryClient = useQueryClient();

  const { data: exploreData, isLoading: isLoadingExplore } = useGetExplore({
    query: { enabled: !search },
  });

  const { data: searchResults, isLoading: isLoadingSearch } = useSearchExplore(
    { q: search },
    { query: { enabled: search.length > 0 } }
  );

  const { data: favorites } = useListFavorites();
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const favoriteIds = favorites?.map((f) => f.placeId) || [];

  const handleToggleFavorite = (e: React.MouseEvent, placeId: number) => {
    e.stopPropagation();
    const isFav = favoriteIds.includes(placeId);
    if (isFav) {
      const fav = favorites?.find((f) => f.placeId === placeId);
      if (fav) {
        removeFavorite.mutate({ id: fav.id }, {
          onSuccess: () => queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() }),
        });
      }
    } else {
      addFavorite.mutate({ data: { placeId } }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() }),
      });
    }
  };

  const renderPlaces = (places: Place[]) => {
    if (!places || places.length === 0) {
      return <div className="py-8 text-center text-muted-foreground">{t('explore.no_results')}</div>;
    }

    return (
      <div className="w-full overflow-x-auto hide-scrollbar -mx-6 px-6">
        <div className="flex gap-4 w-max pb-2">
          {places.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              onClick={() => setSelected(item)}
              className="w-64 md:w-72 bg-card rounded-2xl overflow-hidden border border-border shadow-sm group cursor-pointer hover:shadow-md hover:border-primary/30 transition-all duration-300"
            >
              {/* Image */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={item.imageUrl || FALLBACK_IMG}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMG; }}
                />
                <button
                  onClick={(e) => handleToggleFavorite(e, item.id)}
                  className={cn(
                    'absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur flex items-center justify-center transition-all',
                    favoriteIds.includes(item.id)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-black/20 text-white hover:bg-primary hover:text-white'
                  )}
                >
                  <Heart className={cn('w-4 h-4', favoriteIds.includes(item.id) && 'fill-current')} />
                </button>
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur text-white text-xs px-2 py-1 rounded-md font-medium flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                  {item.rating || '4.5'}
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="text-xs text-primary font-bold mb-1 capitalize">
                  {t(`explore.${CATEGORY_I18N[item.category] || item.category}`, { defaultValue: item.category })}
                </div>
                <h3 className="font-bold text-base mb-1 truncate">{item.name}</h3>
                <div className="flex items-center text-sm text-muted-foreground justify-between">
                  <div className="flex items-center gap-1 truncate min-w-0">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen pb-24 md:pb-8 pt-6">
      <div className="max-w-7xl mx-auto px-6">

        {/* Search */}
        <div className="sticky top-16 md:top-16 z-20 bg-background/95 backdrop-blur py-4 mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder={t('explore.search_placeholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-14 pl-12 pr-12 rounded-2xl bg-card border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none shadow-sm transition-all text-base"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-14">
          {search ? (
            <section>
              <h2 className="text-2xl font-bold mb-5">{t('explore.search_results')}</h2>
              {isLoadingSearch
                ? <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                : renderPlaces((searchResults || []) as Place[])}
            </section>
          ) : isLoadingExplore ? (
            <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : (
            exploreData?.sections?.map((section, idx) => {
              const i18nKey = CATEGORY_I18N[section.category] || section.category;
              const sectionTitle = t(`explore.${i18nKey}`, { defaultValue: section.title });
              return (
                <section key={idx}>
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-2xl font-bold">{sectionTitle}</h2>
                  </div>
                  {renderPlaces(section.places as Place[])}
                </section>
              );
            })
          )}
        </div>
      </div>

      {/* ── Place Detail Modal ─────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setSelected(null)}
            />

            {/* Sheet */}
            <motion.div
              key="sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 md:top-1/2 md:left-1/2 md:bottom-auto md:-translate-x-1/2 md:-translate-y-1/2 md:w-[520px] md:max-h-[85vh] bg-card rounded-t-3xl md:rounded-3xl z-50 overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Hero image */}
              <div className="relative h-56 shrink-0">
                <img
                  src={selected.imageUrl || FALLBACK_IMG}
                  alt={selected.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMG; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <button
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/30 backdrop-blur flex items-center justify-center text-white hover:bg-black/50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-4 left-4 right-16">
                  <div className="text-xs text-white/70 font-semibold capitalize mb-1">
                    {t(`explore.${CATEGORY_I18N[selected.category] || selected.category}`, { defaultValue: selected.category })}
                  </div>
                  <h2 className="text-xl font-bold text-white leading-tight">{selected.name}</h2>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {/* Rating + location */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    {selected.rating || '4.5'}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-primary" />
                    {selected.location}
                  </span>
                </div>

                {/* Description */}
                {selected.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed">{selected.description}</p>
                )}

                {/* Opening hours */}
                {selected.openingHours && (
                  <div className="flex items-start gap-2 bg-muted rounded-xl p-3">
                    <Clock className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold mb-0.5">{t('explore.detail.opening_hours')}</p>
                      <p className="text-sm text-muted-foreground">{selected.openingHours}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer action */}
              <div className="p-4 pt-0 flex gap-3">
                <button
                  onClick={(e) => { e.stopPropagation(); handleToggleFavorite(e as any, selected.id); }}
                  className={cn(
                    'flex-1 h-12 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors border',
                    favoriteIds.includes(selected.id)
                      ? 'bg-primary/10 text-primary border-primary/20'
                      : 'bg-muted text-foreground border-border hover:bg-primary/10 hover:text-primary'
                  )}
                >
                  <Heart className={cn('w-4 h-4', favoriteIds.includes(selected.id) && 'fill-current')} />
                  {favoriteIds.includes(selected.id) ? t('explore.detail.saved') : t('explore.detail.save')}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
