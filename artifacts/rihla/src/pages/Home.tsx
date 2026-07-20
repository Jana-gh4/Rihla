import { Link } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowRight, Compass, MessageSquare, Sparkles, MapPin,
  Coffee, Utensils, Camera, Building2, TreePine, Star, Moon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import riyadhSkyline from '@assets/riyadh-skyline.png';
// AI-generated images — each one verified to match its experience theme
import imgSunset   from '@assets/exp-sunset.jpg';
import imgHeritage from '@assets/exp-heritage.jpg';
import imgNight    from '@assets/exp-night.jpg';
import imgPhoto    from '@assets/exp-photo.jpg';

const EXPERIENCES = [
  {
    id: 'sunset',
    titleKey: 'sunset',
    icon: Camera,
    img: imgSunset,   // Golden hour over Riyadh skyline
  },
  {
    id: 'coffee',
    titleKey: 'coffee',
    icon: Coffee,
    img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&q=80', // Arabic qahwa coffee cups
  },
  {
    id: 'heritage',
    titleKey: 'heritage',
    icon: Building2,
    img: imgHeritage, // Diriyah mud-brick UNESCO site
  },
  {
    id: 'night',
    titleKey: 'night',
    icon: Moon,
    img: imgNight,    // Riyadh Boulevard at night
  },
  {
    id: 'food',
    titleKey: 'food',
    icon: Utensils,
    img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700&q=80', // Food spread
  },
  {
    id: 'photo',
    titleKey: 'photo',
    icon: Camera,
    img: imgPhoto,    // Kingdom Centre tower
  },
  {
    id: 'luxury',
    titleKey: 'luxury',
    icon: Star,
    img: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&q=80', // Luxury resort pool
  },
  {
    id: 'nature',
    titleKey: 'nature',
    icon: TreePine,
    img: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=700&q=80', // Desert sand dunes
  },
];

const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.08 } } },
  item: { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } },
};

// Background colour exactly matches the illustration's cream
const HERO_BG = '#f5f6f1';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="w-full flex flex-col min-h-screen">

      {/* ── Full-screen Hero ──────────────────────────────────── */}
      <section
        className="relative min-h-[100dvh] flex flex-col overflow-hidden"
        style={{ backgroundColor: HERO_BG }}
      >
        {/* The illustration IS the background – covers the full viewport */}
        <motion.img
          src={riyadhSkyline}
          alt="Riyadh cityscape"
          aria-hidden
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
        />

        {/*
          Tall top gradient: holds the full cream BG across the text area,
          then fades out so the illustration is fully visible at the bottom.
          - 0–55 %  → solid cream   (badge + heading + subtitle readable)
          - 55–72 % → fade to clear (transition zone above buildings)
          - 72–100% → illustration fully visible
        */}
        <div
          className="absolute top-0 left-0 right-0 pointer-events-none"
          style={{
            height: '72%',
            background: `linear-gradient(to bottom, ${HERO_BG} 0%, ${HERO_BG} 55%, transparent 100%)`,
          }}
        />

        {/* Bottom fade so the skyline dissolves into the next section */}
        <div
          className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none"
          style={{ background: `linear-gradient(to top, ${HERO_BG} 0%, transparent 100%)` }}
        />

        {/* Hero content – centred in the upper half so it sits above the buildings */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center px-6"
          style={{ paddingBottom: '28vh' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="max-w-2xl mx-auto"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20 backdrop-blur-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Travel Companion · Riyadh</span>
            </motion.div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 leading-[1.08]">
              {t('landing.hero_title')}
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-lg mx-auto leading-relaxed">
              {t('landing.hero_subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/plan">
                <Button
                  size="lg"
                  className="h-14 px-10 rounded-full text-base shadow-lg shadow-primary/20 hover:shadow-primary/35 transition-shadow"
                >
                  {t('landing.start_planning')}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/explore">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-10 rounded-full text-base bg-white/60 backdrop-blur border-border hover:bg-white/80"
                >
                  {t('landing.explore_riyadh')}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground z-10"
        >
          <span className="text-[10px] tracking-widest uppercase font-medium">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-px h-6 bg-primary/30 rounded-full"
          />
        </motion.div>
      </section>

      {/* ── Experience Cards ─────────────────────────────────── */}
      <section className="w-full py-20 bg-background">
        <div className="px-6 md:px-12 mb-10 max-w-7xl mx-auto flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
              {t('landing.experiences_subtitle')}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              {t('landing.experiences_title')}
            </h2>
          </div>
          <Link href="/plan">
            <Button variant="ghost" className="hidden md:flex items-center gap-1 text-primary">
              {t('landing.start_planning')} <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="w-full overflow-x-auto hide-scrollbar pb-4">
          <div className="flex gap-4 px-6 md:px-12" style={{ width: 'max-content' }}>
            {EXPERIENCES.map((exp, i) => {
              const title = t(`landing.experiences.${exp.titleKey}.title`);
              const subtitle = t(`landing.experiences.${exp.titleKey}.subtitle`);
              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: i * 0.07, duration: 0.5 }}
                >
                  <Link href={`/plan?preset=${exp.id}`}>
                    <div
                      className="group relative w-56 md:w-72 rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-500"
                      style={{ aspectRatio: '3/4' }}
                    >
                      <img
                        src={exp.img}
                        alt={title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        onError={(e) => {
                          // If image fails, show a coloured gradient placeholder
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                      {/* Category pill */}
                      <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs font-medium border border-white/20">
                          <exp.icon className="w-3 h-3" />
                          {title}
                        </span>
                      </div>

                      {/* Bottom content */}
                      <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                        <h3 className="text-xl font-bold mb-1">{title}</h3>
                        <p className="text-sm text-white/75 mb-4">{subtitle}</p>
                        <div className="flex items-center gap-1.5 text-xs text-white/60 group-hover:text-white/80 transition-colors">
                          <span>{t('landing.start_planning')}</span>
                          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1 duration-200" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section className="w-full py-28 px-6 md:px-12 bg-card/50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-3xl md:text-4xl font-bold">{t('landing.how_it_works')}</h2>
          </motion.div>

          <motion.div
            variants={stagger.container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-10"
          >
            {[
              { step: '01', title: t('landing.step_1'), desc: t('landing.step_1_desc'), icon: MessageSquare },
              { step: '02', title: t('landing.step_2'), desc: t('landing.step_2_desc'), icon: Sparkles },
              { step: '03', title: t('landing.step_3'), desc: t('landing.step_3_desc'), icon: MapPin },
            ].map((item) => (
              <motion.div
                key={item.step}
                variants={stagger.item}
                className="flex flex-col items-center text-center"
              >
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  <span className="absolute -top-2 -right-2 text-[10px] font-bold text-primary bg-primary/10 rounded-full w-6 h-6 flex items-center justify-center border border-primary/30">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────── */}
      <section className="w-full px-6 md:px-12 py-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl bg-primary overflow-hidden p-12 md:p-16 text-center"
          >
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
            <div className="relative z-10">
              <Compass className="w-12 h-12 text-primary-foreground/60 mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                {t('landing.hero_title')}
              </h2>
              <p className="text-primary-foreground/70 mb-8 max-w-md mx-auto">
                {t('landing.hero_subtitle')}
              </p>
              <Link href="/plan">
                <Button
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90 h-14 px-10 rounded-full text-base font-semibold shadow-xl"
                >
                  {t('landing.start_planning')}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
