import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { voyageService } from '@/services/voyageService';
import { activiteService } from '@/services/activiteService';
import { planningService } from '@/services/planningService';
import { itineraireService } from '@/services/itineraireService';
import { meteoService } from '@/services/meteoService';
import { packingService } from '@/services/packingService';
import { flightService, hotelService } from '@/services/travelService';
import { useSettings } from '@/context/SettingsContext';
import { PageLoader, EmptyState, LoadingSpinner } from '@/components/ui/Loading';
import {
  ArrowLeft, AlertTriangle, Plane, MapPin, Calendar, DollarSign, Users, Hotel, CloudSun,
  ArrowRight, Trash2, Sparkles, Wind, Droplets, Pencil,
  Sun, CloudRain, CloudSnow, Cloud, CloudLightning, Check, Star,
  Utensils, Search,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Voyage, Activite, Planning, Itineraire, Meteo, PackingGrouped, PrevisionJour } from '@/types';
import { RouteMap } from '@/components/planning/RouteMap';
import { ActiviteManager } from '@/components/planning/ActiviteManager';

const DAY_COLORS = ['#C07A2F','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#ec4899'];
const getDayColor = (idx: number) => DAY_COLORS[idx % DAY_COLORS.length];

const weatherIcons: Record<string, React.ReactNode> = {
  sunny: <Sun className="h-7 w-7 text-amber-400" />,
  partly_cloudy: <Cloud className="h-7 w-7 text-blue-400" />,
  cloudy: <Cloud className="h-7 w-7 text-slate-400" />,
  rainy: <CloudRain className="h-7 w-7 text-blue-500" />,
  stormy: <CloudLightning className="h-7 w-7 text-purple-400" />,
  snowy: <CloudSnow className="h-7 w-7 text-cyan-400" />,
  windy: <Wind className="h-7 w-7 text-teal-400" />,
};

const DEST_IMAGES: Record<string, string> = {
  paris: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200&q=80',
  tokyo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80',
  bali: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80',
  marrakech: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=1200&q=80',
  santorini: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200&q=80',
  dubai: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80',
  rome: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1200&q=80',
  default: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80',
};
const getImg = (dest: string) => {
  const k = dest?.toLowerCase().replace(/\s+/g,'') || '';
  return Object.entries(DEST_IMAGES).find(([key]) => k.includes(key))?.[1] || DEST_IMAGES.default;
};

// ── Premium Input ──────────────────────────────────────────────────────────
const PI: React.FC<{ label: string; value: string | number; readOnly?: boolean; type?: string; onChange?: (v: string) => void }> = ({ label, value, readOnly, type = 'text', onChange }) => (
  <div>
    <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.55)' }}>{label}</label>
    <input type={type} value={value} readOnly={readOnly} onChange={e => onChange?.(e.target.value)}
      className="w-full h-10 px-3 rounded-xl text-sm input-premium" />
  </div>
);

