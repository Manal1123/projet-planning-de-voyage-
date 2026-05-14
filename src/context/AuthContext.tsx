import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Utilisateur, LoginCredentials, RegisterData } from '@/types';
import { authService } from '@/services/authService';

export type Role = 'USER' | 'ADMIN';

interface AuthContextType {
  user: Utilisateur | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  role: Role | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (user: Utilisateur) => void;
  hasRole: (role: Role) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Utilisateur | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ─── Restaurer la session depuis localStorage ─────────────────────────
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Validation minimale : doit avoir idUser et role
        if (parsed?.idUser && parsed?.role) {
          setUser(parsed);
        } else {
          localStorage.removeItem('user');
        }
      } catch {
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  // ─── Login — utilise le vrai objet retourné par le backend ───────────
  const login = useCallback(async (credentials: LoginCredentials) => {
    const userData = await authService.login(credentials);
    // Le backend retourne l'objet Utilisateur complet avec le vrai role
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    // Initialiser la langue depuis le champ language de l'utilisateur
    if (userData?.language) {
      const langKey = `tripiza_language_${userData.idUser}`;
      localStorage.setItem(langKey, userData.language);
    }
    // Redirection selon le role (géré dans LoginPage)
  }, []);

  // ─── Register ─────────────────────────────────────────────────────────
  const register = useCallback(async (data: RegisterData) => {
    await authService.register(data);
  }, []);

  // ─── Logout ───────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
  }, []);

  // ─── Mise à jour du profil ────────────────────────────────────────────
  const updateUser = useCallback((updated: Utilisateur) => {
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
  }, []);

  // ─── Helper pour vérifier un role précis ─────────────────────────────
  const hasRole = useCallback((role: Role) => {
    return user?.role === role;
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        isUser: user?.role === 'USER',
        role: (user?.role as Role) ?? null,
        isLoading,
        login,
        register,
        logout,
        updateUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};