import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { SettingsProvider } from '@/context/SettingsContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';

import { LandingPage }        from '@/pages/LandingPage';
import { LoginPage }          from '@/pages/LoginPage';
import { RegisterPage }       from '@/pages/RegisterPage';
import { Dashboard }          from '@/pages/Dashboard';
import { AdminDashboard }     from '@/pages/AdminDashboard';
import { VoyageList }         from '@/pages/VoyageList';
import { VoyageForm }         from '@/pages/VoyageForm';
import { VoyageDetail }       from '@/pages/VoyageDetail';
import { DepensesPage }       from '@/pages/DepensesPage';
import { FlightsPage }        from '@/pages/FlightsPage';
import { HotelsPage }         from '@/pages/HotelsPage';
import { NotificationsPage }  from '@/pages/NotificationsPage';
import { ProfilePage }        from '@/pages/ProfilePage';
import { ChatPage }           from '@/pages/ChatPage';
import { UsersPage }          from '@/pages/UsersPage';
import { VoyagesAdminPage }   from '@/pages/VoyagesAdminPage';
import { StatistiquesPage }   from '@/pages/StatistiquesPage';
import { AdminNotificationsPage } from '@/pages/AdminNotificationsPage';
import { SettingsPage }          from '@/pages/SettingsPage';
import { FeedbackPage }       from '@/pages/FeedbackPage';
import { MesFeedbacksPage }   from '@/pages/MesFeedbacksPage';

const AppRoutes: React.FC = () => (
  <Layout>
    <Routes>
      <Route path="/"         element={<LandingPage />} />
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/voyages" element={<ProtectedRoute><VoyageList /></ProtectedRoute>} />
      <Route path="/voyages/new" element={<ProtectedRoute><VoyageForm /></ProtectedRoute>} />
      <Route path="/voyages/:id/edit" element={<ProtectedRoute><VoyageForm /></ProtectedRoute>} />
      <Route path="/voyages/:id" element={<ProtectedRoute><VoyageDetail /></ProtectedRoute>} />
      <Route path="/voyages/:id/depenses" element={<ProtectedRoute><DepensesPage /></ProtectedRoute>} />
      <Route path="/flights" element={<ProtectedRoute><FlightsPage /></ProtectedRoute>} />
      <Route path="/hotels" element={<ProtectedRoute><HotelsPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
      <Route path="/mesfeedbacks" element={<ProtectedRoute><MesFeedbacksPage /></ProtectedRoute>} />

      <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute requireAdmin><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/voyages" element={<ProtectedRoute requireAdmin><VoyagesAdminPage /></ProtectedRoute>} />
      <Route path="/admin/notifications" element={<ProtectedRoute requireAdmin><AdminNotificationsPage /></ProtectedRoute>} />
      <Route path="/admin/stats" element={<ProtectedRoute requireAdmin><StatistiquesPage /></ProtectedRoute>} />
      {/* ✅ AJOUT : Route feedbacks admin */}
      <Route path="/admin/feedbacks" element={<ProtectedRoute requireAdmin><FeedbackPage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Layout>
);

// Passe l'idUser au SettingsProvider pour isoler les préférences par utilisateur
function SettingsWrapper({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return <SettingsProvider userId={user?.idUser}>{children}</SettingsProvider>;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsWrapper>
          <AppRoutes />
        </SettingsWrapper>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;