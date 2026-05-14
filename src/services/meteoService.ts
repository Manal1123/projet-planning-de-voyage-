import api from './api';
import type { Meteo } from '@/types';

export const meteoService = {
  getByVoyage: async (voyageId: number): Promise<Meteo[]> => {
    const response = await api.get(`/voyages/${voyageId}/meteo`);
    return response.data || [];
  },

  generate: async (voyageId: number): Promise<Meteo> => {
    const response = await api.get(`/voyages/${voyageId}/meteo/generate`);
    return response.data;
  },

  getAll: async (): Promise<Meteo[]> => {
    const response = await api.get('/meteo/getAllMeteos');
    return response.data || [];
  },

  getById: async (id: number): Promise<Meteo> => {
    const response = await api.get(`/meteo/getMeteoById/${id}`);
    return response.data;
  },

  getByVille: async (ville: string): Promise<Meteo> => {
    const response = await api.get('/meteo/getMeteoByVille', { params: { ville } });
    return response.data;
  },

  search: async (keyword: string): Promise<Meteo[]> => {
    const response = await api.get('/meteo/searchMeteos', { params: { keyword } });
    return response.data || [];
  },

  getByConditions: async (conditions: string): Promise<Meteo[]> => {
    const response = await api.get('/meteo/getMeteosByConditions', { params: { conditions } });
    return response.data || [];
  },

  create: async (meteo: Partial<Meteo>): Promise<string> => {
    const response = await api.post('/meteo/addMeteo', meteo);
    return response.data;
  },

  update: async (id: number, meteo: Partial<Meteo>): Promise<string> => {
    const response = await api.put(`/meteo/updateMeteo/${id}`, meteo);
    return response.data;
  },

  delete: async (id: number): Promise<string> => {
    const response = await api.delete(`/meteo/deleteMeteo/${id}`);
    return response.data;
  },
};
