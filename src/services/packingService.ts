import api from './api';
import type { PackingItem, PackingGrouped } from '@/types';

export const packingService = {
  generate: async (voyageId: number, language: string = 'fr'): Promise<PackingItem[]> => {
    const response = await api.post(`/voyages/${voyageId}/packing/generate`, null, {
      params: { language },
    });
    return response.data || [];
  },

  getByVoyage: async (voyageId: number): Promise<PackingGrouped> => {
    const response = await api.get(`/voyages/${voyageId}/packing`);
    return response.data || {};
  },

  togglePack: async (id: number): Promise<PackingItem> => {
    const response = await api.put(`/packing/${id}/pack`);
    return response.data;
  },

  deleteItem: async (id: number): Promise<string> => {
    const response = await api.delete(`/packing/${id}`);
    return response.data;
  },
};