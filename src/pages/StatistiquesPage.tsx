import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings, type TranslationKey } from '@/context/SettingsContext';
import { voyageService } from '@/services/voyageService';
import { activiteService } from '@/services/activiteService';
import { notificationService } from '@/services/notificationService';
import { recommandationService } from '@/services/recommandationService';
import { authService } from '@/services/authService';
import { feedbackService, type FeedbackStats, type FeedbackType } from '@/services/feedbackService';
import { PageLoader } from '@/components/ui/Loading';
import {
  Users, Plane, Activity, Bell, Star, RefreshCw, BarChart3,
  MapPin, TrendingUp, Clock, Wallet, MessageSquare, Bug, Lightbulb, Smartphone, ArrowRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Utilisateur, Voyage } from '@/types';

interface StatsData {
  totalUsers: number; totalVoyages: number; totalActivites: number;
  totalNotifications: number; totalRecommandations: number;
  recentUsers: Utilisateur[]; recentVoyages: Voyage[]; allVoyages: Voyage[];
  avgBudget: number; avgDuree: number; typePopulaire: string;
  transportPopulaire: string; budgetTotal: number;
}

const FB_CONFIG: Record<FeedbackType, { labelKey: string; color: string; gradColor: string; icon: React.ReactNode }> = {
  APPLICATION: { labelKey: 'feedbackApplication', color: '#3B82F6', gradColor: 'rgba(59,130,246,0.15)', icon: <Smartphone className="h-4 w-4" /> },
  VOYAGE:      { labelKey: 'feedbackTrip',         color: '#10B981', gradColor: 'rgba(16,185,129,0.15)', icon: <Plane className="h-4 w-4" /> },
  BUG:         { labelKey: 'feedbackBug',           color: '#EF4444', gradColor: 'rgba(239,68,68,0.15)', icon: <Bug className="h-4 w-4" /> },
  SUGGESTION:  { labelKey: 'feedbackSuggestion',   color: '#F59E0B', gradColor: 'rgba(245,158,11,0.15)', icon: <Lightbulb className="h-4 w-4" /> },
};

const TYPE_COLORS: Record<string, string> = {
  Tourisme: '#C07A2F', Adventure: '#F97316', Adventurous: '#F97316',
  Family: '#10B981', Business: '#6B7280', Romantique: '#EC4899', Autre: '#8B4513',
};

const StatBox: React.FC<{ label: string; value: string | number; sub: string; icon: React.ReactNode; color: string; i: number }> = ({ label, value, sub, icon, color, i }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
    whileHover={{ y: -3 }}
    className="p-5 rounded-2xl glass-card relative overflow-hidden">
    <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-20 blur-xl" style={{ background: color }} />
    <div className="relative">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium" style={{ color: 'rgba(44,31,14,0.55)' }}>{label}</p>
        <div className="h-8 w-8 rounded-xl flex items-center justify-center" style={{ background: `${color}1A`, border: `1px solid ${color}30` }}>
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <p className="text-2xl font-bold text-stone-800 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{value}</p>
      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{sub}</p>
    </div>
  </motion.div>
);

