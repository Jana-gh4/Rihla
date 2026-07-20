import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Star, MapPin, Heart, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useGetExplore, useSearchExplore, useListFavorites, useAddFavorite, useRemoveFavorite, getListFavoritesQueryKey, getGetExploreQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

import sunsetEscapeImg from '@assets/generated_images/sunset_escape.jpg';

export default function Explore() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  // Queries
  const { data: exploreData, isLoading: isLoadingExplore } = useGetExplore({
    query: { enabled: !search }
  });
  
  const { data: searchResults, isLoading: isLoadingSearch } = useSearchExplore(
    { q: search },
    { query: { enabled: search.length > 0 } }
  );

  const { data: favorites } = useListFavorites();
  
  // Mutations
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const favoriteIds = favorites?.map(f => f.placeId) || [];

  const handleToggleFavorite = (placeId: number) => {
    const isFav = favoriteIds.includes(placeId);
    if (isFav) {
      const fav = favorites?.find(f => f.placeId === placeId);
      if (fav) {
        removeFavorite.mutate({ id: fav.id }, {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
          }
        });
      }
    } else {
      addFavorite.mutate({ data: { placeId } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
        }
      });
    }
  };

  const renderPlaces = (places: any[]) => {
    if (!places || places.length === 0) return (
      <div className="py-8 text-center text-muted-foreground">{t('explore.no_results')}</div>
    );

    return (
      <div className="w-full overflow-x-auto hide-scrollbar -mx-6 px-6">
        <div className="flex gap-4 w-max">
          {places.map((item, i) => (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              key={item.id}
              className="w-64 md:w-72 bg-card rounded-2xl overflow-hidden border border-border shadow-sm group cursor-pointer"
            >
              <div className="relative h-40 overflow-hidden">
                <img 
                  src={item.imageUrl || sunsetEscapeImg} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleFavorite(item.id);
                  }}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/20 backdrop-blur flex items-center justify-center text-white hover:bg-primary hover:text-white transition-colors"
                >
                  <Heart className={`w-4 h-4 ${favoriteIds.includes(item.id) ? 'fill-primary text-primary' : ''}`} />
                </button>
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur text-white text-xs px-2 py-1 rounded font-medium flex items-center">
                  <Star className="w-3 h-3 text-accent mr-1 fill-accent" /> {item.rating}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-primary font-bold mb-1">{item.category}</div>
                <h3 className="font-bold text-lg mb-1 truncate">{item.name}</h3>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5 mr-1 shrink-0" />
                  <span className="truncate">{item.location}</span>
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
        
        {/* Search Header */}
        <div className="sticky top-16 md:top-24 z-20 bg-background/95 backdrop-blur py-4 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              placeholder={t('explore.search_placeholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-14 pl-12 pr-4 rounded-2xl bg-card border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none shadow-sm transition-all text-base"
            />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-12">
          {search ? (
            <section>
              <h2 className="text-2xl font-bold mb-4">Search Results</h2>
              {isLoadingSearch ? (
                <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : (
                renderPlaces(searchResults || [])
              )}
            </section>
          ) : isLoadingExplore ? (
             <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : (
            exploreData?.sections?.map((section, idx) => (
              <section key={idx}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">{section.title}</h2>
                </div>
                {renderPlaces(section.places)}
              </section>
            ))
          )}
        </div>

      </div>
    </div>
  );
}