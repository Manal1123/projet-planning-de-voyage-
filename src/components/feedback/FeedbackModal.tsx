import React, { useState } from 'react';
import { FeedbackForm } from './FeedbackForm';
import { useSettings } from '@/context/SettingsContext';
import { MessageSquarePlus, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { FeedbackType } from '@/services/feedbackService';

interface FeedbackModalProps {
  defaultType?: FeedbackType;
  defaultVoyageId?: number;
  trigger?: 'fab' | 'button';
  triggerLabel?: string;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  defaultType, defaultVoyageId, trigger = 'fab', triggerLabel: propTriggerLabel,
}) => {
  const { t } = useSettings();
  const [open, setOpen] = useState(false);
  const triggerLabel = propTriggerLabel ?? t('feedbackGiveOpinion');

  return (
    <>
      {trigger === 'fab' ? (
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => setOpen(true)} aria-label={triggerLabel}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-stone-800 shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 8px 30px rgba(192,122,47,0.32)' }}>
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">{triggerLabel}</span>
        </motion.button>
      ) : (
        <button onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium transition-all"
          style={{ background: 'rgba(192,122,47,0.10)', border: '1px solid rgba(192,122,47,0.22)', color: '#C07A2F' }}>
          <MessageSquarePlus className="h-4 w-4" /> {triggerLabel}
        </button>
      )}

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0" style={{ background: 'rgba(100,60,20,0.35)', backdropFilter: 'blur(8px)' }}
              onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-md rounded-2xl p-6 z-10"
              style={{ background: 'rgba(250,245,236,0.98)', border: '1px solid rgba(160,120,80,0.22)' }}>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-xl flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)' }}>
                    <Sparkles className="h-4 w-4 text-stone-800" />
                  </div>
                  <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('feedbackModalTitle')}</h2>
                </div>
                <button onClick={() => setOpen(false)}
                  className="h-7 w-7 rounded-lg flex items-center justify-center nav-item">
                  <X className="h-4 w-4 text-stone-800/50" />
                </button>
              </div>
              <FeedbackForm defaultType={defaultType} defaultVoyageId={defaultVoyageId} onSuccess={() => setTimeout(() => setOpen(false), 2200)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
