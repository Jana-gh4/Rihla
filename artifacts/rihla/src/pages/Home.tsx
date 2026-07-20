import { Link } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowRight, Compass, MessageSquare, Sparkles, MapPin,
  Coffee, Utensils, Camera, Building2, TreePine, Star, Moon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import riyadhSkyline from '@assets/riyadh-skyline.png';

// Riyadh-relevant Unsplash images for each experience type
const EXPERIENCES = [
  {
    id: 'sunset',
    titleKey: 'sunset',
    icon: Camera,
    // Warm golden-hour desert skyline
    img: 'https://images.unsplash.com/photo-1510083368049-d0b03bf373b4?w=700&q=80',
  },
  {
    id: 'coffee',
    titleKey: 'coffee',
    icon: Coffee,
    // Arabic coffee / qahwa cups with dates
    img: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=700&q=80',
  },
  {
    id: 'heritage',
    titleKey: 'heritage',
    icon: Building2,
    // Saudi mud-brick heritage architecture (Diriyah style)
    img: 'https://images.unsplash.com/photo-1583511655826-05700d52f4d9?w=700&q=80',
  },
  {
    id: 'night',
    titleKey: 'night',
    icon: Moon,
    // City lights at night — urban entertainment
    img: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=700&q=80',
  },
  {
    id: 'food',
    titleKey: 'food',
    icon: Utensils,
    // Middle Eastern/Saudi food spread — mezze & kabsa style
    img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700&q=80',
  },
  {
    id: 'photo',
    titleKey: 'photo',
    icon: Camera,
    // Modern architectural photography — skyscrapers
    img: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=700&q=80',
  },
  {
    id: 'luxury',
    titleKey: 'luxury',
    icon: Star,
    // Luxury hotel pool / resort atmosphere
    img: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&q=80',
  },
  {
    id: 'nature',
    titleKey: 'nature',
    icon: TreePine,
    // Arabian desert escarpment / Edge of the World feel
    img: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=700&q=80',
  },
];

const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.08 } } },
  item: { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } },
};

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="w-full flex flex-col min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center text-center px-6 overflow-hidden bg-[#f8f9f5]">

        {/* Soft ambient glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-5%] left-[50%] -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-primary/8 blur-[120px]" />
          <div className="absolute top-[30%] right-[5%] w-[300px] h-[300px] rounded-full bg-pink-200/30 blur-[100px]" />
          <div className="absolute top-[20%] left-[5%] w-[250px] h-[250px] rounded-full bg-violet-200/20 blur-[80px]" />
        </div>

        {/* Hero text content */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative z-10 max-w-3xl mx-auto pb-32 md:pb-40"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('landing.start_planning')} → Riyadh</span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 leading-[1.1]">
            {t('landing.hero_title')}
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-xl mx-auto leading-relaxed">
            {t('landing.hero_subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/plan">
              <Button size="lg" className="h-14 px-10 rounded-full text-base shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow">
                {t('landing.start_planning')}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button size="lg" variant="outline" className="h-14 px-10 rounded-full text-base border-border hover:bg-primary/5">
                {t('landing.explore_riyadh')}
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Riyadh skyline illustration — anchored to hero bottom */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none select-none">
          {/* Gradient fade from page bg to transparent so illustration blends */}
          <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#f8f9f5] to-transparent z-10" />
          <motion.img
            src={riyadhSkyline}
            alt="Riyadh Skyline"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.9, ease: 'easeOut' }}
            className="w-full object-contain object-bottom max-h-[340px] md:max-h-[420px]"
          />
        </div>
      </section>

      {/* ── Experience Cards ─────────────────────────────────── */}
      <section className="w-full py-20 bg-background">
        <div className="px-6 md:px-12 mb-10 max-w-7xl mx-auto flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
              {/* "Pick a vibe" label */}
              {t('landing.experiences_subtitle')}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t('landing.experiences_title')}</h2>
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
