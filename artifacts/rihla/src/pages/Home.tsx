import { Link } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowRight, Compass, MessageSquare, Sparkles, MapPin,
  Coffee, Utensils, Camera, Building2, TreePine, Star, ShoppingBag, Moon
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// Real Unsplash images — each carefully chosen to match the experience
const EXPERIENCES = [
  {
    id: 'sunset',
    title: 'Sunset Escape',
    subtitle: 'Golden hour over the skyline',
    icon: Camera,
    img: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=700&q=80',
    preset: 'sunset',
  },
  {
    id: 'coffee',
    title: 'Coffee Lover',
    subtitle: 'Specialty roasters & local brews',
    icon: Coffee,
    img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&q=80',
    preset: 'coffee',
  },
  {
    id: 'heritage',
    title: 'Heritage Journey',
    subtitle: 'Diriyah & old Riyadh charm',
    icon: Building2,
    img: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=700&q=80',
    preset: 'heritage',
  },
  {
    id: 'night',
    title: 'Riyadh After Dark',
    subtitle: 'Boulevard & city lights',
    icon: Moon,
    img: 'https://images.unsplash.com/photo-1519567770579-c2fc5436bcf8?w=700&q=80',
    preset: 'night',
  },
  {
    id: 'food',
    title: 'Food Explorer',
    subtitle: 'Local kitchens & global flavours',
    icon: Utensils,
    img: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700&q=80',
    preset: 'food',
  },
  {
    id: 'photo',
    title: 'Photography Tour',
    subtitle: 'Iconic landmarks & architecture',
    icon: Camera,
    img: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=700&q=80',
    preset: 'photo',
  },
  {
    id: 'luxury',
    title: 'Luxury Experience',
    subtitle: 'Fine dining & five-star stays',
    icon: Star,
    img: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=700&q=80',
    preset: 'luxury',
  },
  {
    id: 'nature',
    title: 'Nature Escape',
    subtitle: 'Edge of the World & wadi walks',
    icon: TreePine,
    img: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=700&q=80',
    preset: 'nature',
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
      <section className="relative w-full min-h-[88vh] flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        {/* Layered background glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[50%] -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-primary/8 blur-[120px]" />
          <div className="absolute bottom-0 right-[10%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-[100px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Travel Companion for Riyadh</span>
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

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-0.5 h-6 bg-primary/30 rounded-full"
          />
        </motion.div>
      </section>

      {/* ── Experience Cards ─────────────────────────────────── */}
      <section className="w-full py-20 bg-card/50">
        <div className="px-6 md:px-12 mb-10 max-w-7xl mx-auto flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">Pick a vibe</p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">{t('landing.experiences_title')}</h2>
            <p className="text-muted-foreground mt-2">{t('landing.experiences_subtitle')}</p>
          </div>
          <Link href="/plan">
            <Button variant="ghost" className="hidden md:flex items-center gap-1 text-primary">
              See all <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="w-full overflow-x-auto hide-scrollbar pb-4">
          <div className="flex gap-4 px-6 md:px-12" style={{ width: 'max-content' }}>
            {EXPERIENCES.map((exp, i) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.07, duration: 0.5 }}
              >
                <Link href={`/plan?preset=${exp.preset}`}>
                  <div className="group relative w-56 md:w-72 rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-500"
                    style={{ aspectRatio: '3/4' }}>
                    <img
                      src={exp.img}
                      alt={exp.title}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                    {/* Category pill */}
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs font-medium border border-white/20">
                        <exp.icon className="w-3 h-3" />
                        {exp.title}
                      </span>
                    </div>

                    {/* Bottom content */}
                    <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                      <h3 className="text-xl font-bold mb-1 group-hover:text-primary-foreground transition-colors">
                        {exp.title}
                      </h3>
                      <p className="text-sm text-white/75 mb-4">{exp.subtitle}</p>
                      <div className="flex items-center gap-1.5 text-xs text-white/60 group-hover:text-white/80 transition-colors">
                        <span>Plan this</span>
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1 duration-200" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section className="w-full py-28 px-6 md:px-12">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">Simple process</p>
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
      <section className="w-full px-6 md:px-12 pb-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl bg-primary overflow-hidden p-12 md:p-16 text-center"
          >
            {/* Decorative glows */}
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

            <div className="relative z-10">
              <Compass className="w-12 h-12 text-primary-foreground/60 mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Ready to discover Riyadh?
              </h2>
              <p className="text-primary-foreground/70 mb-8 max-w-md mx-auto">
                Tell Rihla what you love and get a hand-crafted itinerary in under a minute.
              </p>
              <Link href="/plan">
                <Button
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90 h-14 px-10 rounded-full text-base font-semibold shadow-xl"
                >
                  Start Planning for Free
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
