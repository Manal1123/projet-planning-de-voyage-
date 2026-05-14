import api from './api';

export type FeedbackType = 'VOYAGE' | 'APPLICATION' | 'BUG' | 'SUGGESTION';

export interface FeedbackPayload {
  userId: number;
  type: FeedbackType;
  note?: number | null;
  commentaire: string;
  voyageId?: number | null;
}

export interface Feedback {
  idFeedback: number;
  type: FeedbackType;
  note?: number | null;
  commentaire: string;
  dateCreation: string;
  reponseAdmin?: string | null;
  dateReponse?: string | null;
  utilisateur?: { idUser: number; nom: string; email: string };
  voyage?: { idVoyage: number; source: string; destination: string };
}

export interface FeedbackStats {
  total: number;
  parType: Record<FeedbackType, number>;
  moyenneNotesApplication: number | null;
  derniersFeedbacks: Feedback[];
}

export const feedbackService = {
  /** Soumettre un nouveau feedback */
  submit: async (payload: FeedbackPayload): Promise<Feedback> => {
    const { data } = await api.post('/feedback', payload);
    return data;
  },

  /** Récupérer tous les feedbacks */
  getAll: async (): Promise<Feedback[]> => {
    const { data } = await api.get('/feedback');
    return data;
  },

  /** Filtrer par type */
  getByType: async (type: FeedbackType): Promise<Feedback[]> => {
    const { data } = await api.get(`/feedback/type/${type}`);
    return data;
  },

  /** Feedbacks d'un voyage */
  getByVoyage: async (voyageId: number): Promise<Feedback[]> => {
    const { data } = await api.get(`/feedback/voyage/${voyageId}`);
    return data;
  },

  /** Feedbacks d'un utilisateur */
  getByUser: async (userId: number): Promise<Feedback[]> => {
    const { data } = await api.get(`/feedback/user/${userId}`);
    return data;
  },

  /** Statistiques admin */
  getStats: async (): Promise<FeedbackStats> => {
    const { data } = await api.get('/feedback/stats');
    return data;
  },

  /** Répondre à un feedback (admin) */
  reply: async (id: number, reponseAdmin: string): Promise<Feedback> => {
    const { data } = await api.put(`/feedback/${id}/reponse`, { reponseAdmin });
    return data;
  },
};