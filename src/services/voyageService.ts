import api from './api';
import type { Voyage } from '@/types';

export const voyageService = {
  getAll: async (): Promise<Voyage[]> => {
    const response = await api.get('/admin/voyages');
    return response.data || [];
  },

  getById: async (id: number): Promise<Voyage> => {
    const response = await api.get(`/voyages/${id}`);
    return response.data;
  },

  getByUser: async (userId: number): Promise<Voyage[]> => {
    const response = await api.get(`/voyages/user/${userId}`);
    return response.data || [];
  },

  create: async (voyage: Partial<Voyage>, userId: number): Promise<Voyage> => {
    const response = await api.post('/voyages', voyage, { params: { userId } });
    return response.data;
  },

  update: async (id: number, voyage: Partial<Voyage>): Promise<Voyage> => {
    const response = await api.put(`/voyages/${id}`, voyage);
    return response.data;
  },

  reset: async (id: number): Promise<string> => {
    const response = await api.put(`/voyages/${id}/reset`);
    return response.data;
  },

  delete: async (id: number): Promise<string> => {
    const response = await api.delete(`/voyages/${id}`);
    return response.data;
  },

  search: async (destination: string): Promise<Voyage[]> => {
    const response = await api.get('/voyages/search', { params: { destination } });
    return response.data || [];
  },

  getStatut: async (id: number): Promise<string> => {
    const response = await api.get(`/voyage/${id}/statut`);
    return response.data;
  },
};