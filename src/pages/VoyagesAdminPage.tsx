import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { voyageService } from '@/services/voyageService';
import { PageLoader } from '@/components/ui/Loading';
import { Search, Trash2, Plane, RefreshCw, Eye, AlertTriangle, Calendar, DollarSign, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Voyage } from '@/types';

export const VoyagesAdminPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t, formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [voyages, setVoyages] = useState<Voyage[]>([]);
  const [filtered, setFiltered] = useState<Voyage[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError] = useState('');

  const loadVoyages = async () => {
    setLoading(true); setError('');
    try { const data = await voyageService.getAll(); setVoyages(data); setFiltered(data); }
    catch { setError(t('loadError')); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (!isAdmin) { navigate('/dashboard'); return; }
    loadVoyages();
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (!search.trim()) { setFiltered(voyages); return; }
    const q = search.toLowerCase();
    setFiltered(voyages.filter(v =>
      v.source?.toLowerCase().includes(q) || v.destination?.toLowerCase().includes(q) ||
      v.typeVoyage?.toLowerCase().includes(q) || v.typeDeTransport?.toLowerCase().includes(q)
    ));
  }, [search, voyages]);

  const handleDelete = async (id: number) => {
    setDeleteLoading(true);
    try { await voyageService.delete(id); setVoyages(prev => prev.filter(v => v.idVoyage !== id)); setSelected(prev => { const s = new Set(prev); s.delete(id); return s; }); }
    catch { setError(t('deleteError')); }
    finally { setDeleteLoading(false); setDeleteTarget(null); }
  };

  const toggleSelect = (id: number) => {
    setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  };

  const deleteSelected = async () => {
    if (!confirm(`Supprimer ${selected.size} voyage(s) ?`)) return;
    await Promise.all(Array.from(selected).map(id => voyageService.delete(id)));
    setVoyages(prev => prev.filter(v => !selected.has(v.idVoyage)));
    setSelected(new Set());
  };

  if (loading) return <PageLoader />;

  const now = new Date();

  return (
    <div className="space-y-6 max-w-7xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <Plane className="h-5 w-5" style={{ color: '#10B981' }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('tripManagement')}</h1>
            <p className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{filtered.length} voyage(s)</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={loadVoyages} className="h-9 w-9 rounded-xl flex items-center justify-center nav-item">
            <RefreshCw className="h-4 w-4 text-stone-800/50" />
          </button>
          {selected.size > 0 && (
            <button onClick={deleteSelected}
              className="flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium transition-all"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>
              <Trash2 className="h-4 w-4" /> Supprimer ({selected.size})
            </button>
          )}
        </div>
      </motion.div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(160,120,80,0.5)' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchByDest')}
          className="w-full md:w-80 h-10 pl-10 pr-4 rounded-xl text-sm input-premium" />
      </div>

      {error && <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>{error}</div>}

      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(160,120,80,0.14)', background: 'rgba(160,120,80,0.05)' }}>
                <th className="px-4 py-3 w-8">
                  <input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0}
                    onChange={e => setSelected(e.target.checked ? new Set(filtered.map(v => v.idVoyage)) : new Set())}
                    className="rounded" />
                </th>
                {['Itinéraire', 'Voyageur', 'Dates', 'Transport', 'Budget', 'Statut', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'rgba(255,255,255,0.35)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-sm" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('noTrip')}</td></tr>
              ) : filtered.map((v, i) => {
                const isActive = new Date(v.dateDebut) <= now && new Date(v.dateFin) >= now;
                const isUpcoming = new Date(v.dateDebut) > now;
                const badgeClass = isUpcoming ? 'badge-cyan' : isActive ? 'badge-amber' : 'badge-emerald';
                const statusLabel = isUpcoming ? 'À venir' : isActive ? 'En cours' : 'Terminé';
                return (
                  <motion.tr key={v.idVoyage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    style={{ borderBottom: '1px solid rgba(160,120,80,0.09)', background: selected.has(v.idVoyage) ? 'rgba(0,212,255,0.03)' : 'transparent' }}>
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selected.has(v.idVoyage)} onChange={() => toggleSelect(v.idVoyage)} className="rounded" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: 'rgba(192,122,47,0.10)', border: '1px solid rgba(192,122,47,0.14)' }}>
                          <Plane className="h-3.5 w-3.5" style={{ color: '#C07A2F' }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-stone-800/80">{v.source} → {v.destination}</p>
                          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{v.nbrJours} jours · {v.typeVoyage}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {v.utilisateur ? (
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-stone-800"
                            style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)' }}>
                            {v.utilisateur.nom?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-stone-800/80">{v.utilisateur.nom}</p>
                            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{v.utilisateur.email}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5" style={{ color: 'rgba(160,120,80,0.42)' }} />
                          <span className="text-xs" style={{ color: 'rgba(160,120,80,0.42)' }}>—</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'rgba(44,31,14,0.55)' }}>
                      <div className="flex items-center gap-1"><Calendar className="h-3 w-3" />{v.dateDebut}</div>
                      <div className="mt-0.5" style={{ color: 'rgba(160,120,80,0.42)' }}>→ {v.dateFin}</div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'rgba(44,31,14,0.6)' }}>{v.typeDeTransport}</td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-bold gradient-text">{formatCurrency(v.budget || 0)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeClass}`}>{statusLabel}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => navigate(`/voyages/${v.idVoyage}?readOnly=true`)}
                          className="h-7 w-7 rounded-lg flex items-center justify-center"
                          style={{ color: '#C07A2F', background: 'rgba(192,122,47,0.10)' }}>
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setDeleteTarget(v.idVoyage)}
                          className="h-7 w-7 rounded-lg flex items-center justify-center"
                          style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)' }}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteTarget !== null && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50" style={{ background: 'rgba(100,60,20,0.35)', backdropFilter: 'blur(8px)' }}
              onClick={() => setDeleteTarget(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <div className="w-full max-w-sm pointer-events-auto p-6 rounded-2xl text-center"
                style={{ background: 'rgba(250,245,236,0.97)', border: '1px solid rgba(160,120,80,0.22)' }}>
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}>
                  <AlertTriangle className="h-6 w-6" style={{ color: '#F87171' }} />
                </div>
                <h3 className="font-bold text-stone-800 mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>Supprimer ce voyage ?</h3>
                <p className="text-sm mb-5" style={{ color: 'rgba(44,31,14,0.55)' }}>Cette action est irréversible.</p>
                <div className="flex gap-3">
                  <button onClick={() => setDeleteTarget(null)}
                    className="flex-1 h-10 rounded-xl text-sm font-medium transition-all"
                    style={{ background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.7)' }}>
                    Annuler
                  </button>
                  <button onClick={() => handleDelete(deleteTarget!)} disabled={deleteLoading}
                    className="flex-1 h-10 rounded-xl text-sm font-semibold transition-all"
                    style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#F87171' }}>
                    {deleteLoading ? 'Suppression...' : 'Supprimer'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};