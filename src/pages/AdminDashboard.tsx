import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { voyageService } from '@/services/voyageService';
import { authService } from '@/services/authService';
import { PageLoader } from '@/components/ui/Loading';
import { Users, Plane, ArrowRight, Trash2, Shield, MapPin, RefreshCw, TrendingUp, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Utilisateur, Voyage } from '@/types';

export const AdminDashboard: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [users, setUsers] = useState<Utilisateur[]>([]);
  const [voyages, setVoyages] = useState<Voyage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [allUsers, allVoyages] = await Promise.all([authService.getAllUsers(), voyageService.getAll()]);
      setUsers(allUsers); setVoyages(allVoyages);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (!isAdmin) { navigate('/dashboard'); return; }
    fetchData();
  }, [isAdmin, navigate]);

  const handleDeleteUser = async (id: number) => {
    if (!confirm(t('deleteUserConfirm'))) return;
    await authService.deleteUser(id);
    setUsers(prev => prev.filter(u => u.idUser !== id));
  };

  if (loading) return <PageLoader />;

  const adminCount = users.filter(u => u.role === 'ADMIN').length;
  const now = new Date();
  const activeTrips = voyages.filter(v => new Date(v.dateDebut) <= now && new Date(v.dateFin) >= now).length;

  const STATS = [
    { label: t('users'), value: users.length, icon: <Users className="h-5 w-5" />, color: '#C07A2F', sub: `${adminCount} admins` },
    { label: t('trips'), value: voyages.length, icon: <Plane className="h-5 w-5" />, color: '#10B981', sub: `${activeTrips} en cours` },
    { label: 'Budget total', value: `${(voyages.reduce((s, v) => s + (v.budget || 0), 0) / 1000).toFixed(0)}k`, icon: <TrendingUp className="h-5 w-5" />, color: '#F59E0B', sub: 'MAD cumulé' },
    { label: 'Activité', value: voyages.filter(v => new Date(v.dateDebut) > now).length, icon: <Activity className="h-5 w-5" />, color: '#8B4513', sub: 'À venir' },
  ];

  return (
    <div className="space-y-8 max-w-7xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
            <Shield className="h-5 w-5" style={{ color: '#C07A2F' }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('adminDashboard')}</h1>
            <p className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('platformOverview')}</p>
          </div>
        </div>
        <button onClick={fetchData}
          className="h-9 w-9 rounded-xl flex items-center justify-center transition-all nav-item">
          <RefreshCw className="h-4 w-4 text-stone-800/50" />
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            whileHover={{ y: -3 }}
            className="p-5 rounded-2xl glass-card relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-20 blur-xl" style={{ background: s.color }} />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium" style={{ color: 'rgba(44,31,14,0.55)' }}>{s.label}</p>
                <div className="h-8 w-8 rounded-xl flex items-center justify-center" style={{ background: `${s.color}1A`, border: `1px solid ${s.color}30` }}>
                  <span style={{ color: s.color }}>{s.icon}</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-stone-800 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{s.value}</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{s.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Users */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="rounded-2xl glass-card overflow-hidden">
          <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(160,120,80,0.14)' }}>
            <h2 className="font-bold text-stone-800 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{t('recentUsersTitle')}</h2>
            <button onClick={() => navigate('/admin/users')}
              className="flex items-center gap-1 text-xs font-medium transition-colors" style={{ color: '#C07A2F' }}>
              {t('viewAll')} <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y" style={{ borderColor: 'rgba(160,120,80,0.11)' }}>
            {users.slice(0, 5).length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('noUser')}</p>
            ) : users.slice(0, 5).map((u, i) => (
              <motion.div key={u.idUser} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.05 }}
                className="flex items-center gap-3 px-5 py-3.5">
                <div className="h-8 w-8 shrink-0 rounded-xl flex items-center justify-center text-xs font-bold"
                  style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#2C1F0E' }}>
                  {u.nom?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800/80 truncate">{u.nom || '—'}</p>
                  <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{u.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'ADMIN' ? 'badge-violet' : 'badge-cyan'}`}>{u.role}</span>
                <button onClick={() => handleDeleteUser(u.idUser)}
                  className="h-7 w-7 rounded-lg flex items-center justify-center transition-all"
                  style={{ color: 'rgba(248,113,113,0.5)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Trips */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-2xl glass-card overflow-hidden">
          <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(160,120,80,0.14)' }}>
            <h2 className="font-bold text-stone-800 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{t('recentTripsTitle')}</h2>
            <button onClick={() => navigate('/admin/voyages')}
              className="flex items-center gap-1 text-xs font-medium" style={{ color: '#C07A2F' }}>
              {t('viewAll')} <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y" style={{ borderColor: 'rgba(160,120,80,0.11)' }}>
            {voyages.slice(0, 5).length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('noTrip')}</p>
            ) : voyages.slice(0, 5).map((v, i) => {
              const isActive = new Date(v.dateDebut) <= now && new Date(v.dateFin) >= now;
              const isUpcoming = new Date(v.dateDebut) > now;
              return (
                <motion.div key={v.idVoyage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.05 }}
                  className="flex items-center gap-3 px-5 py-3.5">
                  <div className="h-8 w-8 shrink-0 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(192,122,47,0.10)', border: '1px solid rgba(192,122,47,0.14)' }}>
                    <MapPin className="h-3.5 w-3.5" style={{ color: '#C07A2F' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800/80 truncate">{v.source} → {v.destination}</p>
                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{v.dateDebut} · {v.nbrJours} j</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isActive ? 'badge-emerald' : isUpcoming ? 'badge-cyan' : 'badge-amber'}`}>
                    {isActive ? 'Actif' : isUpcoming ? 'À venir' : 'Terminé'}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
