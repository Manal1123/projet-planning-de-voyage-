import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSettings, type TranslationKey } from '@/context/SettingsContext';
import { feedbackService, type FeedbackType } from '@/services/feedbackService';
import { voyageService } from '@/services/voyageService';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Star, Send, Loader2, CheckCircle2 } from 'lucide-react';
import type { Voyage } from '@/types';

interface FeedbackFormProps {
  defaultType?: FeedbackType;
  defaultVoyageId?: number;
  onSuccess?: () => void;
}

const TYPES: { value: FeedbackType; labelKey: string; emoji: string }[] = [
  { value: 'APPLICATION', labelKey: 'feedbackApplication', emoji: '📱' },
  { value: 'VOYAGE',      labelKey: 'feedbackTrip',       emoji: '✈️' },
  { value: 'BUG',         labelKey: 'feedbackBug',        emoji: '🐛' },
  { value: 'SUGGESTION',  labelKey: 'feedbackSuggestion', emoji: '💡' },
];

export const FeedbackForm: React.FC<FeedbackFormProps> = ({
  defaultType,
  defaultVoyageId,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { t } = useSettings();

  const [type, setType]               = useState<FeedbackType>(defaultType ?? 'APPLICATION');
  const [note, setNote]               = useState<number | null>(null);
  const [commentaire, setCommentaire] = useState('');
  const [voyageId, setVoyageId]       = useState<number | null>(defaultVoyageId ?? null);
  const [voyages, setVoyages]         = useState<Voyage[]>([]);
  const [loading, setLoading]         = useState(false);
  const [success, setSuccess]         = useState(false);
  const [error, setError]             = useState('');

  useEffect(() => {
    if (!user?.idUser) return;
    voyageService.getByUser(user.idUser).then(setVoyages).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (type === 'BUG' || type === 'SUGGESTION') setNote(null);
  }, [type]);

  const noteRequired = type === 'APPLICATION';
  const showNote     = type === 'APPLICATION' || type === 'VOYAGE';
  const showVoyage   = type === 'VOYAGE';

  const handleSubmit = async () => {
    setError('');
    if (!user?.idUser) { setError(t('feedbackErrorGeneric')); return; }
    if (!commentaire.trim()) { setError(t('feedbackCommentRequired')); return; }
    if (noteRequired && !note) { setError(t('feedbackNoteRequired')); return; }

    setLoading(true);
    try {
      await feedbackService.submit({
        userId:      user.idUser,
        type,
        note:        note ?? null,
        commentaire: commentaire.trim(),
        voyageId:    showVoyage ? voyageId : null,
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setCommentaire('');
        setNote(null);
        onSuccess?.();
      }, 2000);
    } catch (err: any) {
      setError(err?.response?.data || t('feedbackErrorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  const starLabels = [
    t('feedbackStarVeryBad'),
    t('feedbackStarBad'),
    t('feedbackStarAverage'),
    t('feedbackStarGood'),
    t('feedbackStarExcellent'),
  ];

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <CheckCircle2 className="h-14 w-14 text-emerald-500" />
        <p className="text-lg font-semibold text-gray-800">{t('feedbackSuccessTitle')}</p>
        <p className="text-sm text-gray-500">{t('feedbackSuccessMessage')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Type */}
      <div className="space-y-1.5">
        <Label>{t('feedbackTypeLabel')}</Label>
        {/* : empêche le conflit entre le Portal Radix et le modal parent */}
        <Select value={type} onValueChange={v => setType(v as FeedbackType)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t('feedbackType')} />
          </SelectTrigger>
          <SelectContent>
            {TYPES.map(tp => (
              <SelectItem key={tp.value} value={tp.value}>
                {tp.emoji}&nbsp; {t(tp.labelKey as TranslationKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sélection voyage */}
      {showVoyage && (
        <div className="space-y-1.5">
          <Label>{t('feedbackVoyage')} <span className="text-gray-400 text-xs">{t('feedbackVoyageOptional')}</span></Label>
          {/* : même fix pour le select voyage */}
          <Select
            value={voyageId ? String(voyageId) : 'none'}
            onValueChange={v => setVoyageId(v === 'none' ? null : Number(v))}
           
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t('feedbackVoyage')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">— {t('feedbackVoyage')} —</SelectItem>
              {voyages.map(v => (
                <SelectItem key={v.idVoyage} value={String(v.idVoyage)}>
                  {v.source} → {v.destination} · {v.dateDebut}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Note par étoiles */}
      {showNote && (
        <div className="space-y-1.5">
          <Label>
            {t('feedbackNote')}{' '}
            {noteRequired
              ? <span className="text-red-500 text-xs ml-1">{t('feedbackNoteRequired')}</span>
              : <span className="text-gray-400 text-xs ml-1">{t('feedbackVoyageOptional')}</span>
            }
          </Label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => setNote(note === n ? null : n)}
                className="focus:outline-none transition-transform hover:scale-110"
                aria-label={`${n} ${n > 1 ? t('feedbackStarAverage') : t('feedbackStarVeryBad')}`}
              >
                <Star
                  className={`h-8 w-8 transition-colors ${
                    note && n <= note
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-300 hover:text-amber-300'
                  }`}
                />
              </button>
            ))}
            {note && (
              <span className="ml-2 text-sm font-medium text-amber-600">
                {starLabels[note - 1]}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Commentaire */}
      <div className="space-y-1.5">
        <Label>
          {t('feedbackComment')} <span className="text-red-500 text-xs ml-1">{t('feedbackCommentRequired')}</span>
        </Label>
        <Textarea
          rows={4}
          placeholder={
            type === 'BUG'
              ? t('feedbackPlaceholderBug')
              : type === 'SUGGESTION'
              ? t('feedbackPlaceholderSuggestion')
              : t('feedbackPlaceholderGeneral')
          }
          value={commentaire}
          onChange={e => setCommentaire(e.target.value)}
          className="resize-none"
          maxLength={1000}
        />
        <p className="text-xs text-gray-400 text-right">{commentaire.length}/1000</p>
      </div>

      {/* Erreur */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Bouton */}
      <Button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700 text-stone-800"
      >
        {loading ? (
          <><Loader2 className="h-4 w-4 animate-spin" /> {t('feedbackSending')}</>
        ) : (
          <><Send className="h-4 w-4" /> {t('feedbackSubmit')}</>
        )}
      </Button>
    </div>
  );
};