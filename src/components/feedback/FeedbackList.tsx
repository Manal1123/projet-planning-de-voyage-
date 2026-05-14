import React, { useEffect, useState } from 'react';
import { feedbackService, type Feedback, type FeedbackType } from '@/services/feedbackService';
import { useAuth } from '@/context/AuthContext';
import { useSettings, type TranslationKey } from '@/context/SettingsContext';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, Bug, Lightbulb, Plane, Smartphone, RefreshCw, MessageSquare, Reply, CheckCircle2, ChevronDown, ChevronUp, Send, Loader2 } from 'lucide-react';

const TYPE_CONFIG: Record<FeedbackType, { labelKey: TranslationKey; color: string; icon: React.ReactNode }> = {
  APPLICATION: { labelKey: 'feedbackApplication', color: 'bg-indigo-100 text-indigo-700',  icon: <Smartphone className="h-3.5 w-3.5" /> },
  VOYAGE:      { labelKey: 'feedbackTrip',        color: 'bg-emerald-100 text-emerald-700', icon: <Plane       className="h-3.5 w-3.5" /> },
  BUG:         { labelKey: 'feedbackBug',         color: 'bg-red-100 text-red-700',         icon: <Bug         className="h-3.5 w-3.5" /> },
  SUGGESTION:  { labelKey: 'feedbackSuggestion',  color: 'bg-amber-100 text-amber-700',     icon: <Lightbulb   className="h-3.5 w-3.5" /> },
};

const ALL_TYPES: FeedbackType[] = ['APPLICATION', 'VOYAGE', 'BUG', 'SUGGESTION'];

