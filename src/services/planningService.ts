import api from './api';
import type { Planning } from '@/types';

export const planningService = {
  getByVoyage: async (voyageId: number): Promise<Planning[]> => {
    const response = await api.get(`/voyages/${voyageId}/plannings`);
    return response.data || [];
  },

  getById: async (id: number): Promise<Planning> => {
    const response = await api.get(`/plannings/${id}`);
    return response.data;
  },

  create: async (planning: Partial<Planning>, voyageId: number): Promise<Planning> => {
    const response = await api.post('/plannings', planning, { params: { voyageId } });
    return response.data;
  },

  update: async (id: number, planning: Partial<Planning>): Promise<Planning> => {
    const response = await api.put(`/plannings/${id}`, planning);
    return response.data;
  },

  delete: async (id: number): Promise<string> => {
    const response = await api.delete(`/plannings/${id}`);
    return response.data;
  },

  addActivite: async (planningId: number, activiteId: number): Promise<Planning> => {
    const response = await api.post(`/plannings/${planningId}/activites/${activiteId}`);
    return response.data;
  },

  removeActivite: async (planningId: number, activiteId: number): Promise<Planning> => {
    const response = await api.delete(`/plannings/${planningId}/activites/${activiteId}`);
    return response.data;
  },
};
