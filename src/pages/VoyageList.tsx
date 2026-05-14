import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { voyageService } from '@/services/voyageService';
import { PageLoader } from '@/components/ui/Loading';
import { Plus, Search, Plane, ArrowRight, Trash2, Pencil, Calendar, Users, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Voyage } from '@/types';

const DEST_IMAGES: Record<string, string> = {
  paris: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=500&q=80',
  tokyo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=500&q=80',
  bali: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=500&q=80',
  marrakech: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=500&q=80',
  santorini: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=500&q=80',
  newyork: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=500&q=80',
  dubai: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500&q=80',
  rome: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=500&q=80',
  default: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&q=80',
};
const getImg = (dest: string) => {
  const k = dest?.toLowerCase().replace(/\s+/g, '') || '';
  return Object.entries(DEST_IMAGES).find(([key]) => k.includes(key))?.[1] || DEST_IMAGES.default;
};

export const VoyageList: React.FC = () => {
  const { user } = useAuth();
  const { t, formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [voyages, setVoyages] = useState<Voyage[]>([]);
  const [filtered, setFiltered] = useState<Voyage[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Voyage | null>(null);

  useEffect(() => {
    const fetch = async () => {
      if (!user?.idUser) return;
      try {
        const data = await voyageService.getByUser(user.idUser);
        setVoyages(data);
        setFiltered(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  useEffect(() => {
    const now = new Date();
    let result = voyages;
    if (search) result = result.filter(v =>
      v.destination?.toLowerCase().includes(search.toLowerCase()) || v.source?.toLowerCase().includes(search.toLowerCase())
    );
    if (filterStatus !== 'all') {
      if (filterStatus === 'upcoming') result = result.filter(v => new Date(v.dateDebut) > now);
      if (filterStatus === 'completed') result = result.filter(v => new Date(v.dateFin) < now);
      if (filterStatus === 'active') result = result.filter(v => new Date(v.dateDebut) <= now && new Date(v.dateFin) >= now);
    }
    setFiltered(result);
  }, [search, filterStatus, voyages]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await voyageService.delete(deleteTarget.idVoyage);
      setVoyages(prev => prev.filter(v => v.idVoyage !== deleteTarget.idVoyage));
    } catch (err) { console.error(err); }
    finally { setDeleteTarget(null); }
  };

  if (loading) return <PageLoader />;

  const STATUS_FILTERS = [
    { value: 'all', label: t('all') },
    { value: 'upcoming', label: 'À venir' },
    { value: 'active', label: 'En cours' },
    { value: 'completed', label: 'Terminés' },
  ];

  return (
    <div className="space-y-7 max-w-7xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('myTripsTitle')}</h1>
          <p className="mt-1 text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('myTripsDesc')}</p>
        </div>
        <button onClick={() => navigate('/voyages/new')}
          className="flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-semibold btn-primary self-start">
          <Plus className="h-4 w-4" /> {t('newTrip')}
        </button>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(160,120,80,0.5)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchByDest')}
            className="w-full h-10 pl-10 pr-4 rounded-xl text-sm input-premium" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map(f => (
            <button key={f.value} onClick={() => setFilterStatus(f.value)}
              className="h-10 px-4 rounded-xl text-sm font-medium transition-all"
              style={{
                background: filterStatus === f.value ? 'rgba(192,122,47,0.18)' : 'rgba(160,120,80,0.09)',
                border: filterStatus === f.value ? '1px solid rgba(192,122,47,0.32)' : '1px solid rgba(160,120,80,0.18)',
                color: filterStatus === f.value ? '#C07A2F' : 'rgba(44,31,14,0.6)',
              }}>
              {f.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Count */}
      {search || filterStatus !== 'all' ? (
        <p className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{filtered.length} voyage(s) trouvé(s)</p>
      ) : null}

      {/* Grid */}
      <AnimatePresence>
        {filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="p-16 rounded-2xl text-center glass-card" style={{ borderStyle: 'dashed' }}>
            <Plane className="h-12 w-12 mx-auto mb-4" style={{ color: 'rgba(160,120,80,0.30)' }} />
            <p className="font-semibold text-stone-800/60 mb-1">Aucun voyage trouvé</p>
            <p className="text-sm mb-5" style={{ color: 'rgba(160,120,80,0.5)' }}>Créez votre premier voyage pour commencer</p>
            <button onClick={() => navigate('/voyages/new')}
              className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary">
              <Plus className="h-4 w-4" /> Créer un voyage
            </button>
          </motion.div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((voyage, i) => {
              const now = new Date();
              const isUpcoming = new Date(voyage.dateDebut) > now;
              const isCompleted = new Date(voyage.dateFin) < now;
              const status = isUpcoming ? t('upcoming') : isCompleted ? t('completed') : t('active');
              const badgeClass = isUpcoming ? 'badge-cyan' : isCompleted ? 'badge-emerald' : 'badge-amber';
              return (
                <motion.div key={voyage.idVoyage}
                  layout
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl glass-card overflow-hidden group">
                  <div className="h-48 relative overflow-hidden cursor-pointer" onClick={() => navigate(`/voyages/${voyage.idVoyage}`)}>
                    <img src={getImg(voyage.destination)} alt={voyage.destination}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(44,31,14,0.82) 30%, rgba(44,31,14,0.05) 100%)' }} />
                    <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${badgeClass}`}>{status}</span>
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="font-bold text-stone-800 text-base" style={{ fontFamily: 'Syne, sans-serif' }}>{voyage.destination}</h3>
                      <p className="text-xs" style={{ color: 'rgba(44,31,14,0.6)' }}>{voyage.source} → {voyage.destination}</p>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="flex items-center gap-3 text-xs" style={{ color: 'rgba(44,31,14,0.55)' }}>
                      <div className="flex items-center gap-1"><Calendar className="h-3 w-3" />{voyage.dateDebut}</div>
                      <span>→</span>
                      <span>{voyage.dateFin}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="badge-cyan text-xs px-2 py-0.5 rounded-full font-medium">{voyage.nbrJours} {t('days')}</span>
                      <span className="badge-violet text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                        <Users className="h-2.5 w-2.5" />{voyage.nbrAdults}
                      </span>
                      {voyage.nbrChildren > 0 && <span className="badge-amber text-xs px-2 py-0.5 rounded-full font-medium">{voyage.nbrChildren} enfants</span>}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-bold gradient-text">{formatCurrency(voyage.budget || 0)}</span>
                      <div className="flex gap-1">
                        <button onClick={() => navigate(`/voyages/${voyage.idVoyage}`)}
                          className="h-8 w-8 rounded-xl flex items-center justify-center transition-all nav-item">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        {!isCompleted && (
                          <button onClick={() => navigate(`/voyages/${voyage.idVoyage}/edit`)}
                            className="h-8 w-8 rounded-xl flex items-center justify-center transition-all"
                            style={{ color: '#C07A2F', background: 'rgba(192,122,47,0.10)' }}>
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button onClick={() => setDeleteTarget(voyage)}
                          className="h-8 w-8 rounded-xl flex items-center justify-center transition-all"
                          style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)' }}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Add new */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: filtered.length * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate('/voyages/new')}
              className="rounded-2xl glass-card flex items-center justify-center min-h-[280px] cursor-pointer"
              style={{ borderStyle: 'dashed' }}>
              <div className="text-center p-6">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                  style={{ background: 'rgba(0,212,255,0.07)', border: '1px solid rgba(192,122,47,0.18)' }}>
                  <Plus className="h-7 w-7" style={{ color: '#C07A2F' }} />
                </div>
                <p className="font-semibold text-stone-800/60 text-sm">{t('newTrip')}</p>
                <p className="text-xs mt-1" style={{ color: 'rgba(160,120,80,0.42)' }}>Planifier avec l'IA</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(100,60,20,0.35)', backdropFilter: 'blur(8px)' }}
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-full max-w-md rounded-2xl p-6 space-y-5"
              style={{ background: 'rgba(250,245,236,0.98)', border: '1px solid rgba(239,68,68,0.2)', boxShadow: '0 25px 60px rgba(100,60,20,0.18)' }}
              onClick={e => e.stopPropagation()}
            >
              {/* Icon */}
              <div className="flex items-center justify-center">
                <div className="h-16 w-16 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                  <AlertTriangle className="h-8 w-8" style={{ color: '#F87171' }} />
                </div>
              </div>
              {/* Text */}
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>
                  Supprimer ce voyage ?
                </h3>
                <p className="text-sm" style={{ color: 'rgba(44,31,14,0.6)' }}>
                  Le voyage vers <span className="font-semibold text-stone-800/80">{deleteTarget.destination}</span> sera définitivement supprimé. Cette action est irréversible.
                </p>
              </div>
              {/* Buttons */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(160,120,80,0.14)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.75)' }}>
                  Annuler
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: '#2C1F0E', boxShadow: '0 4px 20px rgba(239,68,68,0.3)' }}>
                  <Trash2 className="h-4 w-4" /> Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};