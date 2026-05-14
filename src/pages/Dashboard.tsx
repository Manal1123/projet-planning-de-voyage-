import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { voyageService } from '@/services/voyageService';
import { activiteService } from '@/services/activiteService';
import { notificationService } from '@/services/notificationService';
import { recommandationService } from '@/services/recommandationService';
import { PageLoader } from '@/components/ui/Loading';
import { Plane, MapPin, DollarSign, Activity, ArrowRight, Plus, Sparkles, RefreshCw, TrendingUp, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Voyage, Activite, Notification, DashboardStats, Recommandation } from '@/types';

const DEST_IMAGES: Record<string, string> = {
  paris: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400&q=80',
  tokyo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=80',
  bali: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80',
  marrakech: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&q=80',
  default: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&q=80',
};
const getDestImage = (dest: string) => {
  const k = dest?.toLowerCase() || '';
  return Object.entries(DEST_IMAGES).find(([key]) => k.includes(key))?.[1] || DEST_IMAGES.default;
};

const TYPE_CONFIG: Record<string, { emoji: string; color: string; bg: string; border: string }> = {
  AI_DESTINATION: { emoji: '✈️', color: '#C07A2F', bg: 'rgba(192,122,47,0.10)', border: 'rgba(192,122,47,0.18)' },
  AI_ACTIVITE:    { emoji: '🧭', color: '#10B981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.15)' },
  AI_HEBERGEMENT: { emoji: '🏨', color: '#3B82F6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.15)' },
  AI_BUDGET:      { emoji: '💰', color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)' },
  AI_PERIODE:     { emoji: '📅', color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.15)' },
  AI_CONSEIL:     { emoji: '💡', color: '#EF4444', bg: 'rgba(239,68,68,0.08)',  border: 'rgba(239,68,68,0.15)' },
};

const RecCard: React.FC<{ rec: Recommandation; i: number }> = ({ rec, i }) => {
  const type = rec.type ?? 'AI_DESTINATION';
  const cfg = TYPE_CONFIG[type] ?? TYPE_CONFIG['AI_DESTINATION'];
  const tags = rec.tags ? rec.tags.split(',').filter(Boolean) : [];
  const budget = rec.budgetMin && rec.budgetMax ? `${rec.budgetMin}–${rec.budgetMax} ${rec.devise ?? 'MAD'}` : null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="p-5 rounded-2xl glass-card flex flex-col gap-3 relative overflow-hidden"
      style={{ borderColor: cfg.border }}>
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-15 blur-2xl" style={{ background: cfg.color }} />
      <span className="text-3xl leading-none">{cfg.emoji}</span>
      <div>
        <h3 className="font-bold text-stone-800 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{rec.nom || type.replace('AI_', '')}</h3>
        {rec.pays && <p className="text-xs mt-0.5" style={{ color: 'rgba(44,31,14,0.5)' }}>{rec.pays}</p>}
      </div>
      {budget && (
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(44,31,14,0.75)' }}>
          <DollarSign className="h-3 w-3" style={{ color: cfg.color }} />
          <span>{budget}</span>
        </div>
      )}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>{tag}</span>
          ))}
        </div>
      )}
      {rec.bestTime && <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>🗓 {rec.bestTime}</p>}
    </motion.div>
  );
};

