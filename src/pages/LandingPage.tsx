import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles, Map, Calendar, Zap, Star, Globe, Shield, ChevronRight } from 'lucide-react';

const DESTINATIONS = [
  { city: 'Tokyo', country: 'Japan', img: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80', tag: 'Asia' },
  { city: 'Santorini', country: 'Greece', img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80', tag: 'Europe' },
  { city: 'Marrakech', country: 'Morocco', img: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&q=80', tag: 'Africa' },
  { city: 'New York', country: 'USA', img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&q=80', tag: 'Americas' },
  { city: 'Bali', country: 'Indonesia', img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80', tag: 'Asia' },
  { city: 'Paris', country: 'France', img: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400&q=80', tag: 'Europe' },
];

export const LandingPage: React.FC = () => {
  const { t, language, setLanguage } = useSettings();
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3]);
  const heroY = useTransform(scrollY, [0, 400], [0, 80]);

  // Statistiques dynamiques
  const STATS = [
    { value: t('statsAvgRating'), label: t('statsAvgRatingLabel') },
    { value: t('statsSatisfaction'), label: t('statsSatisfactionLabel') },
    { value: t('statsDestinations'), label: t('statsDestinationsLabel') },
    { value: t('statsTripsPlanned'), label: t('statsTripsPlannedLabel') },
  ];

  // Fonctionnalités dynamiques
  const FEATURES = [
    {
      icon: Sparkles,
      title: t('featureAITitle'),
      desc: t('featureAIDesc'),
      color: '#C07A2F',
      bg: 'rgba(192,122,47,0.12)',
      border: 'rgba(192,122,47,0.22)',
    },
    {
      icon: Map,
      title: t('featureMapsTitle'),
      desc: t('featureMapsDesc'),
      color: '#8B4513',
      bg: 'rgba(139,69,19,0.12)',
      border: 'rgba(139,69,19,0.20)',
    },
    {
      icon: Calendar,
      title: t('featurePlanningTitle'),
      desc: t('featurePlanningDesc'),
      color: '#3B82F6',
      bg: 'rgba(59,130,246,0.1)',
      border: 'rgba(59,130,246,0.2)',
    },
    {
      icon: Globe,
      title: t('featureWorldwideTitle'),
      desc: t('featureWorldwideDesc'),
      color: '#10B981',
      bg: 'rgba(16,185,129,0.1)',
      border: 'rgba(16,185,129,0.2)',
    },
    {
      icon: Shield,
      title: t('featureSecurityTitle'),
      desc: t('featureSecurityDesc'),
      color: '#F59E0B',
      bg: 'rgba(245,158,11,0.1)',
      border: 'rgba(245,158,11,0.2)',
    },
    {
      icon: Star,
      title: t('featureRecommendationsTitle'),
      desc: t('featureRecommendationsDesc'),
      color: '#EF4444',
      bg: 'rgba(239,68,68,0.1)',
      border: 'rgba(239,68,68,0.2)',
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: '#FAF3E4', fontFamily: "'DM Sans', sans-serif" }}>

      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #C07A2F, transparent)' }} />
        <div className="absolute top-1/2 -right-40 w-80 h-80 rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, #8B4513, transparent)' }} />
        <div className="absolute -bottom-20 left-1/3 w-64 h-64 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #3B82F6, transparent)' }} />
      </div>

      {/* Nav */}
      <nav className="relative z-50 flex items-center justify-between px-6 lg:px-12 py-5"
        style={{ borderBottom: '1px solid rgba(160,120,80,0.11)' }}>
        <Link to="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 0 20px rgba(192,122,47,0.32)' }}>
            <Zap className="h-5 w-5 text-stone-800" />
          </div>
          <span className="text-xl font-bold gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>ODYSIA</span>
        </Link>

        <div className="flex items-center gap-3">
          {/* Lang selector */}
          <div className="hidden sm:flex items-center gap-1 p-1 rounded-lg" style={{ background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.18)' }}>
            {(['fr', 'en', 'ar'] as const).map(l => (
              <button key={l} onClick={() => setLanguage(l)}
                className="px-2 py-1 rounded text-xs font-medium transition-all"
                style={{ background: language === l ? 'rgba(192,122,47,0.22)' : 'transparent', color: language === l ? '#C07A2F' : 'rgba(44,31,14,0.5)' }}>
                {l === 'fr' ? '🇫🇷' : l === 'en' ? '🇬🇧' : '🇸🇦'}
              </button>
            ))}
          </div>
          <Link to="/login">
            <button className="h-9 px-4 rounded-xl text-sm font-medium transition-all"
              style={{ background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.75)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'white'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(192,122,47,0.32)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'rgba(44,31,14,0.75)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(160,120,80,0.22)'; }}>
              {t('landingConnect')}
            </button>
          </Link>
          <Link to="/register">
            <button className="h-9 px-4 rounded-xl text-sm font-semibold btn-primary">
              {t('landingRegister')}
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <motion.section style={{ opacity: heroOpacity, y: heroY }}
        className="relative flex flex-col items-center text-center px-6 pt-20 pb-16 max-w-5xl mx-auto">

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          

          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6" style={{ fontFamily: 'Syne, sans-serif', color: '#2C1F0E' }}>
            {t('landingTitle')}{' '}
            <span className="gradient-text">{t('landingTitleAccent')}</span>
          </h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
            {t('landingDesc')}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/register">
              <button className="h-12 px-8 rounded-xl text-base font-semibold btn-primary flex items-center gap-2">
                {t('getStarted')} <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
            <Link to="/login">
              <button className="h-12 px-8 rounded-xl text-base font-medium flex items-center gap-2 transition-all"
                style={{ background: 'rgba(160,120,80,0.09)', border: '1px solid rgba(160,120,80,0.26)', color: 'rgba(44,31,14,0.82)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(192,122,47,0.32)'; (e.currentTarget as HTMLElement).style.color = 'white'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(160,120,80,0.26)'; (e.currentTarget as HTMLElement).style.color = 'rgba(44,31,14,0.82)'; }}>
                {t('signInBtn')} <ChevronRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
          {STATS.map((s, i) => (
            <div key={s.label} className="p-5 rounded-2xl glass-card text-center">
              <p className="text-3xl font-bold gradient-text mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{s.value}</p>
              <p className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{s.label}</p>
            </div>
          ))}
        </motion.div>
      </motion.section>

      {/* Destinations Carousel */}
      <section className="py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-4xl font-bold text-stone-800 mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
              {t('popularDestinations')}
            </h2>
            <p className="text-base" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('popularDestinationsDesc')}</p>
          </motion.div>
        </div>
        <div className="flex gap-5 overflow-x-auto pb-4 px-6 lg:px-12 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
          {DESTINATIONS.map((dest, i) => (
            <motion.div key={dest.city} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="shrink-0 w-64 rounded-2xl overflow-hidden cursor-pointer relative group"
              style={{ border: '1px solid rgba(160,120,80,0.18)' }}>
              <img src={dest.img} alt={dest.city} className="w-full h-44 object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8) 40%, transparent 100%)' }} />
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-medium badge-cyan">{dest.tag}</div>
              <div className="absolute bottom-4 left-4">
                <p className="text-stone-800 font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif' }}>{dest.city}</p>
                <p className="text-sm" style={{ color: 'rgba(44,31,14,0.7)' }}>{dest.country}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-6 lg:px-12 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-stone-800 mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
            {t('everythingYouNeed')}
          </h2>
          <p className="text-base max-w-xl mx-auto" style={{ color: 'rgba(44,31,14,0.55)' }}>
            {t('everythingYouNeedDesc')}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feat, i) => (
            <motion.div key={feat.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="p-6 rounded-2xl glass-card relative overflow-hidden"
              style={{ borderColor: feat.border }}>
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 blur-2xl"
                style={{ background: feat.color }} />
              <div className="relative">
                <div className="h-11 w-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: feat.bg, border: `1px solid ${feat.border}` }}>
                  <feat.icon className="h-5 w-5" style={{ color: feat.color }} />
                </div>
                <h3 className="font-bold text-stone-800 mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>{feat.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(44,31,14,0.55)' }}>{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="max-w-3xl mx-auto rounded-3xl p-12 text-center relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgba(192,122,47,0.12), rgba(139,69,19,0.12))', border: '1px solid rgba(192,122,47,0.22)' }}>
          <div className="absolute inset-0 opacity-30"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(192,122,47,0.18), transparent 60%)' }} />
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-800 mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
              {t('readyToExplore')}
            </h2>
            <p className="text-base mb-8" style={{ color: 'rgba(255,255,255,0.55)' }}>
              {t('readyToExploreDesc')}
            </p>
            <Link to="/register">
              <button className="h-12 px-10 rounded-xl text-base font-semibold btn-primary inline-flex items-center gap-2">
                {t('startFree')} <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 text-center" style={{ borderTop: '1px solid rgba(160,120,80,0.14)', color: 'rgba(160,120,80,0.42)', fontSize: 14 }}>
        <p>{t('footerCopyright')}</p>
      </footer>
    </div>
  );
};