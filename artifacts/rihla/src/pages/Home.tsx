import { Link } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, MapPin, Star, Coffee, Utensils, Camera, Building2, TreePine, MessageSquare, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

import sunsetEscapeImg from '@assets/generated_images/sunset_escape.jpg';
import coffeeLoverImg from '@assets/generated_images/coffee_lover.jpg';
import heritageJourneyImg from '@assets/generated_images/heritage_journey.jpg';
import riyadhNightImg from '@assets/generated_images/riyadh_after_dark.jpg';
import foodExplorerImg from '@assets/generated_images/food_explorer.jpg';
import photoTourImg from '@assets/generated_images/photography_tour.jpg';
import luxuryImg from '@assets/generated_images/luxury_experience.jpg';
import natureImg from '@assets/generated_images/nature_escape.jpg';

const EXPERIENCES = [
  { id: 'sunset', title: 'Sunset Escape', subtitle: 'Skyline views & golden hour', icon: Camera, img: sunsetEscapeImg },
  { id: 'coffee', title: 'Coffee Lover', subtitle: 'Specialty roasters & vibes', icon: Coffee, img: coffeeLoverImg },
  { id: 'heritage', title: 'Heritage Journey', subtitle: 'Diriyah & old city charm', icon: Building2, img: heritageJourneyImg },
  { id: 'night', title: 'Riyadh After Dark', subtitle: 'Boulevard & city lights', icon: Star, img: riyadhNightImg },
  { id: 'food', title: 'Food Explorer', subtitle: 'Local & global gastronomy', icon: Utensils, img: foodExplorerImg },
  { id: 'photo', title: 'Photography Tour', subtitle: 'Landmarks & architecture', icon: Camera, img: photoTourImg },
  { id: 'luxury', title: 'Luxury Experience', subtitle: 'Fine dining & high-end', icon: Star, img: luxuryImg },
  { id: 'nature', title: 'Nature Escape', subtitle: 'Edge of the world & parks', icon: TreePine, img: natureImg },
];

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full px-6 pt-12 pb-24 md:pt-24 md:pb-32 flex flex-col items-center justify-center text-center overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Compass className="w-4 h-4" />
            <span>AI Travel Companion</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            {t('landing.hero_title')}
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            {t('landing.hero_subtitle')}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/plan" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto text-base h-14 px-8 rounded-full shadow-lg hover-elevate-2">
                {t('landing.start_planning')}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/explore" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base h-14 px-8 rounded-full">
                {t('landing.explore_riyadh')}
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Curated Experiences Horizontal Scroll */}
      <section className="w-full py-16 bg-card relative">
        <div className="px-6 md:px-12 mb-8 max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            {t('landing.experiences_title')}
          </h2>
          <p className="text-muted-foreground">
            {t('landing.experiences_subtitle')}
          </p>
        </div>
        
        <div className="w-full overflow-x-auto hide-scrollbar pb-8">
          <div className="flex gap-4 px-6 md:px-12 w-max mx-auto max-w-[1400px]">
            {EXPERIENCES.map((exp, i) => (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                key={exp.id}
              >
                <Link href={`/plan?preset=${exp.id}`}>
                  <div className="group relative w-64 md:w-80 aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300">
                    <img 
                      src={exp.img} 
                      alt={exp.title} 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mb-4">
                        <exp.icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold mb-1">{exp.title}</h3>
                      <p className="text-sm text-white/80">{exp.subtitle}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="w-full py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
          {t('landing.how_it_works')}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { step: '01', title: t('landing.step_1'), desc: t('landing.step_1_desc'), icon: MessageSquare },
            { step: '02', title: t('landing.step_2'), desc: t('landing.step_2_desc'), icon: MapPin },
            { step: '03', title: t('landing.step_3'), desc: t('landing.step_3_desc'), icon: Sparkles }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="flex flex-col items-center text-center group"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform group-hover:bg-primary group-hover:text-primary-foreground">
                <item.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">{item.title}</h3>
              <p className="text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}