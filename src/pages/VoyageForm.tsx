import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { voyageService } from '@/services/voyageService';
import { LoadingSpinner, PageLoader } from '@/components/ui/Loading';
import {
  ArrowLeft, Plane, Train, Car, Hotel, Home, BedDouble, Tent,
  Crown, DollarSign, TreePine, Heart, Users, Palmtree, ExternalLink,
  AlertCircle, Check, ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const VoyageForm: React.FC = () => {
  const { user } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const STEPS = [t('stepInfo'), t('stepTransport'), t('stepAccom'), t('stepStyle'), t('stepPrefs')];

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    source: '', destination: '', dateDebut: '', dateFin: '',
    nbrJours: 1, nbrAdults: 1, nbrChildren: 0, budget: 0,
    typeDeTransport: '', typeHebergement: '', travelStyle: '', typeVoyage: '',
    preferences: [] as string[],
  });

  useEffect(() => {
    if (!isEditMode) return;
    const fetchVoyage = async () => {
      try {
        const voyage = await voyageService.getById(parseInt(id!));
        setForm({
          source: voyage.source || '', destination: voyage.destination || '',
          dateDebut: voyage.dateDebut || '', dateFin: voyage.dateFin || '',
          nbrJours: voyage.nbrJours || 1, nbrAdults: voyage.nbrAdults || 1,
          nbrChildren: voyage.nbrChildren || 0, budget: voyage.budget || 0,
          typeDeTransport: voyage.typeDeTransport || '', typeHebergement: voyage.typeHebergement || '',
          travelStyle: voyage.travelStyle || '', typeVoyage: voyage.typeVoyage || '',
          preferences: voyage.preferences || [],
        });
      } catch { setError(t('loadTripError')); }
      finally { setInitialLoading(false); }
    };
    fetchVoyage();
  }, [id, isEditMode]);

  const handleChange = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));
  const togglePreference = (pref: string) => setForm(prev => ({
    ...prev,
    preferences: prev.preferences.includes(pref) ? prev.preferences.filter(p => p !== pref) : [...prev.preferences, pref],
  }));

  const canProceed = (): boolean => {
    switch (step) {
      case 0: return !!(form.source && form.destination && form.dateDebut && form.dateFin && form.budget > 0);
      case 1: return !!form.typeDeTransport;
      case 2: return !!form.typeHebergement;
      case 3: return !!(form.travelStyle && form.typeVoyage);
      case 4: return form.preferences.length > 0;
      default: return true;
    }
  };

  const handleSubmit = async () => {
    if (!user?.idUser) return;
    setLoading(true); setError('');
    try {
      const payload = {
        ...form,
        nbrJours: Math.max(1, Math.ceil((new Date(form.dateFin).getTime() - new Date(form.dateDebut).getTime()) / (1000 * 60 * 60 * 24))),
      };
      if (isEditMode) {
        await voyageService.update(parseInt(id!), payload);
        await voyageService.reset(parseInt(id!));
        navigate(`/voyages/${id}`);
      } else {
        const voyage = await voyageService.create(payload, user.idUser);
        navigate(`/voyages/${voyage.idVoyage}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : isEditMode ? t('editError') : t('createError'));
      setLoading(false);
    }
  };

  const isMaroc = ['maroc', 'morocco', 'casablanca', 'rabat', 'marrakech', 'fès', 'fez', 'tanger', 'agadir', 'oujda', 'meknès', 'kenitra', 'tétouan'].some(city =>
    form.destination?.toLowerCase().includes(city) || form.source?.toLowerCase().includes(city));

  const transportOptions = [
    { id: 'Flight', icon: Plane, label: t('transportPlane'), desc: t('transportPlaneDesc'), color: '#C07A2F' },
    { id: 'Train', icon: Train, label: t('transportTrain'), desc: t('transportTrainDesc'), color: '#10B981' },
    { id: 'Car', icon: Car, label: t('transportCar'), desc: t('transportCarDesc'), color: '#F59E0B' },
  ];
  const hebergementOptions = [
    { id: 'Hotel', icon: Hotel, label: t('accomHotel'), desc: t('accomHotelDesc'), color: '#C07A2F' },
    { id: 'Homestay', icon: Home, label: t('accomHomestay'), desc: t('accomHomestayDesc'), color: '#10B981' },
    { id: 'Hostel', icon: BedDouble, label: t('accomHostel'), desc: t('accomHostelDesc'), color: '#8B4513' },
    { id: 'Camping', icon: Tent, label: t('accomCamping'), desc: t('accomCampingDesc'), color: '#F59E0B' },
  ];
  const styleOptions = [
    { id: 'Luxury', icon: Crown, label: t('styleLuxury'), desc: t('styleLuxuryDesc'), color: '#F59E0B' },
    { id: 'Rich', icon: DollarSign, label: t('styleComfort'), desc: t('styleComfortDesc'), color: '#C07A2F' },
    { id: 'Moderate', icon: TreePine, label: t('styleModerate'), desc: t('styleModerateDesc'), color: '#10B981' },
    { id: 'Budget', icon: DollarSign, label: t('styleBudget'), desc: t('styleBudgetDesc'), color: '#8B4513' },
  ];
  const typeVoyageOptions = [
    { id: 'Romantic', icon: Heart, label: t('typeRomantic'), desc: t('typeRomanticDesc'), color: '#EF4444' },
    { id: 'Adventurous', icon: TreePine, label: t('typeAdventure'), desc: t('typeAdventureDesc'), color: '#10B981' },
    { id: 'Family', icon: Users, label: t('typeFamily'), desc: t('typeFamilyDesc'), color: '#3B82F6' },
    { id: 'Relaxed', icon: Palmtree, label: t('typeRelaxed'), desc: t('typeRelaxedDesc'), color: '#F59E0B' },
  ];
  const preferenceOptions = [
    'Culture & Heritage', 'Food & Social Life', 'City & Daily Life',
    'Nature & Outdoors', 'Sports & Adventure', 'Shopping & Luxury',
    'Nightlife & Entertainment', 'Wellness & Spa',
  ];

  if (initialLoading) return <PageLoader />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-medium nav-item px-3 py-1.5 rounded-xl"
        style={{ color: 'rgba(44,31,14,0.6)' }}>
        <ArrowLeft className="h-4 w-4" /> {t('back')}
      </button>

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>
          {isEditMode ? t('editTrip') : t('newTripTitle')}
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>
          {t('step')} {step + 1} {t('stepOf')} {STEPS.length} — {STEPS[step]}
        </p>
      </motion.div>

      {/* Progress bar */}
      <div className="flex gap-1.5">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(160,120,80,0.16)' }}>
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: i <= step ? '100%' : '0%', background: 'linear-gradient(90deg, #C07A2F, #8B4513)' }} />
          </div>
        ))}
      </div>

      {error && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl flex items-center gap-3 text-sm"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="p-6 rounded-2xl glass-card">

          {step === 0 && (
            <div className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                {[{ field: 'source', label: t('from'), ph: 'ex: Casablanca' }, { field: 'destination', label: t('to'), ph: 'ex: Marrakech' }].map(f => (
                  <div key={f.field}>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{f.label}</label>
                    <input placeholder={f.ph} value={(form as any)[f.field]} onChange={e => handleChange(f.field, e.target.value)}
                      className="w-full h-11 px-4 rounded-xl text-sm input-premium" />
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {[{ field: 'dateDebut', label: t('startDate') }, { field: 'dateFin', label: t('endDate') }].map(f => (
                  <div key={f.field}>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{f.label}</label>
                    <input type="date" value={(form as any)[f.field]} onChange={e => handleChange(f.field, e.target.value)}
                      className="w-full h-11 px-4 rounded-xl text-sm input-premium" style={{ colorScheme: 'dark' }} />
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {[{ field: 'nbrAdults', label: t('adultsLabel'), min: 1 }, { field: 'nbrChildren', label: t('childrenLabel'), min: 0 }, { field: 'budget', label: t('totalBudget2'), min: 0 }].map(f => (
                  <div key={f.field}>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{f.label}</label>
                    <input type="number" min={f.min} value={(form as any)[f.field]} onChange={e => handleChange(f.field, parseFloat(e.target.value))}
                      className="w-full h-11 px-4 rounded-xl text-sm input-premium" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                {transportOptions.map(opt => (
                  <button key={opt.id} onClick={() => handleChange('typeDeTransport', opt.id)}
                    className="p-5 rounded-2xl text-left transition-all relative overflow-hidden"
                    style={{
                      background: form.typeDeTransport === opt.id ? `${opt.color}12` : 'rgba(160,120,80,0.07)',
                      border: `1px solid ${form.typeDeTransport === opt.id ? opt.color + '40' : 'rgba(160,120,80,0.16)'}`,
                    }}>
                    {form.typeDeTransport === opt.id && (
                      <div className="absolute top-3 right-3 h-5 w-5 rounded-full flex items-center justify-center" style={{ background: opt.color }}>
                        <Check className="h-3 w-3 text-stone-800" />
                      </div>
                    )}
                    <opt.icon className="h-8 w-8 mb-3" style={{ color: form.typeDeTransport === opt.id ? opt.color : 'rgba(160,120,80,0.42)' }} />
                    <p className="font-bold text-sm text-stone-800/80 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{opt.label}</p>
                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{opt.desc}</p>
                  </button>
                ))}
              </div>
              {form.typeDeTransport === 'Train' && isMaroc && (
                <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" style={{ color: '#FBBF24' }} />
                  <div>
                    <p className="text-sm font-semibold mb-1" style={{ color: '#FBBF24' }}>{t('trainMoroccoTitle')}</p>
                    <p className="text-sm" style={{ color: 'rgba(44,31,14,0.6)' }}>{t('trainMoroccoDesc')}</p>
                    <a href="https://oncf.voyage" target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-sm font-semibold underline"
                      style={{ color: '#FBBF24' }}>
                      <ExternalLink className="h-3.5 w-3.5" /> oncf.voyage
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="grid md:grid-cols-2 gap-4">
              {hebergementOptions.map(opt => (
                <button key={opt.id} onClick={() => handleChange('typeHebergement', opt.id)}
                  className="p-5 rounded-2xl text-left transition-all relative"
                  style={{
                    background: form.typeHebergement === opt.id ? `${opt.color}12` : 'rgba(160,120,80,0.07)',
                    border: `1px solid ${form.typeHebergement === opt.id ? opt.color + '40' : 'rgba(160,120,80,0.16)'}`,
                  }}>
                  {form.typeHebergement === opt.id && (
                    <div className="absolute top-3 right-3 h-5 w-5 rounded-full flex items-center justify-center" style={{ background: opt.color }}>
                      <Check className="h-3 w-3 text-stone-800" />
                    </div>
                  )}
                  <opt.icon className="h-8 w-8 mb-3" style={{ color: form.typeHebergement === opt.id ? opt.color : 'rgba(160,120,80,0.42)' }} />
                  <p className="font-bold text-sm text-stone-800/80 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{opt.label}</p>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{opt.desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <p className="font-semibold text-stone-800 mb-3 text-sm">{t('travelStyleLabel')}</p>
                <div className="grid md:grid-cols-4 gap-3">
                  {styleOptions.map(opt => (
                    <button key={opt.id} onClick={() => handleChange('travelStyle', opt.id)}
                      className="p-4 rounded-xl text-center transition-all relative"
                      style={{
                        background: form.travelStyle === opt.id ? `${opt.color}12` : 'rgba(160,120,80,0.07)',
                        border: `1px solid ${form.travelStyle === opt.id ? opt.color + '40' : 'rgba(160,120,80,0.16)'}`,
                      }}>
                      <opt.icon className="h-6 w-6 mx-auto mb-2" style={{ color: form.travelStyle === opt.id ? opt.color : 'rgba(160,120,80,0.42)' }} />
                      <p className="font-bold text-xs text-stone-800/70" style={{ fontFamily: 'Syne, sans-serif' }}>{opt.label}</p>
                      <p className="text-xs mt-1" style={{ color: 'rgba(160,120,80,0.5)' }}>{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-stone-800 mb-3 text-sm">{t('tripTypeLabel')}</p>
                <div className="grid md:grid-cols-4 gap-3">
                  {typeVoyageOptions.map(opt => (
                    <button key={opt.id} onClick={() => handleChange('typeVoyage', opt.id)}
                      className="p-4 rounded-xl text-center transition-all relative"
                      style={{
                        background: form.typeVoyage === opt.id ? `${opt.color}12` : 'rgba(160,120,80,0.07)',
                        border: `1px solid ${form.typeVoyage === opt.id ? opt.color + '40' : 'rgba(160,120,80,0.16)'}`,
                      }}>
                      <opt.icon className="h-6 w-6 mx-auto mb-2" style={{ color: form.typeVoyage === opt.id ? opt.color : 'rgba(160,120,80,0.42)' }} />
                      <p className="font-bold text-xs text-stone-800/70" style={{ fontFamily: 'Syne, sans-serif' }}>{opt.label}</p>
                      <p className="text-xs mt-1" style={{ color: 'rgba(160,120,80,0.5)' }}>{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <p className="font-semibold text-stone-800 mb-1 text-sm">{t('prefsLabel')}</p>
              <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,0.35)' }}>{t('prefsNote')}</p>
              <div className="grid md:grid-cols-2 gap-3">
                {preferenceOptions.map(pref => {
                  const active = form.preferences.includes(pref);
                  return (
                    <button key={pref} onClick={() => togglePreference(pref)}
                      className="p-3 rounded-xl text-sm text-left transition-all flex items-center gap-2"
                      style={{
                        background: active ? 'rgba(192,122,47,0.12)' : 'rgba(160,120,80,0.07)',
                        border: `1px solid ${active ? 'rgba(192,122,47,0.32)' : 'rgba(160,120,80,0.16)'}`,
                        color: active ? '#C07A2F' : 'rgba(44,31,14,0.7)',
                      }}>
                      <div className={`h-4 w-4 rounded border-2 flex items-center justify-center shrink-0`}
                        style={{ background: active ? '#C07A2F' : 'transparent', borderColor: active ? '#C07A2F' : 'rgba(160,120,80,0.36)' }}>
                        {active && <Check className="h-2.5 w-2.5 text-stone-800" />}
                      </div>
                      {pref}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          className="flex items-center gap-2 h-11 px-5 rounded-xl text-sm font-medium transition-all disabled:opacity-30"
          style={{ background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.7)' }}>
          <ArrowLeft className="h-4 w-4" /> {t('previous')}
        </button>

        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep(s => s + 1)} disabled={!canProceed()}
            className="flex items-center gap-2 h-11 px-6 rounded-xl text-sm font-semibold btn-primary disabled:opacity-40">
            {t('next')} <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={loading || !canProceed()}
            className="flex items-center gap-2 h-11 px-6 rounded-xl text-sm font-semibold btn-primary disabled:opacity-40">
            {loading ? <LoadingSpinner size={14} /> : null}
            {isEditMode ? t('saveChangesBtn') : t('createTrip')}
          </button>
        )}
      </div>
    </div>
  );
};