const StarRating: React.FC<{ value: number }> = ({ value }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map(n => (
      <Star
        key={n}
        className={`h-3.5 w-3.5 ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
      />
    ))}
  </div>
);

const FeedbackCard: React.FC<{ fb: Feedback; isAdmin?: boolean; onReplied: (updated: Feedback) => void }> = ({ fb, isAdmin, onReplied }) => {
  const { t } = useSettings();
  const cfg = TYPE_CONFIG[fb.type];
  const date = new Date(fb.dateCreation).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  const [replyOpen, setReplyOpen]     = useState(false);
  const [replyText, setReplyText]     = useState(fb.reponseAdmin || '');
  const [sending, setSending]         = useState(false);
  const [showReponse, setShowReponse] = useState(true);

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setSending(true);
    try {
      const updated = await feedbackService.reply(fb.idFeedback, replyText.trim());
      onReplied(updated);
      setReplyOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-xl border bg-white p-4 hover:shadow-sm transition-shadow space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-stone-800 text-xs font-semibold shrink-0">
            {fb.utilisateur?.nom?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800 leading-tight">
              {fb.utilisateur?.nom ?? t('userLabel')}
            </p>
            <p className="text-xs text-gray-400">{date}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {fb.reponseAdmin && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-3 w-3" /> {t('feedbackReplied')}
            </span>
          )}
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.color}`}>
            {cfg.icon} {t(cfg.labelKey)}
          </span>
        </div>
      </div>

      {fb.voyage && (
        <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700">
          <Plane className="h-3 w-3 shrink-0" />
          {fb.voyage.source} → {fb.voyage.destination}
        </div>
      )}

      {fb.note != null && <StarRating value={fb.note} />}

      <p className="text-sm text-gray-600 leading-relaxed">{fb.commentaire}</p>

      {fb.reponseAdmin && (
        <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-3 space-y-1">
          <button
            onClick={() => setShowReponse(v => !v)}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 w-full text-left"
          >
            <Reply className="h-3.5 w-3.5" />
            {t('responseLabel')}
            {showReponse ? <ChevronUp className="h-3 w-3 ml-auto" /> : <ChevronDown className="h-3 w-3 ml-auto" />}
          </button>
          {showReponse && (
            <>
              <p className="text-sm text-indigo-800 leading-relaxed">{fb.reponseAdmin}</p>
              {fb.dateReponse && (
                <p className="text-xs text-indigo-400">
                  {new Date(fb.dateReponse).toLocaleDateString('fr-FR', {
                    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {isAdmin && (
        <div className="pt-1 border-t border-gray-100">
          {!replyOpen ? (
            <button
              onClick={() => { setReplyOpen(true); setReplyText(fb.reponseAdmin || ''); }}
              className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              <Reply className="h-3.5 w-3.5" />
              {fb.reponseAdmin ? t('feedbackModifyReply') : t('feedbackReplyToThis')}
            </button>
          ) : (
            <div className="space-y-2">
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder={t('responseLabel')}
                rows={3}
                className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
              />
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => setReplyOpen(false)}
                  className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {t('feedbackCancel')}
                </button>
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim() || sending}
                  className="flex items-center gap-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-stone-800 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {sending
                    ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    : <Send className="h-3.5 w-3.5" />}
                  {t('feedbackSend')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface FeedbackListProps {
  voyageId?: number;
  userId?: number;
  showFilters?: boolean;
}

export const FeedbackList: React.FC<FeedbackListProps> = ({
  voyageId,
  userId,
  showFilters = true,
}) => {
  const { isAdmin } = useAuth();
  const { t } = useSettings();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [filter, setFilter]       = useState<FeedbackType | 'ALL'>('ALL');
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      let data: Feedback[];
      if (voyageId)      data = await feedbackService.getByVoyage(voyageId);
      else if (userId)   data = await feedbackService.getByUser(userId);
      else               data = await feedbackService.getAll();
      setFeedbacks(data);
    } catch {
      setError(t('loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [voyageId, userId]);

  const handleReplied = (updated: Feedback) => {
    setFeedbacks(prev => prev.map(f => f.idFeedback === updated.idFeedback ? updated : f));
  };

  const filtered = filter === 'ALL' ? feedbacks : feedbacks.filter(f => f.type === filter);

  const repliedCount = feedbacks.filter(f => f.reponseAdmin).length;
  const pendingCount = feedbacks.filter(f => !f.reponseAdmin).length;

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="space-y-3">
          {isAdmin && feedbacks.length > 0 && (
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-1 font-medium">
                <CheckCircle2 className="h-3 w-3" /> {repliedCount} {t('feedbackReplied')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-700 px-2.5 py-1 font-medium">
                <Reply className="h-3 w-3" /> {pendingCount} {t('feedbackPending')}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilter('ALL')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === 'ALL'
                  ? 'bg-gray-800 text-stone-800'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t('feedbackAll')} ({feedbacks.length})
            </button>

            {ALL_TYPES.map(tp => {
              const count = feedbacks.filter(f => f.type === tp).length;
              const cfg   = TYPE_CONFIG[tp];
              return (
                <button
                  key={tp}
                  onClick={() => setFilter(tp)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    filter === tp ? 'ring-2 ring-offset-1 ring-gray-400 ' + cfg.color : cfg.color + ' opacity-70 hover:opacity-100'
                  }`}
                >
                  {cfg.icon} {t(cfg.labelKey)} ({count})
                </button>
              );
            })}

            <Button variant="ghost" size="icon" onClick={load} className="ml-auto h-7 w-7" title={t('refresh')}>
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center text-gray-400">
          <MessageSquare className="h-10 w-10 opacity-40" />
          <p className="text-sm">
            {t('feedbackNoFeedback')}
            {filter !== 'ALL' ? ` · ${t(TYPE_CONFIG[filter as FeedbackType]?.labelKey ?? 'feedbackApplication')}` : ''}
          </p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(fb => (
            <FeedbackCard
              key={fb.idFeedback}
              fb={fb}
              isAdmin={isAdmin}
              onReplied={handleReplied}
            />
          ))}
        </div>
      )}
    </div>
  );
};