const StatBox: React.FC<{ title: string; value: string | number; subtitle: string; icon: React.ReactNode; color: string; i: number }> = ({ title, value, subtitle, icon, color, i }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
    whileHover={{ y: -3 }}
    className="p-5 rounded-2xl glass-card relative overflow-hidden">
    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-20 blur-xl" style={{ background: color }} />
    <div className="relative">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium" style={{ color: 'rgba(44,31,14,0.6)' }}>{title}</p>
        <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: `${color}1A`, border: `1px solid ${color}30` }}>
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <p className="text-2xl font-bold text-stone-800 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{value}</p>
      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{subtitle}</p>
    </div>
  </motion.div>
);

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { formatCurrency, t } = useSettings();
  const navigate = useNavigate();

  const [voyages, setVoyages] = useState<Voyage[]>([]);
  const [activites, setActivites] = useState<Activite[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [dashCards, setDashCards] = useState<Recommandation[]>([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.idUser) return;
        const [vData, nData] = await Promise.all([
          voyageService.getByUser(user.idUser),
          notificationService.getByUser(user.idUser),
        ]);
        setNotifications(nData.slice(0, 3));
        const activitesParVoyage = await Promise.all(vData.map(v => activiteService.getByVoyage(v.idVoyage).catch(() => [] as Activite[])));
        const userActivites = activitesParVoyage.flat();
        setVoyages(vData);
        setActivites(userActivites.slice(0, 5));
        const now = new Date();
        setStats({
          totalVoyages: vData.length,
          totalCountries: vData.filter(v => new Date(v.dateFin) < now).length,
          totalBudget: vData.reduce((s, v) => s + (v.budget || 0), 0),
          totalSpent: userActivites.reduce((s, a) => s + (a.prix || 0), 0),
          upcomingTrips: vData.filter(v => new Date(v.dateDebut) > now).length,
          completedTrips: vData.filter(v => new Date(v.dateFin) < now).length,
          totalActivities: userActivites.length,
          totalNotifications: nData.length,
        });
        try {
          const cards = await recommandationService.getDashboardCards(user.idUser);
          setDashCards(cards.slice(0, 6));
        } catch { setDashCards([]); }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const handleRefreshCards = async () => {
    if (!user?.idUser) return;
    setLoadingCards(true);
    try {
      const cards = await recommandationService.generateDashboardCards(user.idUser);
      setDashCards(cards.slice(0, 6));
    } catch (e) { console.error(e); }
    finally { setLoadingCards(false); }
  };

  if (loading) return <PageLoader />;

  const getHour = () => {
    const h = new Date().getHours();
    if (h < 12) return '🌅';
    if (h < 18) return '☀️';
    return '🌙';
  };

  return (
    <div className="space-y-8 max-w-7xl">

      {/* Header Hero Banner */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="relative rounded-2xl overflow-hidden flex flex-col justify-end"
          style={{
            minHeight: '280px',
            backgroundImage: 'url(https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=85)',
            backgroundSize: 'cover',
            backgroundPosition: 'center 40%',
          }}>
          {/* Bottom dark fade so text is readable */}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(44,31,14,0.9) 0%, rgba(44,31,14,0.5) 50%, rgba(44,31,14,0.1) 100%)' }} />
          {/* Left cyan glow */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 60% at 0% 100%, rgba(0,212,255,0.07) 0%, transparent 70%)' }} />
          {/* Subtle vignette */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, rgba(44,31,14,0.35) 100%)' }} />

          {/* Top-right button */}
          <div className="absolute top-4 right-4 z-10">
            <button onClick={() => navigate('/voyages/new')}
              className="hidden sm:flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-semibold btn-primary">
              <Plus className="h-4 w-4" /> {t('newTrip')}
            </button>
          </div>

          {/* Bottom text content */}
          <div className="relative z-10 px-7 pb-7 pt-4">
            <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: 'rgba(0,212,255,0.7)', letterSpacing: '0.15em' }}>
              ODYSIA · Travel Planner
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-stone-800 leading-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              {getHour()} {t('welcomeBack')}, {user?.nom?.split(' ')[0] || 'Traveler'}
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'rgba(44,31,14,0.6)' }}>{t('whereNext')}</p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      {stats && (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatBox title={t('tripsPlanned')} value={stats.totalVoyages} subtitle={`${stats.upcomingTrips} ${t('upcomingCount')}`} icon={<Plane className="h-4 w-4" />} color="#C07A2F" i={0} />
          <StatBox title={t('completedTrips')} value={stats.completedTrips} subtitle={t('voyagesCompleted')} icon={<MapPin className="h-4 w-4" />} color="#10B981" i={1} />
          <StatBox title={t('totalBudget')} value={formatCurrency(stats.totalBudget)} subtitle={`${formatCurrency(stats.totalSpent)} ${t('spent')}`} icon={<DollarSign className="h-4 w-4" />} color="#F59E0B" i={2} />
          <StatBox title={t('totalActivities')} value={stats.totalActivities} subtitle={t('acrossTrips')} icon={<Activity className="h-4 w-4" />} color="#8B4513" i={3} />
        </div>
      )}

      {/* Budget Progress */}
      {stats && stats.totalBudget > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="p-5 rounded-2xl glass-card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" style={{ color: '#F59E0B' }} />
              <span className="text-sm font-semibold text-stone-800">Budget Overview</span>
            </div>
            <span className="text-xs font-medium badge-amber px-2 py-1 rounded-full">
              {((stats.totalSpent / stats.totalBudget) * 100).toFixed(0)}% utilisé
            </span>
          </div>
          <div className="relative h-2 rounded-full overflow-hidden" style={{ background: 'rgba(160,120,80,0.16)' }}>
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${Math.min((stats.totalSpent / stats.totalBudget) * 100, 100)}%` }}
              transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
              className="absolute h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #C07A2F, #8B4513)' }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            <span>0</span>
            <span>{formatCurrency(stats.totalBudget)}</span>
          </div>
        </motion.div>
      )}

      {/* AI Recommendations */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5" style={{ color: '#8B4513' }} />
            <h2 className="text-lg font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('dashboardAiRecommendations')}</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full badge-violet">{t('dashboardPersonalized')}</span>
          </div>
          <button onClick={handleRefreshCards} disabled={loadingCards}
            className="flex items-center gap-2 h-8 px-4 rounded-xl text-xs font-medium transition-all disabled:opacity-50"
            style={{ background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.7)' }}>
            <RefreshCw className={`h-3.5 w-3.5 ${loadingCards ? 'animate-spin' : ''}`} />
            {loadingCards ? t('dashboardGenerating') : t('dashboardRefresh')}
          </button>
        </div>

        {dashCards.length === 0 ? (
          <div className="p-12 rounded-2xl text-center glass-card" style={{ borderStyle: 'dashed' }}>
            <span className="text-5xl mb-4 block">✈️</span>
            <p className="font-semibold text-stone-800/80 mb-2">{t('dashboardNoRecommendations')}</p>
            <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>{t('dashboardGenerateRecommendations')}</p>
            <button onClick={handleRefreshCards} disabled={loadingCards}
              className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary">
              <Sparkles className="h-4 w-4" />
              {loadingCards ? t('dashboardGenerating') : t('dashboardGenerateRecommendations')}
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dashCards.map((rec, i) => <RecCard key={rec.idRecommendation} rec={rec} i={i} />)}
          </div>
        )}
      </div>

      {/* Recent Trips */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('recentTrips')}</h2>
          <button onClick={() => navigate('/voyages')}
            className="flex items-center gap-1.5 text-sm font-medium transition-colors"
            style={{ color: '#C07A2F' }}>
            {t('viewAll')} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {voyages.length === 0 ? (
          <div className="p-12 rounded-2xl text-center glass-card" style={{ borderStyle: 'dashed' }}>
            <Plane className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(160,120,80,0.36)' }} />
            <p className="font-medium text-stone-800/60 mb-1">{t('noTrip')}</p>
            <p className="text-sm mb-5" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('startPlanning')}</p>
            <button onClick={() => navigate('/voyages/new')}
              className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary">
              <Plus className="h-4 w-4" /> {t('newTrip')}
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {voyages.slice(0, 3).map((voyage, i) => {
              const now = new Date();
              const isUpcoming = new Date(voyage.dateDebut) > now;
              const isCompleted = new Date(voyage.dateFin) < now;
              const status = isUpcoming ? t('upcoming') : isCompleted ? t('completed') : t('active');
              const badgeClass = isUpcoming ? 'badge-cyan' : isCompleted ? 'badge-emerald' : 'badge-amber';
              return (
                <motion.div key={voyage.idVoyage} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -4 }}
                  onClick={() => navigate(`/voyages/${voyage.idVoyage}`)}
                  className="rounded-2xl glass-card overflow-hidden cursor-pointer">
                  <div className="h-40 relative overflow-hidden">
                    <img src={getDestImage(voyage.destination)} alt={voyage.destination}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(44,31,14,0.65) 40%, rgba(44,31,14,0.05) 100%)' }} />
                    <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${badgeClass}`}>{status}</span>
                    <div className="absolute bottom-3 left-4">
                      <p className="text-stone-800 font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>{voyage.destination}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-1.5 text-xs mb-3" style={{ color: 'rgba(44,31,14,0.55)' }}>
                      <Calendar className="h-3 w-3" />
                      {voyage.dateDebut} → {voyage.dateFin}
                      <span className="ml-auto badge-cyan text-xs px-2 py-0.5 rounded-full">{voyage.nbrJours}j</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold gradient-text">{formatCurrency(voyage.budget ?? 0)}</span>
                      <span className="text-xs" style={{ color: '#C07A2F' }}>{t('viewDetails')} →</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate('/voyages/new')}
              className="rounded-2xl glass-card flex items-center justify-center min-h-[240px] cursor-pointer"
              style={{ borderStyle: 'dashed' }}>
              <div className="text-center p-6">
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
                  style={{ background: 'rgba(192,122,47,0.10)', border: '1px solid rgba(192,122,47,0.18)' }}>
                  <Plus className="h-6 w-6" style={{ color: '#C07A2F' }} />
                </div>
                <p className="font-semibold text-stone-800/70 text-sm">{t('newTripStart')}</p>
                <p className="text-xs mt-1" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('startPlanning')}</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};