import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { Sidebar, MobileSidebar } from './Sidebar';
import { Bell, Plus, Zap } from 'lucide-react';
import { notificationService } from '@/services/notificationService';
import { FeedbackModal } from '@/components/feedback/FeedbackModal';
import { motion, AnimatePresence } from 'framer-motion';

const PUBLIC_PATHS = ['/', '/login', '/register'];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: '#FAF3E4' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 0 30px rgba(192,122,47,0.32)' }}>
            <Zap className="h-6 w-6 text-stone-800 animate-pulse" />
          </div>
          <div className="flex gap-1.5">
            {[0,1,2].map(i => (
              <div key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: '#C07A2F', animation: `bounce 1s ease-in-out ${i * 0.15}s infinite` }} />
            ))}
          </div>
        </div>
        <style>{`@keyframes bounce { 0%,100%{transform:translateY(0);opacity:0.4} 50%{transform:translateY(-6px);opacity:1} }`}</style>
      </div>
    );
  }

  const isPublicPath = PUBLIC_PATHS.includes(location.pathname);
  if (isAuthenticated && isPublicPath) {
    navigate(isAdmin ? '/admin' : '/dashboard', { replace: true });
    return null;
  }
  if (!isAuthenticated) return <>{children}</>;

  return (
    <div className="flex min-h-screen" style={{ background: '#FAF3E4' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
      {!isAdmin && <FeedbackModal trigger="fab" />}
    </div>
  );
};

export const Navbar: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user?.idUser || isAdmin) return;
    notificationService.getNonLues(user.idUser).then(n => setUnread(n.length)).catch(() => {});
  }, [user, isAdmin, location.pathname]);

  const pageTitle = () => {
    const p = location.pathname;
    if (p === '/dashboard') return t('dashboard');
    if (p.startsWith('/voyages')) return t('myTrips');
    if (p === '/chat') return t('aiAssistant');
    if (p === '/notifications') return t('notifications');
    if (p === '/profile') return t('profile');
    if (p === '/settings') return t('settings');
    if (p === '/admin') return t('adminDashboard');
    if (p.startsWith('/admin/users')) return t('users');
    if (p.startsWith('/admin/stats')) return t('statistics');
    return 'ODYSIA';
  };

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 px-4 md:px-6 h-16"
      style={{ background: 'rgba(250,243,228,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(160,120,80,0.14)' }}>
      <MobileSidebar />

      <div className="flex-1 flex items-center gap-3">
        <h2 className="text-base font-semibold text-stone-800/80 hidden sm:block" style={{ fontFamily: 'Syne, sans-serif' }}>{pageTitle()}</h2>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {!isAdmin && (
          <button onClick={() => navigate('/voyages/new')}
            className="hidden sm:flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-semibold btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{t('newTrip')}</span>
          </button>
        )}

        {/* Notifications */}
        <button onClick={() => navigate(isAdmin ? '/admin/notifications' : '/notifications')}
          className="relative h-9 w-9 flex items-center justify-center rounded-xl nav-item">
          <Bell className="h-4 w-4 text-stone-800/60" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full text-[9px] font-bold px-1"
              style={{ background: 'linear-gradient(135deg,#C07A2F,#8B4513)', color: '#FAF5EC' }}>
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {/* Avatar */}
        <button onClick={() => navigate('/profile')}
          className="h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#FAF5EC', boxShadow: '0 0 15px rgba(192,122,47,0.22)' }}>
          {user?.nom?.charAt(0).toUpperCase() || 'U'}
        </button>
      </div>
    </header>
  );
};