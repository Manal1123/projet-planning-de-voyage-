import api from './api';
import type { Utilisateur, RegisterData, LoginCredentials } from '@/types';

export const authService = {

  // ✅ LOGIN — utilise le nouvel endpoint POST /login
  login: async (credentials: LoginCredentials): Promise<Utilisateur> => {
    const response = await api.post('/login', {
      email: credentials.email,
      motDePasse: credentials.motDePasse,
    });
    return response.data; // retourne l'objet Utilisateur complet
  },

  // ✅ REGISTER
  register: async (data: RegisterData): Promise<string> => {
    const response = await api.post('/addUser', {
      ...data,
      role: data.role || 'USER',
    });
    return response.data;
  },

  // ✅ GET ALL USERS (pour la page admin)
  getAllUsers: async (): Promise<Utilisateur[]> => {
    const response = await api.get('/getAllUsers');
    return response.data;
  },

  // ✅ RESET PASSWORD
  resetPassword: async (email: string, newPassword: string): Promise<string> => {
    const response = await api.put('/resetPassword', { email, newPassword });
    return response.data;
  },

  getUserById: async (id: number): Promise<Utilisateur> => {
    const response = await api.get(`/getUserById/${id}`);
    return response.data;
  },

  updateUser: async (id: number, user: Utilisateur): Promise<string> => {
    const response = await api.put(`/UpdateUserGlobal/${id}`, user);
    return response.data;
  },

  deleteUser: async (id: number): Promise<string> => {
    const response = await api.delete(`/deleteUser/${id}`);
    return response.data;
  },

  blockUser: async (id: number): Promise<string> => {
    const response = await api.put(`/users/${id}/block`);
    return response.data;
  },

  unblockUser: async (id: number): Promise<string> => {
    const response = await api.put(`/users/${id}/unblock`);
    return response.data;
  },

  // Met à jour uniquement la langue de l'utilisateur (endpoint dédié)
  updateLanguage: async (id: number, lang: string): Promise<string> => {
    const response = await api.patch(`/users/${id}/language?lang=${lang}`);
    return response.data;
  },
};