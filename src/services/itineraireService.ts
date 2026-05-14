import api from './api';
import type { Itineraire } from '@/types';

export const itineraireService = {
  getByVoyage: async (voyageId: number): Promise<Itineraire> => {
    const response = await api.get(`/voyages/${voyageId}/itineraire`);
    return response.data;
  },

  create: async (itineraire: Partial<Itineraire>, voyageId: number): Promise<Itineraire> => {
    const response = await api.post('/itineraires', itineraire, { params: { voyageId } });
    return response.data;
  },

  update: async (id: number, itineraire: Partial<Itineraire>): Promise<Itineraire> => {
    const response = await api.put(`/itineraires/${id}`, itineraire);
    return response.data;
  },

  delete: async (id: number): Promise<string> => {
    const response = await api.delete(`/itineraires/${id}`);
    return response.data;
  },

  generate: async (voyageId: number, language: string = 'fr'): Promise<Itineraire> => {
    const response = await api.post(`/voyages/${voyageId}/itineraire/generate`, null, {
      params: { language },
    });
    return response.data;
  },
};