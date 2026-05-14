import api from './api';

export const chatService = {
  sendMessage: async (
    message: string,
    sessionId?: string
  ): Promise<{ success: boolean; message: string; sessionId: string }> => {
    const response = await api.post('/api/chat/message', { message, sessionId });
    return response.data;
  },

  clearSession: async (sessionId: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/api/chat/session/${sessionId}`);
    return response.data;
  },

  getSessionInfo: async (sessionId: string): Promise<{ sessionId: string; messageCount: number }> => {
    const response = await api.get(`/api/chat/session/${sessionId}`);
    return response.data;
  },
};