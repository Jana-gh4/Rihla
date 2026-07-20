import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { Home, Map as MapIcon, Compass, Bookmark, User } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import FloatingChat from '@/components/chat/FloatingChat';
import { cn } from '@/lib/utils';

interface ShellProps {
  children: ReactNode;
}

export default function Shell({ children }: ShellProps) {
  const isMobile = useIsMobile();
  const { t } = useTranslation();
  const [location] = useLocation();

  const navItems = [
    { href: '/', label: t('nav.home'), icon: Home },
    { href: '/plan', label: t('nav.plan'), icon: MapIcon },
    { href: '/explore', label: t('nav.explore'), icon: Compass },
    { href: '/saved', label: t('nav.saved'), icon: Bookmark },
    { href: '/profile', label: t('nav.profile'), icon: User },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground transition-colors duration-300 relative pb-16 md:pb-0 pt-0 md:pt-16">
      {/* Top Nav (Desktop) */}
      {!isMobile && (
        <header className="fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b border-border z-40 flex items-center px-8">
          <div className="max-w-6xl mx-auto w-full flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-primary flex items-center gap-2">
              <Compass className="w-6 h-6" />
              <span>Rihla</span>
            </Link>
            <nav className="flex items-center gap-6">
              {navItems.map((item) => {
                const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "text-sm font-medium transition-colors flex items-center gap-2",
                      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full relative">
        {children}
      </main>

      {/* Bottom Nav (Mobile) */}
      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-background border-t border-border z-40 flex items-center justify-around px-2 pb-safe">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full gap-1",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5 transition-transform", isActive && "scale-110")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* Global Floating Chat */}
      <FloatingChat />
    </div>
  );
}