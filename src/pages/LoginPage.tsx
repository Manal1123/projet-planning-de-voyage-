import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { Eye, EyeOff, Zap, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const DESTINATIONS = [
  { city: 'Kyoto', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80' },
  { city: 'Amalfi', img: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&q=80' },
  { city: 'Petra', img: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80' },
];
const BG = DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { t } = useSettings();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: string })?.from;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, motDePasse: password });
      if (from) { navigate(from, { replace: true }); return; }
      const stored = localStorage.getItem('user');
      const role = stored ? JSON.parse(stored).role : 'USER';
      navigate(role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const isBlocked = msg.toLowerCase().includes('bloqu') || msg.toLowerCase().includes('block') || msg.toLowerCase().includes('suspendu') || msg.toLowerCase().includes('disabled');
      setError(isBlocked
        ? '🚫 Votre compte a été bloqué par un administrateur. Veuillez contacter le support.'
        : msg || t('loginError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#FAF3E4' }}>
      {/* Left — destination image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src={BG.img} alt={BG.city} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(44,31,14,0.55) 0%, rgba(44,31,14,0.15) 100%)' }} />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 0 20px rgba(192,122,47,0.32)' }}>
              <Zap className="h-5 w-5 text-stone-800" />
            </div>
            <span className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>ODYSIA</span>
          </Link>
          <div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4"
                style={{ background: 'rgba(192,122,47,0.18)', border: '1px solid rgba(192,122,47,0.32)' }}>
                <Sparkles className="h-3.5 w-3.5" style={{ color: '#C07A2F' }} />
                <span className="text-xs font-medium" style={{ color: '#C07A2F' }}>AI-Powered Planning</span>
              </div>
              <h2 className="text-4xl font-bold text-stone-800 mb-4 leading-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
                {t('landingTitle')}<br /><span className="gradient-text">{t('landingTitleAccent')}</span>
              </h2>
              <p className="text-stone-800/60 mb-8 max-w-sm">{t('landingDesc')}</p>
              <div className="grid grid-cols-2 gap-3">
                {[{ v: '2M+', l: t('tripsPlannedStat') }, { v: '150+', l: t('destinationsStat') }, { v: '98%', l: t('satisfactionStat') }, { v: '4.9★', l: t('ratingsStat') }].map(s => (
                  <div key={s.l} className="p-3 rounded-xl" style={{ background: 'rgba(160,120,80,0.18)', backdropFilter: 'blur(10px)' }}>
                    <p className="text-xl font-bold gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>{s.v}</p>
                    <p className="text-xs text-stone-800/50">{s.l}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
          className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)' }}>
              <Zap className="h-5 w-5 text-stone-800" />
            </div>
            <span className="text-xl font-bold gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>ODYSIA</span>
          </div>

          <h1 className="text-3xl font-bold text-stone-800 mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>{t('loginWelcome')}</h1>
          <p className="mb-8" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('loginSubtitle')}</p>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-4 rounded-xl text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#F87171' }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(44,31,14,0.7)' }}>{t('email')}</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder={t('loginEmailPlaceholder')}
                className="w-full h-11 px-4 rounded-xl text-sm input-premium" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(44,31,14,0.7)' }}>{t('loginPasswordLabel')}</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                  placeholder="••••••••"
                  className="w-full h-11 px-4 pr-11 rounded-xl text-sm input-premium" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'rgba(160,120,80,0.5)' }}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full h-11 rounded-xl text-sm font-semibold btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>{t('loginBtn')} <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>
            {t('noAccount')}{' '}
            <Link to="/register" className="font-semibold transition-colors"
              style={{ color: '#C07A2F' }}
              onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
              onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}>
              {t('register')}
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};