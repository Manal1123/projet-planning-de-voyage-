import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '@/services/notificationService';
import { PageLoader } from '@/components/ui/Loading';
import { ArrowLeft, Bell, Check, Trash2, BellOff, MessageSquare, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Notification } from '@/types';

export const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!user?.idUser) return;
      try {
        const data = await notificationService.getByUser(user.idUser);
        setNotifications([...data].sort((a, b) => new Date(b.dateEnvoi).getTime() - new Date(a.dateEnvoi).getTime()));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const markAsRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.idNotification === id ? { ...n, estLue: true } : n));
    } catch (err) { console.error(err); }
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.estLue);
    await Promise.all(unread.map(n => notificationService.markAsRead(n.idNotification)));
    setNotifications(prev => prev.map(n => ({ ...n, estLue: true })));
  };

  const deleteNotif = async (id: number) => {
    try {
      await notificationService.delete(id);
      setNotifications(prev => prev.filter(n => n.idNotification !== id));
    } catch (err) { console.error(err); }
  };

  const isFeedbackReply = (msg: string) => msg?.toLowerCase().includes("a répondu à votre feedback");
  const unreadCount = notifications.filter(n => !n.estLue).length;

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Back arrow */}
          <button onClick={() => navigate(-1)}
            className="h-9 w-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 shrink-0"
            style={{ background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.18)', color: 'rgba(44,31,14,0.75)' }}>
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('notifications')}</h1>
              {unreadCount > 0 && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-full badge-cyan">{unreadCount} non lues</span>
              )}
            </div>
            <p className="mt-1 text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('notificationsDesc')}</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead}
            className="flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium transition-all"
            style={{ background: 'rgba(192,122,47,0.10)', border: '1px solid rgba(192,122,47,0.22)', color: '#C07A2F' }}>
            <CheckCheck className="h-4 w-4" /> Tout lire
          </button>
        )}
      </motion.div>

      {notifications.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="p-16 rounded-2xl glass-card text-center" style={{ borderStyle: 'dashed' }}>
          <BellOff className="h-12 w-12 mx-auto mb-4" style={{ color: 'rgba(160,120,80,0.30)' }} />
          <p className="font-semibold text-stone-800/60 mb-1">{t('noNotification')}</p>
          <p className="text-sm" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('noNotificationDesc')}</p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {notifications.map((notif, i) => (
              <motion.div key={notif.idNotification}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-start gap-4 p-4 rounded-2xl transition-all relative overflow-hidden"
                style={{
                  background: notif.estLue ? 'rgba(250,245,236,0.75)' : 'rgba(192,122,47,0.07)',
                  border: `1px solid ${notif.estLue ? 'rgba(160,120,80,0.14)' : 'rgba(192,122,47,0.18)'}`,
                }}>
                {!notif.estLue && (
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-r-full" style={{ background: 'linear-gradient(to bottom, #C07A2F, #8B4513)' }} />
                )}
                <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: isFeedbackReply(notif.message) ? 'rgba(139,69,19,0.14)' : 'rgba(192,122,47,0.10)',
                    border: `1px solid ${isFeedbackReply(notif.message) ? 'rgba(139,69,19,0.25)' : 'rgba(192,122,47,0.22)'}`,
                  }}>
                  {isFeedbackReply(notif.message)
                    ? <MessageSquare className="h-4 w-4" style={{ color: '#6B3010' }} />
                    : <Bell className="h-4 w-4" style={{ color: '#C07A2F' }} />}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium mb-0.5" style={{ color: notif.estLue ? 'rgba(44,31,14,0.7)' : 'white' }}>
                    {notif.message}
                  </p>
                  <p className="text-xs" style={{ color: 'rgba(160,120,80,0.5)' }}>
                    {new Date(notif.dateEnvoi).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!notif.estLue && (
                    <button onClick={() => markAsRead(notif.idNotification)}
                      className="h-8 w-8 rounded-xl flex items-center justify-center transition-all"
                      style={{ color: '#C07A2F', background: 'rgba(192,122,47,0.10)' }}
                      title="Marquer comme lu">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button onClick={() => deleteNotif(notif.idNotification)}
                    className="h-8 w-8 rounded-xl flex items-center justify-center transition-all"
                    style={{ color: 'rgba(248,113,113,0.5)', background: 'transparent' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.1)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};