import api from './api';
import type { Activite, ActivitesParJour } from '@/types';

export const activiteService = {
  getAll: async (): Promise<Activite[]> => {
    const response = await api.get('/activites/getAllActivites');
    return response.data || [];
  },

  getById: async (id: number): Promise<Activite> => {
    const response = await api.get(`/activites/getActiviteById/${id}`);
    return response.data;
  },

  getByType: async (type: string): Promise<Activite[]> => {
    const response = await api.get('/activites/getActivitesByType', { params: { type } });
    return response.data || [];
  },

  getByLieu: async (lieu: string): Promise<Activite[]> => {
    const response = await api.get('/activites/getActivitesByLieu', { params: { lieu } });
    return response.data || [];
  },

  search: async (keyword: string): Promise<Activite[]> => {
    const response = await api.get('/activites/searchActivites', { params: { keyword } });
    return response.data || [];
  },

  getByBudget: async (prixMax: number): Promise<Activite[]> => {
    const response = await api.get('/activites/getActivitesByBudget', { params: { prixMax } });
    return response.data || [];
  },

  getByPlanning: async (idPlanning: number): Promise<Activite[]> => {
    const response = await api.get(`/activites/getActivitesByPlanning/${idPlanning}`);
    return response.data || [];
  },

  getByVoyage: async (idVoyage: number): Promise<Activite[]> => {
    const response = await api.get(`/voyages/${idVoyage}/activites`);
    return response.data || [];
  },

  getByVoyageParJour: async (idVoyage: number): Promise<ActivitesParJour[]> => {
    const response = await api.get(`/voyages/${idVoyage}/activites/parjour`);
    return response.data || [];
  },

  create: async (activite: Partial<Activite>): Promise<string> => {
    const response = await api.post('/activites/addActivite', activite);
    return response.data;
  },

  update: async (id: number, activite: Partial<Activite>): Promise<string> => {
    const response = await api.put(`/activites/updateActivite/${id}`, activite);
    return response.data;
  },

  delete: async (id: number): Promise<string> => {
    const response = await api.delete(`/activites/deleteActivite/${id}`);
    return response.data;
  },
};
