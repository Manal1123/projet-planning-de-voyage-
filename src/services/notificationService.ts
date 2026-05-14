import api from './api';
import type { Notification } from '@/types';

export const notificationService = {
  getAll: async (): Promise<Notification[]> => {
    const response = await api.get('/getAllNotifications');
    return response.data || [];
  },

  getById: async (id: number): Promise<Notification> => {
    const response = await api.get(`/getNotificationById/${id}`);
    return response.data;
  },

  getByUser: async (userId: number): Promise<Notification[]> => {
    const response = await api.get(`/getNotificationsByUser/${userId}`);
    return response.data || [];
  },

  getNonLues: async (userId: number): Promise<Notification[]> => {
    const response = await api.get(`/getNotificationsNonLues/${userId}`);
    return response.data || [];
  },

  countByUser: async (userId: number): Promise<number> => {
    const response = await api.get(`/countNotificationsByUser/${userId}`);
    return response.data;
  },

  create: async (notification: Partial<Notification>): Promise<string> => {
    const response = await api.post('/addNotification', notification);
    return response.data;
  },

  markAsRead: async (id: number): Promise<string> => {
    const response = await api.put(`/marquerCommeLue/${id}`);
    return response.data;
  },

  delete: async (id: number): Promise<string> => {
    const response = await api.delete(`/deleteNotification/${id}`);
    return response.data;
  },
};
