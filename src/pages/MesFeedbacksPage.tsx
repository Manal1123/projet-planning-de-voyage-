import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { feedbackService, type Feedback, type FeedbackType } from '@/services/feedbackService';
import { PageLoader } from '@/components/ui/Loading';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft, MessageSquare, Star, CheckCircle2, Reply,
  ChevronDown, ChevronUp, Clock, Plane, Smartphone, Bug, Lightbulb,
} from 'lucide-react';

const TYPE_CONFIG: Record<FeedbackType, { label: string; color: string; icon: React.ReactNode }> = {
  APPLICATION: { label: 'Application', color: 'bg-indigo-100 text-indigo-700',  icon: <Smartphone className="h-3.5 w-3.5" /> },
  VOYAGE:      { label: 'Voyage',      color: 'bg-emerald-100 text-emerald-700', icon: <Plane       className="h-3.5 w-3.5" /> },
  BUG:         { label: 'Bug',         color: 'bg-red-100 text-red-700',         icon: <Bug         className="h-3.5 w-3.5" /> },
  SUGGESTION:  { label: 'Suggestion',  color: 'bg-amber-100 text-amber-700',     icon: <Lightbulb  className="h-3.5 w-3.5" /> },
};

const StarRating: React.FC<{ value: number }> = ({ value }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map(n => (
      <Star key={n} className={`h-3.5 w-3.5 ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
    ))}
  </div>
);

const FeedbackUserCard: React.FC<{ fb: Feedback }> = ({ fb }) => {
  const { t } = useSettings();
  const cfg = TYPE_CONFIG[fb.type];
  const [showReponse, setShowReponse] = useState(true);

  const dateCreation = new Date(fb.dateCreation).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <Card className={`transition-shadow hover:shadow-sm ${fb.reponseAdmin ? 'border-emerald-200' : ''}`}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.color}`}>
              {cfg.icon} {cfg.label}
            </span>
            {fb.reponseAdmin ? (
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> {t('replied')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700">
                <Clock className="h-3 w-3" /> {t('pending')}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">{dateCreation}</span>
        </div>

        {fb.voyage && (
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700">
            <Plane className="h-3 w-3 shrink-0" />
            {fb.voyage.source} → {fb.voyage.destination}
          </div>
        )}

        {fb.note != null && <StarRating value={fb.note} />}
        <p className="text-sm text-gray-700 leading-relaxed">{fb.commentaire}</p>

        {fb.reponseAdmin ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 space-y-1">
            <button
              onClick={() => setShowReponse(v => !v)}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 w-full text-left"
            >
              <Reply className="h-3.5 w-3.5" />
              {t('responseLabel')}
              {showReponse
                ? <ChevronUp className="h-3 w-3 ml-auto" />
                : <ChevronDown className="h-3 w-3 ml-auto" />}
            </button>
            {showReponse && (
              <>
                <p className="text-sm text-emerald-900 leading-relaxed">{fb.reponseAdmin}</p>
                {fb.dateReponse && (
                  <p className="text-xs text-emerald-500">
                    {new Date(fb.dateReponse).toLocaleDateString('fr-FR', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-amber-200 bg-amber-50 px-3 py-2">
            <p className="text-xs text-amber-600 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {t('pending')}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const MesFeedbacksPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.idUser) return;
    const load = async () => {
      try {
        const data = await feedbackService.getByUser(user.idUser);
        setFeedbacks(data.sort((a, b) =>
          new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()
        ));
      } catch {
        setError(t('loadError'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const repliedCount = feedbacks.filter(f => f.reponseAdmin).length;
  const pendingCount = feedbacks.filter(f => !f.reponseAdmin).length;

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> {t('back')}
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('myFeedbacksTitle')}</h1>
          <p className="text-gray-500">{t('myFeedbacksDesc')}</p>
        </div>
      </div>

      {feedbacks.length > 0 && (
        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 text-gray-600 px-3 py-1.5 text-sm font-medium">
            <MessageSquare className="h-4 w-4" /> {feedbacks.length} feedback{feedbacks.length > 1 ? 's' : ''}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-700 px-3 py-1.5 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4" /> {repliedCount} {t('replied')}
          </span>
          {pendingCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-700 px-3 py-1.5 text-sm font-medium">
              <Clock className="h-4 w-4" /> {pendingCount} {t('pending')}
            </span>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {!error && feedbacks.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-gray-400">
          <MessageSquare className="h-12 w-12 opacity-30" />
          <p className="text-base">{t('noFeedbackYet')}</p>
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
            {t('backToDashboard2')}
          </Button>
        </div>
      )}

      {!error && feedbacks.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {feedbacks.map(fb => (
            <FeedbackUserCard key={fb.idFeedback} fb={fb} />
          ))}
        </div>
      )}
    </div>
  );
};
