import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { Eye, EyeOff, Zap, ArrowRight, User, Phone, Mail, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { t, language } = useSettings();
  const [form, setForm] = useState({ nom: '', telephone: '', email: '', motDePasse: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.motDePasse !== form.confirmPassword) { setError(t('passwordMismatch')); return; }
    setLoading(true);
    try {
      await register({ nom: form.nom, telephone: form.telephone, email: form.email, motDePasse: form.motDePasse, language });
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('registerError'));
    } finally { setLoading(false); }
  };

  const fields = [
    { name: 'nom', label: t('fullNameLabel'), placeholder: 'Alex Morgan', type: 'text', icon: User },
    { name: 'telephone', label: t('phoneLabel'), placeholder: '+212 6XX XXX XXX', type: 'text', icon: Phone },
    { name: 'email', label: t('email'), placeholder: 'you@example.com', type: 'email', icon: Mail },
    { name: 'motDePasse', label: t('passwordLabel'), placeholder: '••••••••', type: 'password', icon: Lock },
    { name: 'confirmPassword', label: t('confirmPasswordLabel'), placeholder: '••••••••', type: 'password', icon: Lock },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#FAF3E4' }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #C07A2F, transparent)' }} />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #8B4513, transparent)' }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10">

        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 0 20px rgba(192,122,47,0.32)' }}>
            <Zap className="h-5 w-5 text-stone-800" />
          </div>
          <span className="text-2xl font-bold gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>ODYSIA</span>
        </div>

        <div className="p-8 rounded-2xl glass-card">
          <h1 className="text-2xl font-bold text-stone-800 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{t('registerTitle')}</h1>
          <p className="text-sm mb-6" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('registerSubtitle')}</p>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#F87171' }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(field => (
              <div key={field.name}>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{field.label}</label>
                <div className="relative">
                  <field.icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(160,120,80,0.42)' }} />
                  <input
                    name={field.name}
                    type={field.name.includes('Password') || field.name === 'motDePasse' ? (showPassword ? 'text' : 'password') : field.type}
                    placeholder={field.placeholder}
                    value={(form as any)[field.name]}
                    onChange={handleChange}
                    required={field.name !== 'telephone'}
                    className="w-full h-10 pl-10 pr-4 rounded-xl text-sm input-premium"
                  />
                  {(field.name === 'motDePasse') && (
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'rgba(160,120,80,0.5)' }}>
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button type="submit" disabled={loading}
              className="w-full h-11 rounded-xl text-sm font-semibold btn-primary flex items-center justify-center gap-2 mt-2 disabled:opacity-60">
              {loading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <>{t('createAccountBtn')} <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          <p className="mt-5 text-center text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>
            {t('alreadyAccount')}{' '}
            <Link to="/login" className="font-semibold" style={{ color: '#C07A2F' }}>{t('signIn')}</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