// ── Flights Tab ────────────────────────────────────────────────────────────
const FlightsTab: React.FC<{ voyage: Voyage }> = ({ voyage }) => {
  const { t } = useSettings();
  const [flights, setFlights] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);
  const [passengers, setPassengers] = React.useState(voyage.nbrAdults || 1);

  const handleSearch = async () => {
    setLoading(true); setSearched(true);
    try {
      const data = voyage.dateFin
        ? await flightService.searchRoundTrip(voyage.source, voyage.destination, voyage.dateDebut, voyage.dateFin, passengers)
        : await flightService.search(voyage.source, voyage.destination, voyage.dateDebut, passengers);
      setFlights(data);
    } catch { setFlights([]); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl glass-card">
        <p className="text-xs font-medium mb-4" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('prefilledInfo')}</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <PI label={t('originLabel')} value={voyage.source} readOnly />
          <PI label={t('destLabel')} value={voyage.destination} readOnly />
          <PI label={t('departureDateLabel')} value={voyage.dateDebut} readOnly type="date" />
          <PI label={t('returnLabel')} value={voyage.dateFin} readOnly type="date" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-stone-800/60">{t('passengersLabel')}</label>
            <input type="number" min={1} value={passengers} onChange={e => setPassengers(parseInt(e.target.value))}
              className="w-20 h-9 px-3 rounded-xl text-sm input-premium" />
          </div>
          <button onClick={handleSearch} disabled={loading}
            className="flex items-center gap-2 h-9 px-5 rounded-xl text-sm font-semibold btn-primary disabled:opacity-60">
            {loading ? <LoadingSpinner size={14} /> : <Search className="h-4 w-4" />}
            {t('searchFlights')}
          </button>
        </div>
      </div>
      {searched && !loading && flights.length === 0 && (
        <div className="p-12 rounded-2xl glass-card text-center">
          <Plane className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(160,120,80,0.30)' }} />
          <p className="text-stone-800/50">{t('noFlightFound')}</p>
        </div>
      )}
      {flights.map(f => (
        <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          className="p-5 rounded-2xl glass-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-11 w-11 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
              <Plane className="h-5 w-5" style={{ color: '#C07A2F' }} />
            </div>
            <div>
              <p className="font-semibold text-stone-800">{f.compagnie} · {f.numeroVol}</p>
              <p className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{f.escales === 0 ? t('direct') : `${f.escales} ${t('stops')}`}</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-center">
            <div><p className="text-xl font-bold text-stone-800">{f.heureDepart}</p><p className="text-xs" style={{ color: 'rgba(44,31,14,0.5)' }}>{f.origine}</p></div>
            <div className="flex flex-col items-center gap-1">
              <p className="text-xs" style={{ color: 'rgba(160,120,80,0.5)' }}>{f.dureeTotal}</p>
              <div className="w-16 h-px" style={{ background: 'rgba(160,120,80,0.30)' }} />
            </div>
            <div><p className="text-xl font-bold text-stone-800">{f.heureArrivee}</p><p className="text-xs" style={{ color: 'rgba(44,31,14,0.5)' }}>{f.destination}</p></div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>{f.prix} {f.devise}</p>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{t('perPerson')}</p>
            {f.nourritureIncluse && <span className="badge-emerald text-xs px-2 py-0.5 rounded-full mt-1 inline-flex items-center gap-1"><Utensils className="h-2.5 w-2.5" />{t('mealsIncluded')}</span>}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// ── Hotels Tab ─────────────────────────────────────────────────────────────
const HotelsTab: React.FC<{ voyage: Voyage }> = ({ voyage }) => {
  const { t, formatCurrency } = useSettings();
  const [hotels, setHotels] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);
  const [adults, setAdults] = React.useState(voyage.nbrAdults || 1);

  const handleSearch = async () => {
    setLoading(true); setSearched(true);
    try { const data = await hotelService.search(voyage.destination, voyage.dateDebut, voyage.dateFin, adults); setHotels(data); }
    catch { setHotels([]); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl glass-card">
        <p className="text-xs font-medium mb-4" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('prefilledInfo')}</p>
        <div className="grid md:grid-cols-3 gap-3 mb-4">
          <PI label={t('destinationLabel')} value={voyage.destination} readOnly />
          <PI label={t('arrivalLabel')} value={voyage.dateDebut} readOnly type="date" />
          <PI label={t('departLabel')} value={voyage.dateFin} readOnly type="date" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-stone-800/60">{t('adultsLabel')}</label>
            <input type="number" min={1} value={adults} onChange={e => setAdults(parseInt(e.target.value))}
              className="w-20 h-9 px-3 rounded-xl text-sm input-premium" />
          </div>
          <button onClick={handleSearch} disabled={loading}
            className="flex items-center gap-2 h-9 px-5 rounded-xl text-sm font-semibold btn-primary disabled:opacity-60">
            {loading ? <LoadingSpinner size={14} /> : <Search className="h-4 w-4" />}
            {t('searchHotels')}
          </button>
        </div>
      </div>
      {searched && !loading && hotels.length === 0 && (
        <div className="p-12 rounded-2xl glass-card text-center">
          <Hotel className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(160,120,80,0.30)' }} />
          <p className="text-stone-800/50">{t('noHotelFound')}</p>
        </div>
      )}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hotels.map((h, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            whileHover={{ y: -4 }}
            className="rounded-2xl glass-card overflow-hidden">
            <div className="h-36 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(192,122,47,0.12), rgba(139,69,19,0.12))' }}>
              <Hotel className="h-12 w-12" style={{ color: 'rgba(160,120,80,0.36)' }} />
            </div>
            <div className="p-4">
              <h3 className="font-bold text-stone-800 mb-1">{h.name}</h3>
              <div className="flex items-center gap-1 mb-2" style={{ color: 'rgba(44,31,14,0.5)' }}>
                <MapPin className="h-3 w-3" /><span className="text-xs">{h.address || voyage.destination}</span>
              </div>
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} className={`h-3.5 w-3.5 ${j < (h.rating || 0) ? 'text-amber-400 fill-amber-400' : ''}`} style={j >= (h.rating || 0) ? { color: 'rgba(160,120,80,0.30)' } : {}} />
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold gradient-text text-sm">{h.price ? formatCurrency(h.price) : t('priceNA')}</span>
                <button className="h-8 px-3 rounded-xl text-xs font-medium nav-item">{t('viewDetails')}</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// ── Planning Map ────────────────────────────────────────────────────────────
const PlanningMapSection: React.FC<{ plannings: Planning[]; destination: string }> = ({ plannings, destination }) => {
  const { t } = useSettings();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  return (
    <div className="rounded-2xl glass-card overflow-hidden">
      <div className="flex items-center justify-between p-4 flex-wrap gap-2" style={{ borderBottom: '1px solid rgba(160,120,80,0.16)' }}>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" style={{ color: '#C07A2F' }} />
          <span className="font-bold text-stone-800 text-sm">{t('mapTitle')}</span>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button onClick={() => setSelectedDay(null)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${selectedDay === null ? 'nav-active' : 'nav-item'}`}>
            {t('allDays')}
          </button>
          {plannings.map((_, i) => (
            <button key={i} onClick={() => setSelectedDay(i === selectedDay ? null : i)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${selectedDay === i ? 'nav-active' : 'nav-item'}`}>
              {t('day')} {i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="p-4">
        <RouteMap plannings={plannings} destination={destination} selectedDay={selectedDay} />
      </div>
    </div>
  );
};

// ── Planning Cards ──────────────────────────────────────────────────────────
const PlanningCards: React.FC<{ plannings: Planning[]; formatCurrency: (v: number) => string; readOnly?: boolean; onRefresh: () => Promise<void> }> = ({ plannings, formatCurrency, readOnly, onRefresh }) => {
  const { t } = useSettings();
  return (
    <div className="space-y-4">
      {plannings.map((planning, idx) => {
        const color = getDayColor(idx);
        return (
          <motion.div key={planning.idPlanning} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.06 }}
            className="rounded-2xl glass-card overflow-hidden">
            <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid ${color}20` }}>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl flex items-center justify-center text-stone-800 font-bold text-sm"
                  style={{ background: `linear-gradient(135deg, ${color}, ${color}aa)` }}>{idx + 1}</div>
                <div>
                  <p className="font-bold text-stone-800 text-sm">{t('day')} {idx + 1}</p>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    {new Date(planning.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: `${color}20`, color, border: `1px solid ${color}35` }}>
                {planning.activites?.length || 0} {t('activities')}
              </span>
            </div>
            <div className="p-4">
              <ActiviteManager planning={planning} dayIndex={idx} dayColor={color} formatCurrency={formatCurrency} readOnly={readOnly} onRefresh={onRefresh} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

// ── Tab button ──────────────────────────────────────────────────────────────
const TabBtn: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button onClick={onClick}
    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${active ? 'nav-active' : 'nav-item'}`}>
    {children}
  </button>
);

// ── VoyageDetail ────────────────────────────────────────────────────────────
export const VoyageDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const readOnly = searchParams.get('readOnly') === 'true';
  const { t, language, formatCurrency } = useSettings();
  const [voyage, setVoyage] = useState<Voyage | null>(null);
  const [activites, setActivites] = useState<Activite[]>([]);
  const [plannings, setPlannings] = useState<Planning[]>([]);
  const [itineraire, setItineraire] = useState<Itineraire | null>(null);
  const [meteos, setMeteos] = useState<Meteo[]>([]);
  const [packing, setPacking] = useState<PackingGrouped>({});
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const voyageId = parseInt(id || '0');

  const fetchAll = async () => {
    if (!voyageId) return;
    try {
      const [v, p, a, i, m, pk] = await Promise.all([
        voyageService.getById(voyageId),
        planningService.getByVoyage(voyageId),
        activiteService.getByVoyage(voyageId),
        itineraireService.getByVoyage(voyageId).catch(() => null),
        meteoService.getByVoyage(voyageId).catch(() => []),
        packingService.getByVoyage(voyageId).catch(() => ({})),
      ]);
      setVoyage(v); setPlannings(p); setActivites(a);
      setItineraire(i); setMeteos(m); setPacking(pk);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [voyageId]);

  const generateItineraire = async () => {
    setGenerating(true);
    try { await itineraireService.generate(voyageId, language); await fetchAll(); }
    catch (err) { console.error(err); } finally { setGenerating(false); }
  };
  const generateMeteo = async () => { try { await meteoService.generate(voyageId); await fetchAll(); } catch {} };
  const generatePacking = async () => { try { await packingService.generate(voyageId, language); await fetchAll(); } catch {} };
  const togglePack = async (itemId: number) => { try { await packingService.togglePack(itemId); await fetchAll(); } catch {} };

  if (loading) return <PageLoader />;
  if (!voyage) return <EmptyState title={t('tripNotFound')} description={t('tripNotFoundDesc')} />;

  const isUpcoming = new Date(voyage.dateDebut) > new Date();
  const isCompleted = new Date(voyage.dateFin) < new Date();
  const status = isUpcoming ? t('upcoming') : isCompleted ? t('completed') : t('active');
  const badgeClass = isUpcoming ? 'badge-cyan' : isCompleted ? 'badge-emerald' : 'badge-amber';
  const totalSpent = activites.reduce((s, a) => s + (a.prix || 0), 0);
  const budgetPct = Math.min(100, Math.round((totalSpent / (voyage.budget || 1)) * 100));

  const TABS = [
    { key: 'overview', label: t('tabOverview') },
    { key: 'planning', label: t('tabPlanning') },
    { key: 'meteo', label: t('tabWeather') },
    { key: 'packing', label: t('tabPacking') },
    { key: 'itineraire', label: t('tabItinerary') },
    ...(voyage.typeDeTransport === 'Flight' ? [{ key: 'flights', label: t('tabFlights') }] : []),
    ...(voyage.typeHebergement === 'Hotel' ? [{ key: 'hotels', label: t('tabHotels') }] : []),
    { key: 'depenses', label: t('tabExpenses') },
  ];

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Hero banner */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="relative h-52 md:h-72 rounded-2xl overflow-hidden">
        <img src={getImg(voyage.destination)} alt={voyage.destination} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(44,31,14,0.85) 0%, rgba(44,31,14,0.3) 60%, transparent 100%)' }} />
        {/* Back button */}
        <button onClick={() => navigate(readOnly ? '/admin/voyages' : '/voyages')}
          className="absolute top-4 left-4 h-9 w-9 rounded-xl flex items-center justify-center glass transition-all hover:scale-105 z-10"
          style={{ color: 'rgba(255,255,255,0.85)' }}>
          <ArrowLeft className="h-4 w-4" />
        </button>
        {/* Actions */}
        {!readOnly && (
          <div className="absolute top-4 right-4 flex gap-2">
            <button onClick={() => navigate(`/voyages/${voyageId}/depenses`)}
              className="flex items-center gap-1.5 h-9 px-4 rounded-xl text-xs font-semibold glass"
              style={{ color: 'rgba(44,31,14,0.82)' }}>
              <DollarSign className="h-3.5 w-3.5" /> {t('expensesBtn')}
            </button>
            <button onClick={generateItineraire} disabled={generating}
              className="flex items-center gap-1.5 h-9 px-4 rounded-xl text-xs font-semibold btn-primary disabled:opacity-60">
              <Sparkles className="h-3.5 w-3.5" /> {generating ? t('generating') : t('generateIA')}
            </button>
            {!isCompleted && (
              <button onClick={() => navigate(`/voyages/${voyageId}/edit`)}
                className="h-9 w-9 rounded-xl flex items-center justify-center glass" style={{ color: 'rgba(44,31,14,0.82)' }}>
                <Pencil className="h-4 w-4" />
              </button>
            )}
            <button onClick={() => setShowDeleteModal(true)}
              className="h-9 w-9 rounded-xl flex items-center justify-center glass" style={{ color: '#F87171' }}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="absolute bottom-5 left-6">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl md:text-4xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{voyage.destination}</h1>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badgeClass}`}>{status}</span>
          </div>
          <p className="text-sm" style={{ color: 'rgba(44,31,14,0.7)' }}>{voyage.source} → {voyage.destination} · {voyage.dateDebut} → {voyage.dateFin}</p>
        </div>
      </motion.div>

      {/* Budget bar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="p-4 rounded-2xl glass-card">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-sm font-medium text-stone-800/70">{t('budgetUsed')}</span>
          <span className="text-sm font-bold gradient-text">{formatCurrency(totalSpent)} / {formatCurrency(voyage.budget || 0)} ({budgetPct}%)</span>
        </div>
        <div className="relative h-2 rounded-full overflow-hidden" style={{ background: 'rgba(160,120,80,0.16)' }}>
          <motion.div
            initial={{ width: 0 }} animate={{ width: `${budgetPct}%` }} transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
            className="absolute h-full rounded-full"
            style={{ background: budgetPct > 90 ? 'linear-gradient(90deg,#F59E0B,#EF4444)' : 'linear-gradient(90deg,#C07A2F,#8B4513)' }} />
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
        className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {TABS.map(tab => <TabBtn key={tab.key} active={activeTab === tab.key} onClick={() => setActiveTab(tab.key)}>{tab.label}</TabBtn>)}
      </motion.div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: <Calendar className="h-5 w-5" />, label: t('durationLabel'), value: `${voyage.nbrJours} ${t('days')}`, color: '#C07A2F' },
                  { icon: <Users className="h-5 w-5" />, label: t('travelersLabel'), value: `${voyage.nbrAdults} adultes${voyage.nbrChildren > 0 ? ` + ${voyage.nbrChildren}` : ''}`, color: '#10B981' },
                  { icon: <DollarSign className="h-5 w-5" />, label: t('budgetLabel'), value: formatCurrency(voyage.budget || 0), color: '#F59E0B' },
                  { icon: <Plane className="h-5 w-5" />, label: t('transportLabel'), value: voyage.typeDeTransport, color: '#8B4513' },
                ].map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                    whileHover={{ y: -3 }}
                    className="p-5 rounded-2xl glass-card relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 rounded-full blur-xl opacity-20" style={{ background: s.color }} />
                    <div className="h-9 w-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${s.color}18`, border: `1px solid ${s.color}30` }}>
                      <span style={{ color: s.color }}>{s.icon}</span>
                    </div>
                    <p className="text-xs mb-0.5" style={{ color: 'rgba(44,31,14,0.5)' }}>{s.label}</p>
                    <p className="font-bold text-stone-800">{s.value}</p>
                  </motion.div>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl glass-card">
                  <h3 className="font-bold text-stone-800 mb-4 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{t('tripDetailsTitle')}</h3>
                  <div className="space-y-3">
                    {[
                      { l: t('departureLabel'), v: voyage.source },
                      { l: t('destinationLabel'), v: voyage.destination },
                      { l: t('accommodationLabel'), v: voyage.typeHebergement },
                      { l: t('styleLabel'), v: voyage.travelStyle },
                      { l: t('typeLabel'), v: voyage.typeVoyage },
                    ].map(row => (
                      <div key={row.l} className="flex justify-between items-center py-1.5" style={{ borderBottom: '1px solid rgba(160,120,80,0.11)' }}>
                        <span className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{row.l}</span>
                        <span className="text-sm font-medium text-stone-800">{row.v}</span>
                      </div>
                    ))}
                    {voyage.preferences?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {voyage.preferences.map((p: string) => (
                          <span key={p} className="text-xs px-2 py-0.5 rounded-full badge-violet">{p}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-5 rounded-2xl glass-card">
                  <h3 className="font-bold text-stone-800 mb-4 text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>{t('activitiesSummary')}</h3>
                  {activites.length === 0 ? (
                    <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>{t('noActivityPlanned')}</p>
                  ) : (
                    <div className="space-y-2">
                      {activites.slice(0, 5).map(a => (
                        <div key={a.idActivite} className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(160,120,80,0.07)' }}>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5" style={{ color: '#C07A2F' }} />
                            <span className="text-sm font-medium text-stone-800/80">{a.nom}</span>
                          </div>
                          <span className="text-sm font-bold gradient-text">{formatCurrency(a.prix || 0)}</span>
                        </div>
                      ))}
                      {activites.length > 5 && <p className="text-xs text-center" style={{ color: 'rgba(160,120,80,0.5)' }}>+{activites.length - 5} {t('more')}</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PLANNING */}
          {activeTab === 'planning' && (
            <div className="space-y-5">
              {plannings.length === 0 ? (
                <div className="p-16 rounded-2xl glass-card text-center" style={{ borderStyle: 'dashed' }}>
                  <Sparkles className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(160,120,80,0.30)' }} />
                  <p className="font-medium text-stone-800/50 mb-4">{t('noPlanning')}</p>
                  {!readOnly && (
                    <button onClick={generateItineraire} disabled={generating}
                      className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary disabled:opacity-60">
                      <Sparkles className="h-4 w-4" /> {generating ? t('generating') : t('generateBtn')}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <PlanningMapSection plannings={plannings} destination={voyage.destination} />
                  <PlanningCards plannings={plannings} formatCurrency={formatCurrency} readOnly={readOnly} onRefresh={async () => {
                    const [p, a] = await Promise.all([planningService.getByVoyage(voyageId), activiteService.getByVoyage(voyageId)]);
                    setPlannings(p); setActivites(a);
                  }} />
                </>
              )}
            </div>
          )}

          {/* METEO */}
          {activeTab === 'meteo' && (
            <div className="space-y-5">
              {!readOnly && (
                <div className="flex justify-end">
                  <button onClick={generateMeteo}
                    className="flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium nav-item">
                    <CloudSun className="h-4 w-4" /> {t('weatherRefresh')}
                  </button>
                </div>
              )}
              {meteos.length === 0 ? (
                <div className="p-16 rounded-2xl glass-card text-center" style={{ borderStyle: 'dashed' }}>
                  <Cloud className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(160,120,80,0.30)' }} />
                  <p className="font-medium text-stone-800/50 mb-4">{t('noWeather')}</p>
                  {!readOnly && (
                    <button onClick={generateMeteo} className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary">
                      <CloudSun className="h-4 w-4" /> {t('generateWeather')}
                    </button>
                  )}
                </div>
              ) : meteos.map(m => {
                let previsions: PrevisionJour[] = [];
                try { previsions = JSON.parse(m.previsionJours || '[]'); } catch {}
                return (
                  <div key={m.idMeteo} className="space-y-4">
                    <div className="p-6 rounded-2xl glass-card" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(0,212,255,0.07))' }}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-4xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{m.temperature}°C</h3>
                          <p className="text-stone-800/60 mt-1">{m.conditions}</p>
                          <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{m.ville}</p>
                        </div>
                        <div>{weatherIcons[m.iconMeteo] || <Cloud className="h-12 w-12 text-stone-800/20" />}</div>
                      </div>
                      <div className="flex gap-5 mt-4 text-sm" style={{ color: 'rgba(44,31,14,0.6)' }}>
                        <span className="flex items-center gap-1.5"><Wind className="h-4 w-4" /> {m.vent} km/h</span>
                        <span className="flex items-center gap-1.5"><Droplets className="h-4 w-4" /> {m.humidite}%</span>
                      </div>
                      {m.suggestionPacking && (
                        <div className="mt-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(160,120,80,0.11)', color: 'rgba(44,31,14,0.75)' }}>
                          💡 {m.suggestionPacking}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-3">
                      {previsions.map((p, i) => (
                        <div key={i} className="p-3 rounded-xl glass-card text-center">
                          <p className="text-xs mb-2" style={{ color: 'rgba(44,31,14,0.5)' }}>{p.jour?.slice(5) || `J${i + 1}`}</p>
                          <div className="flex justify-center mb-2">{weatherIcons[p.icon] || <Cloud className="h-5 w-5 text-stone-800/20" />}</div>
                          <p className="font-bold text-stone-800">{p.temp}°</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* PACKING */}
          {activeTab === 'packing' && (
            <div className="space-y-5">
              {!readOnly && (
                <div className="flex justify-end">
                  <button onClick={generatePacking}
                    className="flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium nav-item">
                    <Sparkles className="h-4 w-4" /> {t('generateIA')}
                  </button>
                </div>
              )}
              {Object.keys(packing).length === 0 ? (
                <div className="p-16 rounded-2xl glass-card text-center" style={{ borderStyle: 'dashed' }}>
                  <span className="text-5xl mb-3 block">🧳</span>
                  <p className="font-medium text-stone-800/50 mb-4">{t('noPacking')}</p>
                  {!readOnly && (
                    <button onClick={generatePacking} className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary">
                      <Sparkles className="h-4 w-4" /> {t('generateBtn')}
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(packing).map(([cat, items]) => {
                    const packed = items.filter(i => i.estPack).length;
                    return (
                      <motion.div key={cat} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl glass-card overflow-hidden">
                        <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid rgba(160,120,80,0.14)' }}>
                          <p className="font-bold text-stone-800 text-sm capitalize">{cat}</p>
                          <span className="text-xs badge-cyan px-2 py-0.5 rounded-full">{packed}/{items.length}</span>
                        </div>
                        <div className="p-3 space-y-1">
                          {items.map(item => (
                            <div key={item.idItem}
                              onClick={() => !readOnly && togglePack(item.idItem)}
                              className={`flex items-center gap-3 p-2.5 rounded-xl transition-all hover:bg-white/5 ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}>
                              <div className={`h-5 w-5 rounded-lg border flex items-center justify-center transition-all ${item.estPack ? 'border-transparent' : ''}`}
                                style={item.estPack ? { background: 'linear-gradient(135deg,#C07A2F,#8B4513)' } : { borderColor: 'rgba(160,120,80,0.36)' }}>
                                {item.estPack && <Check className="h-3 w-3 text-stone-800" />}
                              </div>
                              <span className={`text-sm ${item.estPack ? 'line-through' : 'text-stone-800/70'}`}
                                style={item.estPack ? { color: 'rgba(160,120,80,0.5)' } : {}}>
                                {item.nom}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ITINERAIRE */}
          {activeTab === 'itineraire' && (
            <div className="space-y-5">
              {!readOnly && (
                <div className="flex justify-end">
                  <button onClick={generateItineraire} disabled={generating}
                    className="flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium nav-item disabled:opacity-60">
                    <Sparkles className="h-4 w-4" /> {generating ? t('generating') : itineraire ? t('regenerateBtn') : t('generateBtn')}
                  </button>
                </div>
              )}
              {!itineraire ? (
                <div className="p-16 rounded-2xl glass-card text-center" style={{ borderStyle: 'dashed' }}>
                  <Sparkles className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(160,120,80,0.30)' }} />
                  <p className="font-medium text-stone-800/50 mb-4">{t('noItinerary')}</p>
                  {!readOnly && (
                    <button onClick={generateItineraire} disabled={generating}
                      className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary disabled:opacity-60">
                      <Sparkles className="h-4 w-4" /> {generating ? t('generatingLabel') : t('generateBtn')}
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-6 rounded-2xl glass-card">
                  <div className="space-y-3">
                    {itineraire.description?.split('\n').filter(l => l.trim()).map((line, i) => {
                      const isTitle = /^(jour|day|\*\*jour|\*\*day|##)/i.test(line.trim());
                      return isTitle
                        ? <p key={i} className="font-bold mt-4 text-sm pb-2" style={{ color: '#C07A2F', fontFamily: 'Syne, sans-serif', borderBottom: '1px solid rgba(192,122,47,0.18)' }}>{line.replace(/\*\*/g,'').trim()}</p>
                        : <p key={i} className="text-sm leading-relaxed pl-3" style={{ color: 'rgba(255,255,255,0.65)' }}>{line.replace(/\*\*/g,'').trim()}</p>;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'flights' && voyage.typeDeTransport === 'Flight' && <FlightsTab voyage={voyage} />}
          {activeTab === 'hotels' && voyage.typeHebergement === 'Hotel' && <HotelsTab voyage={voyage} />}

          {/* DEPENSES */}
          {activeTab === 'depenses' && (
            <div className="p-16 rounded-2xl glass-card text-center">
              <DollarSign className="h-12 w-12 mx-auto mb-4" style={{ color: 'rgba(160,120,80,0.30)' }} />
              <h3 className="font-bold text-stone-800 mb-2">{t('expensesTab')}</h3>
              <p className="text-sm mb-6" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('expensesDesc')}</p>
              <button onClick={() => navigate(`/voyages/${voyageId}/depenses`)}
                className="inline-flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-semibold btn-primary">
                <ArrowRight className="h-4 w-4" /> {t('viewExpenses')}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(100,60,20,0.35)', backdropFilter: 'blur(8px)' }}
            onClick={() => setShowDeleteModal(false)}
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
                  Le voyage vers <span className="font-semibold text-stone-800/80">{voyage.destination}</span> sera définitivement supprimé. Cette action est irréversible.
                </p>
              </div>
              {/* Buttons */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(160,120,80,0.14)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.75)' }}>
                  Annuler
                </button>
                <button
                  onClick={async () => { await voyageService.delete(voyageId); navigate(readOnly ? '/admin/voyages' : '/voyages'); }}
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