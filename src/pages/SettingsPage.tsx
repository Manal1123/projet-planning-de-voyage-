import React from 'react';
import { useSettings, LANGUAGES, CURRENCIES, type Language, type Currency } from '@/context/SettingsContext';
import { Check, Globe, DollarSign, Info, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export const SettingsPage: React.FC = () => {
  const { language, currency, setLanguage, setCurrency, t, currentLanguage } = useSettings();

  return (
    <div className={`max-w-2xl space-y-6 ${currentLanguage.dir === 'rtl' ? 'text-right' : ''}`}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('settingsTitle')}</h1>
        <p className="mt-1 text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('settingsDesc')}</p>
      </motion.div>

      {/* Language */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="p-6 rounded-2xl glass-card">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
            <Globe className="h-4 w-4" style={{ color: '#C07A2F' }} />
          </div>
          <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('languageSection')}</h2>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {LANGUAGES.map((lang, i) => {
            const selected = language === lang.code;
            return (
              <motion.button key={lang.code} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.06 }}
                onClick={() => setLanguage(lang.code as Language)}
                whileHover={{ y: -2 }}
                className="relative p-4 rounded-xl text-left transition-all"
                style={{
                  background: selected ? 'rgba(192,122,47,0.12)' : 'rgba(160,120,80,0.07)',
                  border: `1px solid ${selected ? 'rgba(0,212,255,0.35)' : 'rgba(160,120,80,0.16)'}`,
                }}>
                {selected && (
                  <div className="absolute top-2 right-2 h-5 w-5 rounded-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)' }}>
                    <Check className="h-3 w-3 text-stone-800" />
                  </div>
                )}
                <span className="text-2xl block mb-2">{lang.flag}</span>
                <p className="font-bold text-sm" style={{ color: selected ? '#C07A2F' : 'rgba(255,255,255,0.75)', fontFamily: 'Syne, sans-serif' }}>{lang.nativeLabel}</p>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{lang.label}</p>
                {lang.dir === 'rtl' && (
                  <span className="mt-1 inline-block text-xs font-medium badge-amber px-1.5 py-0.5 rounded">RTL</span>
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Currency */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="p-6 rounded-2xl glass-card">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <DollarSign className="h-4 w-4" style={{ color: '#10B981' }} />
          </div>
          <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('currencySection')}</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {CURRENCIES.map((curr, i) => {
            const selected = currency === curr.code;
            return (
              <motion.button key={curr.code} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.05 }}
                onClick={() => setCurrency(curr.code as Currency)}
                whileHover={{ y: -2 }}
                className="relative p-4 rounded-xl text-left transition-all"
                style={{
                  background: selected ? 'rgba(16,185,129,0.08)' : 'rgba(160,120,80,0.07)',
                  border: `1px solid ${selected ? 'rgba(16,185,129,0.35)' : 'rgba(160,120,80,0.16)'}`,
                }}>
                {selected && (
                  <div className="absolute top-2 right-2 h-5 w-5 rounded-full flex items-center justify-center"
                    style={{ background: '#10B981' }}>
                    <Check className="h-3 w-3 text-stone-800" />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl font-bold" style={{ color: selected ? '#10B981' : 'rgba(44,31,14,0.6)' }}>{curr.symbol}</span>
                  <span className="text-sm font-bold" style={{ color: selected ? '#10B981' : 'rgba(255,255,255,0.35)' }}>{curr.code}</span>
                </div>
                <p className="text-sm font-medium" style={{ color: 'rgba(44,31,14,0.75)' }}>{curr.label}</p>
                {curr.code !== 'MAD' && (
                  <p className="text-xs mt-0.5" style={{ color: 'rgba(160,120,80,0.5)' }}>
                    1 DH ≈ {curr.rateFromMAD.toFixed(3)} {curr.symbol}
                  </p>
                )}
              </motion.button>
            );
          })}
        </div>
        <div className="flex items-start gap-2 p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
          <Info className="h-4 w-4 shrink-0 mt-0.5" style={{ color: '#FBBF24' }} />
          <p className="text-xs" style={{ color: 'rgba(44,31,14,0.55)' }}>{t('currencyNote')}</p>
        </div>
      </motion.div>

      {/* Preview */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="p-5 rounded-2xl relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(192,122,47,0.08), rgba(124,58,237,0.06))', border: '1px solid rgba(192,122,47,0.18)' }}>
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20 blur-3xl" style={{ background: '#C07A2F' }} />
        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4" style={{ color: '#8B4513' }} />
            <p className="text-sm font-semibold text-stone-800">{t('settingsPreviewTitle')}</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(160,120,80,0.14)', border: '1px solid rgba(160,120,80,0.22)' }}>
              <span>{currentLanguage.flag}</span>
              <span className="text-sm font-medium text-stone-800/70">{currentLanguage.nativeLabel}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(160,120,80,0.14)', border: '1px solid rgba(160,120,80,0.22)' }}>
              <span className="text-sm font-bold" style={{ color: '#10B981' }}>{CURRENCIES.find(c => c.code === currency)?.symbol}</span>
              <span className="text-sm font-medium text-stone-800/70">{currency}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(160,120,80,0.14)', border: '1px solid rgba(160,120,80,0.22)' }}>
              <span className="text-xs" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('settingsPreviewExample')}</span>
              <span className="text-sm font-bold gradient-text">
                {(() => {
                  const c = CURRENCIES.find(cv => cv.code === currency)!;
                  return `${(1000 * c.rateFromMAD).toLocaleString('fr-MA', { maximumFractionDigits: 0 })} ${c.symbol}`;
                })()}
              </span>
              <span className="text-xs" style={{ color: 'rgba(160,120,80,0.5)' }}>= 1 000 DH</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
