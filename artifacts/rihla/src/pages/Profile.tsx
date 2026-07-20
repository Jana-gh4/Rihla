import { useTranslation } from 'react-i18next';
import { useUIStore } from '@/store';
import { Button } from '@/components/ui/button';
import { User, LogIn, LogOut, Settings, Globe, Moon, Sun, Bookmark, MapPin, Loader2 } from 'lucide-react';
import { useGetCurrentAuthUser, useGetPreferences, useSavePreferences, useListTrips, useListFavorites, getGetPreferencesQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

export default function Profile() {
  const { t } = useTranslation();
  const { language, theme, setLanguage, setTheme } = useUIStore();
  const queryClient = useQueryClient();
  
  // Real auth hook from API
  const { data: authData, isLoading: isLoadingAuth } = useGetCurrentAuthUser();
  const user = authData?.user;

  const { data: prefs, isLoading: isLoadingPrefs } = useGetPreferences({ query: { enabled: !!user } });
  const savePrefs = useSavePreferences();

  const { data: trips } = useListTrips({ query: { enabled: !!user } });
  const { data: favorites } = useListFavorites({ query: { enabled: !!user } });

  useEffect(() => {
    if (prefs?.language && prefs.language !== language) {
      setLanguage(prefs.language as 'en' | 'ar');
    }
  }, [prefs?.language]);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
    if (user) {
      savePrefs.mutate({ data: { language: newLang } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetPreferencesQueryKey() });
        }
      });
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-6 py-8 md:py-12 min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold mb-8">{t('profile.title')}</h1>

      {/* Auth Card */}
      <div className="bg-card border border-border rounded-3xl p-6 md:p-8 flex items-center justify-between shadow-sm mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 overflow-hidden">
            {user?.profileImageUrl ? (
              <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8" />
            )}
          </div>
          <div>
            {isLoadingAuth ? (
              <div className="h-6 w-32 bg-muted animate-pulse rounded mb-2" />
            ) : user ? (
              <>
                <h2 className="text-xl font-bold">{user.firstName || 'Traveler'} {user.lastName || ''}</h2>
                <p className="text-muted-foreground">{user.email}</p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold mb-1">Guest Traveler</h2>
                <p className="text-sm text-muted-foreground max-w-[200px] leading-snug">{t('profile.guest_msg')}</p>
              </>
            )}
          </div>
        </div>
        
        {!isLoadingAuth && (
          <div>
            {user ? (
              <a href="/api/logout?returnTo=/">
                <Button variant="outline" className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20">
                  <LogOut className="w-4 h-4 mr-2" /> {t('profile.logout')}
                </Button>
              </a>
            ) : (
              <a href="/api/login?returnTo=/">
                <Button>
                  <LogIn className="w-4 h-4 mr-2" /> {t('profile.login')}
                </Button>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Stats (only show if logged in) */}
      {user && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center hover-elevate-1 transition-all">
            <Bookmark className="w-6 h-6 text-primary mb-2" />
            <div className="text-2xl font-bold">{trips?.length || 0}</div>
            <div className="text-sm text-muted-foreground">{t('profile.saved_trips')}</div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center hover-elevate-1 transition-all">
            <MapPin className="w-6 h-6 text-accent mb-2" />
            <div className="text-2xl font-bold">{favorites?.length || 0}</div>
            <div className="text-sm text-muted-foreground">{t('profile.favorite_places')}</div>
          </div>
        </div>
      )}

      {/* Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2 px-2">
          <Settings className="w-5 h-5 text-primary" /> {t('profile.preferences')}
        </h3>
        
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium">{t('profile.language')}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={toggleLanguage} className="w-24 relative overflow-hidden">
              {savePrefs.isPending && (
                <div className="absolute inset-0 bg-secondary/80 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              )}
              {language === 'en' ? 'العربية' : 'English'}
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              {theme === 'light' ? (
                <Sun className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Moon className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="font-medium">{t('profile.theme')}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={toggleTheme} className="w-24">
              {theme === 'light' ? 'Dark' : 'Light'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}