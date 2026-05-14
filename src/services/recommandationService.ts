import api from './api';
import type { Recommandation } from '@/types';

export const recommandationService = {
  getAll: async (): Promise<Recommandation[]> => {
    const response = await api.get('/getAllRecommandations');
    return response.data || [];
  },

  getById: async (id: number): Promise<Recommandation> => {
    const response = await api.get(`/getRecommandationById/${id}`);
    return response.data;
  },

  getByUser: async (userId: number): Promise<Recommandation[]> => {
    const response = await api.get(`/getRecommandationsByUser/${userId}`);
    return response.data || [];
  },

  getByUserAndType: async (userId: number, type: string): Promise<Recommandation[]> => {
    const response = await api.get(`/getRecommandationsByUserAndType/${userId}/${type}`);
    return response.data || [];
  },

  countByUser: async (userId: number): Promise<number> => {
    const response = await api.get(`/countRecommandationsByUser/${userId}`);
    return response.data;
  },

  create: async (rec: Partial<Recommandation>): Promise<string> => {
    const response = await api.post('/addRecommandation', rec);
    return response.data;
  },

  update: async (id: number, rec: Partial<Recommandation>): Promise<string> => {
    const response = await api.put(`/updateRecommandation/${id}`, rec);
    return response.data;
  },

  delete: async (id: number): Promise<string> => {
    const response = await api.delete(`/deleteRecommandation/${id}`);
    return response.data;
  },

  // ── Texte libre — page /recommandations (sidebar) ──────────────────────────

  // Générer recommandations texte libre
  generateAI: async (userId: number): Promise<Recommandation[]> => {
    const response = await api.post(`/generateAIRecommandations/${userId}`);
    return response.data || [];
  },

  // Récupérer recommandations texte libre sauvegardées
  getAI: async (userId: number): Promise<Recommandation[]> => {
    const response = await api.get(`/getAIRecommandations/${userId}`);
    return response.data || [];
  },

  // ── Cards structurées — Dashboard (style image) ────────────────────────────

  // Générer cards structurées pour le Dashboard
  generateDashboardCards: async (userId: number): Promise<Recommandation[]> => {
    const response = await api.post(`/generateDashboardCards/${userId}`);
    return response.data || [];
  },

  // Récupérer cards structurées sauvegardées
  getDashboardCards: async (userId: number): Promise<Recommandation[]> => {
    const response = await api.get(`/getDashboardCards/${userId}`);
    return response.data || [];
  },
};