export const StatistiquesPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t, formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [fbStats, setFbStats] = useState<FeedbackStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true); setError('');
    try {
      const [allUsers, vData, aData, nData, rData, feedbackStats] = await Promise.all([
        authService.getAllUsers(), voyageService.getAll(),
        activiteService.getAll(), notificationService.getAll(), recommandationService.getAll(),
        feedbackService.getStats(),
      ]);
      const budgets = vData.map(v => v.budget || 0);
      const durees  = vData.map(v => v.nbrJours || 0);
      const avgBudget = budgets.length ? budgets.reduce((a, b) => a + b, 0) / budgets.length : 0;
      const avgDuree  = durees.length  ? durees.reduce((a, b) => a + b, 0)  / durees.length  : 0;
      const budgetTotal = budgets.reduce((a, b) => a + b, 0);
      const typeCounts = vData.reduce((acc: Record<string,number>, v) => { if (v.typeVoyage) acc[v.typeVoyage] = (acc[v.typeVoyage] || 0) + 1; return acc; }, {});
      const typePopulaire = Object.entries(typeCounts).sort((a,b) => b[1]-a[1])[0]?.[0] || '—';
      const transportCounts = vData.reduce((acc: Record<string,number>, v) => { if (v.typeDeTransport) acc[v.typeDeTransport] = (acc[v.typeDeTransport] || 0) + 1; return acc; }, {});
      const transportPopulaire = Object.entries(transportCounts).sort((a,b) => b[1]-a[1])[0]?.[0] || '—';
      setStats({ totalUsers: allUsers.length, totalVoyages: vData.length, totalActivites: aData.length,
        totalNotifications: nData.length, totalRecommandations: rData.length,
        recentUsers: allUsers.slice(0,5), recentVoyages: vData.slice(0,5), allVoyages: vData,
        avgBudget, avgDuree, typePopulaire, transportPopulaire, budgetTotal });
      setFbStats(feedbackStats);
    } catch { setError(t('loadError')); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (!isAdmin) { navigate('/dashboard'); return; }
    fetchData();
  }, [isAdmin, navigate]);

  const getTypeRepartition = () => {
    if (!stats) return [];
    const counts = stats.allVoyages.reduce((acc: Record<string,number>, v) => {
      const tp = v.typeVoyage || 'Autre'; acc[tp] = (acc[tp] || 0) + 1; return acc;
    }, {});
    return Object.entries(counts).sort((a,b) => b[1]-a[1])
      .map(([type, count]) => ({ type, count, pct: Math.round((count / stats.totalVoyages) * 100) }));
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8 max-w-7xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
            <BarChart3 className="h-5 w-5" style={{ color: '#C07A2F' }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('statsTitle')}</h1>
            <p className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('statsDesc')}</p>
          </div>
        </div>
        <button onClick={fetchData}
          className="h-9 w-9 rounded-xl flex items-center justify-center nav-item">
          <RefreshCw className="h-4 w-4 text-stone-800/50" />
        </button>
      </motion.div>

      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>{error}</div>
      )}

      {stats && (
        <>
          {/* Main stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatBox label={t('users')} value={stats.totalUsers} sub={t('registeredUsers')} icon={<Users className="h-4 w-4" />} color="#C07A2F" i={0} />
            <StatBox label={t('trips')} value={stats.totalVoyages} sub={t('tripsCreated')} icon={<Plane className="h-4 w-4" />} color="#10B981" i={1} />
            <StatBox label={t('totalActivities')} value={stats.totalActivites} sub={t('plannedActivities')} icon={<Activity className="h-4 w-4" />} color="#F59E0B" i={2} />
            <StatBox label={t('notifications')} value={stats.totalNotifications} sub={t('sentNotifications')} icon={<Bell className="h-4 w-4" />} color="#EF4444" i={3} />
            <StatBox label="Recommandations" value={stats.totalRecommandations} sub={t('generatedReco')} icon={<Star className="h-4 w-4" />} color="#8B4513" i={4} />
          </div>

          {/* Trip analysis */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <h2 className="text-base font-bold text-stone-800 mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>{t('tripAnalysis')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: t('avgBudgetPerTrip'), value: formatCurrency(stats.avgBudget), icon: <Wallet className="h-4 w-4" />, color: '#C07A2F' },
                { label: t('avgDuration'), value: `${Math.round(stats.avgDuree)} ${t('daysUnit')}`, icon: <Clock className="h-4 w-4" />, color: '#10B981' },
                { label: t('popularType'), value: stats.typePopulaire, icon: <TrendingUp className="h-4 w-4" />, color: '#F59E0B' },
                { label: t('favTransport'), value: stats.transportPopulaire, icon: <Plane className="h-4 w-4" />, color: '#EF4444' },
              ].map((item, i) => (
                <div key={item.label} className="p-4 rounded-2xl glass-card flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span style={{ color: item.color }}>{item.icon}</span>
                    <span className="text-xs font-medium" style={{ color: 'rgba(44,31,14,0.5)' }}>{item.label}</span>
                  </div>
                  <p className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{item.value}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Budget hero */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="p-6 rounded-2xl flex items-center justify-between relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, rgba(192,122,47,0.10), rgba(124,58,237,0.08))', border: '1px solid rgba(192,122,47,0.18)' }}>
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: '#C07A2F' }} />
            <div className="relative">
              <p className="text-sm mb-2" style={{ color: 'rgba(44,31,14,0.6)' }}>{t('cumulativeBudget')}</p>
              <p className="text-4xl font-bold gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>{formatCurrency(stats.budgetTotal)}</p>
            </div>
            <Wallet className="h-14 w-14 relative" style={{ color: 'rgba(192,122,47,0.22)' }} />
          </motion.div>

          {/* Feedback stats */}
          {fbStats && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-stone-800 flex items-center gap-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                  <MessageSquare className="h-4 w-4" style={{ color: '#8B4513' }} />
                  {t('statsFeedbacks')}
                </h2>
                <button onClick={() => navigate('/admin/feedbacks')}
                  className="flex items-center gap-1 text-xs font-medium" style={{ color: '#C07A2F' }}>
                  {t('statsViewAll')} <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: t('statsTotalFeedbacks'), value: fbStats.total, icon: <MessageSquare className="h-5 w-5" />, color: '#8B4513' },
                  { label: t('statsAvgAppRating'), value: fbStats.moyenneNotesApplication != null ? `${fbStats.moyenneNotesApplication.toFixed(1)}/5` : '—', icon: <Star className="h-5 w-5" />, color: '#F59E0B' },
                  { label: t('statsBugsReported'), value: fbStats.parType.BUG ?? 0, icon: <Bug className="h-5 w-5" />, color: '#EF4444' },
                  { label: t('statsSuggestions'), value: fbStats.parType.SUGGESTION ?? 0, icon: <Lightbulb className="h-5 w-5" />, color: '#F59E0B' },
                ].map((s, i) => (
                  <StatBox key={s.label} label={s.label} value={s.value} sub="" icon={s.icon} color={s.color} i={i} />
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {/* Type distribution */}
                <div className="p-5 rounded-2xl glass-card">
                  <h3 className="font-bold text-stone-800 text-sm mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>{t('statsTypeDistribution')}</h3>
                  <div className="space-y-4">
                    {(Object.keys(FB_CONFIG) as FeedbackType[]).map(type => {
                      const count = fbStats.parType[type] ?? 0;
                      const pct   = fbStats.total > 0 ? Math.round((count / fbStats.total) * 100) : 0;
                      const cfg   = FB_CONFIG[type];
                      return (
                        <div key={type}>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="flex items-center gap-1.5 text-sm font-medium" style={{ color: cfg.color }}>
                              {cfg.icon} {t(cfg.labelKey as TranslationKey)}
                            </span>
                            <span className="text-xs" style={{ color: 'rgba(44,31,14,0.5)' }}>{count} · {pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(160,120,80,0.16)' }}>
                            <motion.div
                              initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                              transition={{ delay: 0.5, duration: 0.6, ease: 'easeOut' }}
                              className="h-full rounded-full" style={{ background: cfg.color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent feedbacks */}
                <div className="p-5 rounded-2xl glass-card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-stone-800 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{t('statsLatestFeedbacks')}</h3>
                    <button onClick={() => navigate('/admin/feedbacks')}
                      className="flex items-center gap-1 text-xs font-medium" style={{ color: '#C07A2F' }}>
                      {t('statsSeeAll')} <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {fbStats.derniersFeedbacks.length === 0 ? (
                      <p className="text-center py-6 text-sm" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('statsNoFeedback')}</p>
                    ) : fbStats.derniersFeedbacks.slice(0, 5).map(fb => {
                      const cfg = FB_CONFIG[fb.type];
                      return (
                        <div key={fb.idFeedback} className="flex items-start gap-3">
                          <div className="h-8 w-8 shrink-0 rounded-xl flex items-center justify-center"
                            style={{ background: cfg.gradColor, border: `1px solid ${cfg.color}30` }}>
                            <span style={{ color: cfg.color }}>{cfg.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-semibold text-stone-800/70 truncate">{fb.utilisateur?.nom ?? t('userLabel')}</p>
                              <span className="text-xs px-1.5 py-0.5 rounded-full font-medium" style={{ background: cfg.gradColor, color: cfg.color }}>
                                {t(cfg.labelKey as TranslationKey)}
                              </span>
                            </div>
                            <p className="text-xs mt-0.5 truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{fb.commentaire}</p>
                          </div>
                          {fb.note != null && <span className="text-xs font-bold shrink-0" style={{ color: '#FBBF24' }}>★ {fb.note}</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Type repartition + Recent users */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="p-5 rounded-2xl glass-card">
              <h3 className="font-bold text-stone-800 text-sm mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>{t('typeRepartition')}</h3>
              {getTypeRepartition().length === 0 ? (
                <p className="text-center py-6 text-sm" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('noTrip')}</p>
              ) : (
                <div className="space-y-3">
                  {getTypeRepartition().map(({ type, count, pct }) => {
                    const color = TYPE_COLORS[type] || '#8B4513';
                    return (
                      <div key={type}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-medium" style={{ color: 'rgba(44,31,14,0.75)' }}>{type}</span>
                          <span className="text-xs" style={{ color: 'rgba(44,31,14,0.5)' }}>{count} · {pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(160,120,80,0.16)' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.5, duration: 0.6, ease: 'easeOut' }}
                            className="h-full rounded-full" style={{ background: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-5 rounded-2xl glass-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-stone-800 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{t('recentUsersTitle')}</h3>
                <button onClick={() => navigate('/admin/users')}
                  className="flex items-center gap-1 text-xs font-medium" style={{ color: '#C07A2F' }}>
                  {t('manageLink')} <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <div className="space-y-3">
                {stats.recentUsers.map(u => (
                  <div key={u.idUser} className="flex items-center gap-3">
                    <div className="h-8 w-8 shrink-0 rounded-xl flex items-center justify-center text-xs font-bold"
                      style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#2C1F0E' }}>
                      {u.nom?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-800/75 truncate">{u.nom}</p>
                      <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{u.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'ADMIN' ? 'badge-violet' : 'badge-cyan'}`}>{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent trips */}
          <div className="p-5 rounded-2xl glass-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-stone-800 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{t('recentTripsTitle')}</h3>
              <button onClick={() => navigate('/admin/voyages')} className="flex items-center gap-1 text-xs font-medium" style={{ color: '#C07A2F' }}>
                {t('manageLink')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stats.recentVoyages.map((v, i) => (
                <motion.div key={v.idVoyage} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.05 }}
                  className="flex items-start gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(160,120,80,0.07)', border: '1px solid rgba(160,120,80,0.14)' }}>
                  <div className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(192,122,47,0.10)', border: '1px solid rgba(192,122,47,0.14)' }}>
                    <MapPin className="h-4 w-4" style={{ color: '#C07A2F' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-stone-800/75 truncate">{v.source} → {v.destination}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'rgba(160,120,80,0.5)' }}>{v.dateDebut} · {v.nbrJours} {t('daysUnit')}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs font-bold gradient-text">{formatCurrency(v.budget || 0)}</span>
                      <span className="text-xs badge-cyan px-1.5 py-0.5 rounded-full">{v.typeVoyage}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
