import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { notificationService } from '@/services/notificationService';
import {
  LayoutDashboard, Plane, Bell, User, LogOut, MessageSquare,
  Users, Menu, Shield, BarChart3, Settings, Zap, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SidebarContent: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { user, isAdmin, logout } = useAuth();
  const { t } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    if (!user?.idUser || isAdmin) return;
    const fetchUnread = async () => {
      try {
        const nonLues = await notificationService.getNonLues(user.idUser);
        setUnreadCount(nonLues.length);
      } catch { setUnreadCount(0); }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000);
    return () => clearInterval(interval);
  }, [user, isAdmin, location.pathname]);

  const isActive = (path: string) =>
    path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);

  const adminItems = [
    { label: t('dashboard'), icon: Shield, path: '/admin' },
    { label: t('users'), icon: Users, path: '/admin/users' },
    { label: t('trips'), icon: Plane, path: '/admin/voyages' },
    { label: t('notifications'), icon: Bell, path: '/admin/notifications' },
    { label: t('statistics'), icon: BarChart3, path: '/admin/stats' },
    { label: t('settings'), icon: Settings, path: '/settings' },
  ];

  const userItems = [
    { label: t('dashboard'), icon: LayoutDashboard, path: '/dashboard' },
    { label: t('myTrips'), icon: Plane, path: '/voyages' },
    { label: t('notifications'), icon: Bell, path: '/notifications' },
    { label: t('profile'), icon: User, path: '/profile' },
    { label: t('aiAssistant'), icon: MessageSquare, path: '/chat' },
    { label: t('settings'), icon: Settings, path: '/settings' },
  ];

  const items = isAdmin ? adminItems : userItems;

  return (
    <div className="flex h-full flex-col" style={{ background: 'rgba(232,217,189,0.97)', borderRight: '1px solid rgba(160,120,80,0.14)' }}>
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-6">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative h-9 w-9 flex items-center justify-center rounded-xl"
            style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 0 20px rgba(192,122,47,0.32)' }}>
            <Zap className="h-5 w-5 text-stone-800" />
          </div>
          <span className="text-xl font-bold gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>ODYSIA</span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 rounded-lg nav-item">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-auto px-3 py-2">
        <p className="px-3 mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(160,120,80,0.36)' }}>
          {isAdmin ? t('administration') : t('mainMenu')}
        </p>
        <nav className="flex flex-col gap-1">
          {items.map((item, i) => {
            const active = isActive(item.path);
            return (
              <motion.div key={item.path} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Link
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium nav-item ${active ? 'nav-active' : ''}`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                  {item.path === '/notifications' && unreadCount > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                      style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#FAF5EC' }}>
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </div>

      {/* User footer */}
      <div className="p-4" style={{ borderTop: '1px solid rgba(160,120,80,0.14)' }}>
        <div className="flex items-center gap-3 mb-3 p-3 rounded-xl" style={{ background: 'rgba(160,120,80,0.07)' }}>
          <div className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#FAF5EC' }}>
            {user?.nom?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-stone-800/90 truncate">{user?.nom || 'Utilisateur'}</p>
            <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{ color: 'rgba(248,113,113,0.8)', background: 'transparent' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'; (e.currentTarget as HTMLElement).style.color = '#F87171'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'rgba(248,113,113,0.8)'; }}
        >
          <LogOut className="h-4 w-4" /> {t('logout')}
        </button>
      </div>
    </div>
  );
};

export const Sidebar: React.FC = () => (
  <aside className="hidden lg:flex w-64 flex-col h-screen sticky top-0">
    <SidebarContent />
  </aside>
);

export const MobileSidebar: React.FC = () => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="lg:hidden p-2 rounded-xl nav-item">
        <Menu className="h-5 w-5 text-stone-800/70" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 lg:hidden"
              style={{ background: 'rgba(100,60,20,0.28)', backdropFilter: 'blur(4px)' }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-50 lg:hidden"
            >
              <SidebarContent onClose={() => setOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
