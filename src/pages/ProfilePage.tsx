import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { authService } from '@/services/authService';
import { User, Mail, Phone, Shield, Save, KeyRound, Eye, EyeOff, CheckCircle2, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const getStrength = (pw: string) => {
  if (!pw) return null;
  if (pw.length < 4) return { label: 'Trop court', pct: '20%', color: '#EF4444' };
  if (pw.length < 7) return { label: 'Faible', pct: '40%', color: '#F97316' };
  if (pw.length < 10) return { label: 'Moyen', pct: '65%', color: '#EAB308' };
  return { label: 'Fort', pct: '100%', color: '#10B981' };
};

const PremiumInput: React.FC<{
  label: string; name: string; type?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; icon?: React.ReactNode; disabled?: boolean;
  suffix?: React.ReactNode;
}> = ({ label, name, type = 'text', value, onChange, placeholder, icon, disabled, suffix }) => (
  <div>
    <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{label}</label>
    <div className="relative">
      {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgba(160,120,80,0.42)' }}>{icon}</span>}
      <input name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
        className={`w-full h-11 ${icon ? 'pl-10' : 'pl-4'} ${suffix ? 'pr-10' : 'pr-4'} rounded-xl text-sm input-premium ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`} />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2">{suffix}</span>}
    </div>
  </div>
);

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { t } = useSettings();

  const [form, setForm] = useState({ nom: user?.nom || '', telephone: user?.telephone || '', email: user?.email || '' });
  const [infoLoading, setInfoLoading] = useState(false);
  const [infoSuccess, setInfoSuccess] = useState(false);
  const [infoError, setInfoError] = useState('');

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setInfoSuccess(false); setInfoError('');
  };

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.idUser) return;
    setInfoLoading(true); setInfoError(''); setInfoSuccess(false);
    try {
      await authService.updateUser(user.idUser, { ...user, ...form });
      updateUser({ ...user, ...form });
      setInfoSuccess(true);
    } catch { setInfoError('Erreur lors de la mise à jour du profil.'); }
    finally { setInfoLoading(false); }
  };

  const handlePwChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPwForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setPwSuccess(false); setPwError('');
  };

  const handlePwSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(''); setPwSuccess(false);
    if (!pwForm.currentPassword) { setPwError(t('passwordError')); return; }
    if (pwForm.newPassword.length < 4) { setPwError(t('passwordShort')); return; }
    if (pwForm.newPassword !== pwForm.confirmPassword) { setPwError('Les deux mots de passe ne correspondent pas.'); return; }
    if (pwForm.currentPassword !== user?.motDePasse) { setPwError(t('passwordWrong')); return; }
    setPwLoading(true);
    try {
      await authService.resetPassword(user!.email, pwForm.newPassword);
      updateUser({ ...user!, motDePasse: pwForm.newPassword });
      setPwSuccess(true);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch { setPwError('Erreur lors du changement de mot de passe.'); }
    finally { setPwLoading(false); }
  };

  const strength = getStrength(pwForm.newPassword);

  return (
    <div className="max-w-4xl space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('profile')}</h1>
        <p className="mt-1 text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>Gérez vos informations personnelles</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl glass-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
              <User className="h-4 w-4" style={{ color: '#C07A2F' }} />
            </div>
            <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('personalInfo')}</h2>
          </div>

          {/* Avatar */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="h-20 w-20 rounded-2xl flex items-center justify-center text-2xl font-bold"
                style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#2C1F0E', boxShadow: '0 0 30px rgba(192,122,47,0.28)', fontFamily: 'Syne, sans-serif' }}>
                {user?.nom?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)' }}>
                <Zap className="h-3 w-3 text-stone-800" />
              </div>
            </div>
          </div>

          {infoSuccess && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl flex items-center gap-2 text-sm"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34D399' }}>
              <CheckCircle2 className="h-4 w-4" /> {t('profileUpdated')}
            </motion.div>
          )}
          {infoError && (
            <div className="mb-4 p-3 rounded-xl text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>
              {infoError}
            </div>
          )}

          <form onSubmit={handleInfoSubmit} className="space-y-4">
            <PremiumInput label={t('fullName')} name="nom" value={form.nom} onChange={handleChange} placeholder="Votre nom" icon={<User className="h-4 w-4" />} />
            <PremiumInput label={t('email')} name="email" type="email" value={form.email} onChange={handleChange} placeholder="vous@exemple.com" icon={<Mail className="h-4 w-4" />} />
            <PremiumInput label={t('phone')} name="telephone" value={form.telephone} onChange={handleChange} placeholder="+212 6 00 00 00 00" icon={<Phone className="h-4 w-4" />} />
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{t('role')}</label>
              <div className="flex items-center gap-2 h-11 px-3 rounded-xl" style={{ background: 'rgba(160,120,80,0.07)', border: '1px solid rgba(160,120,80,0.16)' }}>
                <Shield className="h-4 w-4" style={{ color: 'rgba(160,120,80,0.42)' }} />
                <span className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{user?.role || 'USER'}</span>
              </div>
            </div>
            <button type="submit" disabled={infoLoading}
              className="w-full h-11 rounded-xl text-sm font-semibold btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
              {infoLoading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><Save className="h-4 w-4" /> {t('saveChanges')}</>}
            </button>
          </form>
        </motion.div>

        {/* Password */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="p-6 rounded-2xl glass-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(139,69,19,0.14)', border: '1px solid rgba(139,69,19,0.25)' }}>
              <KeyRound className="h-4 w-4" style={{ color: '#6B3010' }} />
            </div>
            <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('changePassword')}</h2>
          </div>

          {pwSuccess && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl flex items-center gap-2 text-sm"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34D399' }}>
              <CheckCircle2 className="h-4 w-4" /> {t('passwordChanged')}
            </motion.div>
          )}
          {pwError && (
            <div className="mb-4 p-3 rounded-xl text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>
              {pwError}
            </div>
          )}

          <form onSubmit={handlePwSubmit} className="space-y-4">
            <PremiumInput label={t('currentPassword')} name="currentPassword" type={showCurrent ? 'text' : 'password'}
              value={pwForm.currentPassword} onChange={handlePwChange} placeholder="••••••••" icon={<KeyRound className="h-4 w-4" />}
              suffix={<button type="button" onClick={() => setShowCurrent(v => !v)} style={{ color: 'rgba(160,120,80,0.5)' }}>
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>} />

            <div>
              <PremiumInput label={t('newPassword')} name="newPassword" type={showNew ? 'text' : 'password'}
                value={pwForm.newPassword} onChange={handlePwChange} placeholder="••••••••" icon={<KeyRound className="h-4 w-4" />}
                suffix={<button type="button" onClick={() => setShowNew(v => !v)} style={{ color: 'rgba(160,120,80,0.5)' }}>
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>} />
              {strength && (
                <div className="mt-2 space-y-1">
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(160,120,80,0.16)' }}>
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: strength.pct, background: strength.color }} />
                  </div>
                  <p className="text-xs" style={{ color: strength.color }}>{strength.label}</p>
                </div>
              )}
            </div>

            <div>
              <PremiumInput label={t('confirmPassword')} name="confirmPassword" type={showConfirm ? 'text' : 'password'}
                value={pwForm.confirmPassword} onChange={handlePwChange} placeholder="••••••••" icon={<KeyRound className="h-4 w-4" />}
                suffix={<button type="button" onClick={() => setShowConfirm(v => !v)} style={{ color: 'rgba(160,120,80,0.5)' }}>
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>} />
              {pwForm.confirmPassword && (
                <p className="text-xs mt-1" style={{ color: pwForm.newPassword === pwForm.confirmPassword ? '#10B981' : '#EF4444' }}>
                  {pwForm.newPassword === pwForm.confirmPassword ? '✓ Les mots de passe correspondent' : '✗ Les mots de passe ne correspondent pas'}
                </p>
              )}
            </div>

            <button type="submit" disabled={pwLoading}
              className="w-full h-11 rounded-xl text-sm font-semibold btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
              {pwLoading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><KeyRound className="h-4 w-4" /> {t('changePassword')}</>}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};
