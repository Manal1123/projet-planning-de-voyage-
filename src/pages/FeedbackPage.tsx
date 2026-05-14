import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { FeedbackList } from '@/components/feedback/FeedbackList';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageSquare } from 'lucide-react';

export const FeedbackPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();

  if (!isAdmin) {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('feedbacksTitle')}</h1>
            <p className="text-gray-500">{t('feedbacksDesc')}</p>
          </div>
        </div>
        <Button variant="ghost" className="gap-2 text-gray-500" onClick={() => navigate('/admin')}>
          <ArrowLeft className="h-4 w-4" /> {t('backToDashboardBtn')}
        </Button>
      </div>
      <FeedbackList showFilters />
    </div>
  );
};
