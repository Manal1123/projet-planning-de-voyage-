import React, { useEffect, useState } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { notificationService } from '@/services/notificationService';
import { PageLoader, EmptyState } from '@/components/ui/Loading';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Check, Trash2, BellOff, CheckCheck } from 'lucide-react';
import type { Notification } from '@/types';

export const AdminNotificationsPage: React.FC = () => {
  const { t } = useSettings();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const data = await notificationService.getAll();
        const sorted = [...data].sort(
          (a, b) => new Date(b.dateEnvoi).getTime() - new Date(a.dateEnvoi).getTime()
        );
        setNotifications(sorted);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.idNotification === id ? { ...n, estLue: true } : n));
    } catch (err) { console.error(err); }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.estLue);
    await Promise.all(unread.map(n => notificationService.markAsRead(n.idNotification).catch(() => {})));
    setNotifications(prev => prev.map(n => ({ ...n, estLue: true })));
  };

  const deleteNotif = async (id: number) => {
    try {
      await notificationService.delete(id);
      setNotifications(prev => prev.filter(n => n.idNotification !== id));
    } catch (err) { console.error(err); }
  };

  const unreadCount = notifications.filter(n => !n.estLue).length;

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('notifications')}</h1>
          <p className="text-gray-500 mt-1">
            {notifications.length} {t('notifTotal').toLowerCase()} ·{' '}
            <span className="text-indigo-600 font-medium">{unreadCount} {t('notifUnread').toLowerCase()}</span>
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" className="gap-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50" onClick={markAllAsRead}>
            <CheckCheck className="h-4 w-4" />
            {t('markAllAsRead')}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-indigo-50 border-indigo-100">
          <CardContent className="p-4 flex items-center gap-3">
            <Bell className="h-8 w-8 text-indigo-500" />
            <div>
              <p className="text-2xl font-bold text-indigo-700">{notifications.length}</p>
              <p className="text-xs text-indigo-500">{t('notifTotal')}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-100">
          <CardContent className="p-4 flex items-center gap-3">
            <Bell className="h-8 w-8 text-amber-500" />
            <div>
              <p className="text-2xl font-bold text-amber-700">{unreadCount}</p>
              <p className="text-xs text-amber-500">{t('notifUnread')}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-100">
          <CardContent className="p-4 flex items-center gap-3">
            <Check className="h-8 w-8 text-emerald-500" />
            <div>
              <p className="text-2xl font-bold text-emerald-700">{notifications.length - unreadCount}</p>
              <p className="text-xs text-emerald-500">{t('notifRead')}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title={t('noNotifications')}
          description={t('noNotifSystem')}
          action={<BellOff className="h-8 w-8 text-gray-300" />}
        />
      ) : (
        <div className="space-y-3">
          {notifications.map(n => (
            <Card key={n.idNotification}
              className={`transition-opacity ${n.estLue ? 'opacity-60' : 'border-indigo-200 shadow-sm'}`}>
              <CardContent className="p-4 flex items-start gap-4">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${n.estLue ? 'bg-gray-100' : 'bg-indigo-100'}`}>
                  <Bell className={`h-5 w-5 ${n.estLue ? 'text-gray-400' : 'text-indigo-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm text-gray-800">{n.message}</p>
                    {!n.estLue && <Badge className="bg-indigo-100 text-indigo-700 text-xs">{t('newBadge')}</Badge>}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-xs text-gray-400">{new Date(n.dateEnvoi).toLocaleString('fr-FR')}</p>
                    {n.utilisateur && (
                      <p className="text-xs text-gray-400">
                        · {t('userLabel')} : <span className="font-medium text-gray-600">{n.utilisateur.nom}</span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!n.estLue && (
                    <Button variant="ghost" size="icon" title={t('markAllAsRead')} onClick={() => markAsRead(n.idNotification)}>
                      <Check className="h-4 w-4 text-emerald-500" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" title={t('delete')} onClick={() => deleteNotif(n.idNotification)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};