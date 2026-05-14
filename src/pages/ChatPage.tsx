import React, { useState, useRef, useEffect, useCallback } from 'react';
import { chatService } from '@/services/chatService';
import { useSettings } from '@/context/SettingsContext';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/ui/Loading';
import {
  Send, Sparkles, Trash2, Plus, MessageSquare, ChevronLeft,
  ChevronRight, Star, Pencil, X, Check, Clock, Bookmark, BookmarkCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ChatMessage } from '@/types';

interface Conversation {
  id: string; title: string; messages: ChatMessage[];
  createdAt: number; updatedAt: number; isFavorite: boolean;
}
interface SavedMessage {
  id: string; content: string; conversationId: string;
  conversationTitle: string; savedAt: number;
}

const STORAGE_KEY = (uid: number) => `odysia_chat_${uid}`;
const FAV_MSG_KEY  = (uid: number) => `odysia_fav_msgs_${uid}`;
const loadConversations = (uid: number): Conversation[] => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY(uid)) || '[]'); } catch { return []; }};
const saveConversations = (uid: number, c: Conversation[]) => localStorage.setItem(STORAGE_KEY(uid), JSON.stringify(c));
const loadFavMessages = (uid: number): SavedMessage[] => { try { return JSON.parse(localStorage.getItem(FAV_MSG_KEY(uid)) || '[]'); } catch { return []; }};
const saveFavMessages = (uid: number, m: SavedMessage[]) => localStorage.setItem(FAV_MSG_KEY(uid), JSON.stringify(m));
const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
const getTitle = (msgs: ChatMessage[]) => { const f = msgs.find(m => m.role === 'user')?.content ?? ''; return f.length > 40 ? f.slice(0,40)+'…' : f || 'Nouvelle conversation'; };

const SidebarItem: React.FC<{ conv: Conversation; isActive: boolean; onSelect: () => void; onRename: (t: string) => void; onDelete: () => void; onToggleFav: () => void }> = ({ conv, isActive, onSelect, onRename, onDelete, onToggleFav }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(conv.title);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (editing) ref.current?.focus(); }, [editing]);
  const commit = () => { if (draft.trim()) onRename(draft.trim()); setEditing(false); };

  return (
    <div onClick={() => !editing && onSelect()}
      className={`group relative flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-all ${isActive ? 'nav-active' : 'nav-item'}`}>
      <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-60" />
      {editing ? (
        <input ref={ref} value={draft} onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
          onClick={e => e.stopPropagation()}
          className="flex-1 min-w-0 text-xs rounded-lg px-2 py-0.5 outline-none input-premium" />
      ) : (
        <span className="flex-1 min-w-0 text-xs font-medium truncate">{conv.title}</span>
      )}
      {conv.isFavorite && !editing && <Star className="h-3 w-3 shrink-0 fill-current text-yellow-400" />}
      {editing ? (
        <div className="flex gap-1" onClick={e => e.stopPropagation()}>
          <button onClick={commit} className="text-emerald-400"><Check className="h-3.5 w-3.5" /></button>
          <button onClick={() => setEditing(false)} className="text-red-400"><X className="h-3.5 w-3.5" /></button>
        </div>
      ) : (
        <div className="hidden group-hover:flex gap-1">
          <button onClick={e => { e.stopPropagation(); onToggleFav(); }} className="opacity-60 hover:opacity-100">
            <Star className={`h-3.5 w-3.5 ${conv.isFavorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
          </button>
          <button onClick={e => { e.stopPropagation(); setEditing(true); setDraft(conv.title); }} className="opacity-60 hover:opacity-100">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={e => { e.stopPropagation(); onDelete(); }} className="opacity-60 hover:text-red-400">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

const MessageBubble: React.FC<{ msg: ChatMessage; index: number; isSaved: boolean; onSave: () => void }> = ({ msg, index, isSaved, onSave }) => {
  const isUser = msg.role === 'user';
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index < 3 ? 0 : 0.05 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''} group`}>
      <div className={`h-8 w-8 shrink-0 rounded-xl flex items-center justify-center text-sm font-bold ${isUser ? '' : ''}`}
        style={isUser
          ? { background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#2C1F0E' }
          : { background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
        {isUser ? '✈' : <Sparkles className="h-4 w-4" style={{ color: '#C07A2F' }} />}
      </div>
      <div className={`relative max-w-[75%] group ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${isUser ? '' : ''}`}
          style={isUser
            ? { background: 'linear-gradient(135deg, rgba(192,122,47,0.22), rgba(139,69,19,0.20))', border: '1px solid rgba(192,122,47,0.28)', color: '#2C1F0E', borderRadius: '18px 4px 18px 18px' }
            : { background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.18)', color: 'rgba(255,255,255,0.85)', borderRadius: '4px 18px 18px 18px' }}>
          {msg.content.split('\n').map((line, i) => (
            <React.Fragment key={i}>{line}{i < msg.content.split('\n').length - 1 && <br />}</React.Fragment>
          ))}
        </div>
        {!isUser && (
          <button onClick={onSave} className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs"
            style={{ color: isSaved ? '#F59E0B' : 'rgba(160,120,80,0.5)' }}>
            {isSaved ? <BookmarkCheck className="h-3 w-3" /> : <Bookmark className="h-3 w-3" />}
            {isSaved ? 'Sauvegardé' : 'Sauvegarder'}
          </button>
        )}
      </div>
    </motion.div>
  );
};

export const ChatPage: React.FC = () => {
  const { language, t } = useSettings();
  const { user } = useAuth();
  const userId = user?.idUser ?? 0;

  const getWelcome = useCallback(() => ({
    fr: 'Bonjour ! 👋\n\nBienvenue sur ODYSIA ! Je suis votre assistant de voyage IA.\n\nComment puis-je vous aider à planifier votre prochain voyage ? 🌍✈️',
    en: "Hey there! 👋\n\nWelcome to ODYSIA! I'm your AI travel assistant.\n\nLet me help you plan your perfect journey! 🌍✈️",
    ar: 'مرحباً! 👋\n\nأهلاً بك في ODYSIA! أنا مساعدك الذكي للسفر.',
  }[language] ?? 'Bonjour ! Bienvenue sur ODYSIA !'), [language]);

  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations(userId));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', content: getWelcome() }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('default');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'history' | 'favorites'>('history');
  const [favMessages, setFavMessages] = useState<SavedMessage[]>(() => loadFavMessages(userId));
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { saveConversations(userId, conversations); }, [conversations, userId]);
  useEffect(() => { saveFavMessages(userId, favMessages); }, [favMessages, userId]);
  useEffect(() => { if (!activeId) setMessages([{ role: 'assistant', content: getWelcome() }]); }, [language]);
  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const persistConversation = useCallback((msgs: ChatMessage[], convId: string | null) => {
    if (!convId || msgs.filter(m => m.role === 'user').length === 0) return;
    setConversations(prev => {
      const existing = prev.find(c => c.id === convId);
      const title = getTitle(msgs);
      if (existing) return prev.map(c => c.id === convId ? { ...c, messages: msgs, title, updatedAt: Date.now() } : c);
      return [{ id: convId, title, messages: msgs, createdAt: Date.now(), updatedAt: Date.now(), isFavorite: false }, ...prev];
    });
  }, []);

  const startNew = () => {
    if (activeId) persistConversation(messages, activeId);
    const id = generateId();
    setActiveId(id); setMessages([{ role: 'assistant', content: getWelcome() }]); setSessionId(id); setInput('');
  };

  const loadConv = (conv: Conversation) => {
    if (activeId) persistConversation(messages, activeId);
    setActiveId(conv.id); setMessages(conv.messages); setSessionId(conv.id); setInput('');
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const convId = activeId ?? generateId();
    if (!activeId) setActiveId(convId);
    const userMsg: ChatMessage = { role: 'user', content: input };
    const next = [...messages, userMsg];
    setMessages(next); setInput(''); setLoading(true);
    try {
      const resp = await chatService.sendMessage(input, convId);
      const withReply = [...next, { role: 'assistant' as const, content: resp.message }];
      setMessages(withReply);
      if (resp.sessionId) setSessionId(resp.sessionId);
      persistConversation(withReply, convId);
    } catch {
      const withErr = [...next, { role: 'assistant' as const, content: t('feedbackErrorGeneric') }];
      setMessages(withErr); persistConversation(withErr, convId);
    } finally { setLoading(false); }
  };

  const clearChat = async () => {
    try { await chatService.clearSession(sessionId); } catch {}
    setMessages([{ role: 'assistant', content: getWelcome() }]);
    if (activeId) { setConversations(prev => prev.filter(c => c.id !== activeId)); setActiveId(null); }
  };

  const isMessageSaved = (msg: ChatMessage) => favMessages.some(m => m.content === msg.content && m.conversationId === (activeId ?? ''));
  const toggleSaveMsg = (msg: ChatMessage) => {
    const idx = favMessages.findIndex(m => m.content === msg.content && m.conversationId === (activeId ?? ''));
    if (idx >= 0) { setFavMessages(prev => prev.filter((_,i) => i !== idx)); }
    else { setFavMessages(prev => [{ id: generateId(), content: msg.content, conversationId: activeId ?? '', conversationTitle: getTitle(messages), savedAt: Date.now() }, ...prev]); }
  };

  const historyConvs = [...conversations].sort((a,b) => b.updatedAt - a.updatedAt);
  const favConvs = historyConvs.filter(c => c.isFavorite);
  const formatDate = (ts: number) => new Date(ts).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });

  const SUGGESTIONS = ['Paris en 5 jours ?', 'Budget Bali 2 semaines', 'Tokyo itinéraire 10j', 'Maroc road trip'];

  return (
    <div className="h-[calc(100vh-5rem)] flex overflow-hidden rounded-2xl glass-card" style={{ maxWidth: '100%' }}>

      {/* Chat sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 240, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }} className="flex flex-col shrink-0 overflow-hidden"
            style={{ borderRight: '1px solid rgba(160,120,80,0.14)', background: 'rgba(232,217,189,0.95)' }}>

            <div className="px-3 pt-4 pb-3">
              <button onClick={startNew}
                className="w-full flex items-center gap-2 h-9 px-3 rounded-xl text-xs font-semibold btn-primary">
                <Plus className="h-3.5 w-3.5" /> {t('chatNewConversation')}
              </button>
            </div>

            <div className="flex gap-1 px-3 mb-3">
              {([{ key: 'history', label: t('chatHistory') }, { key: 'favorites', label: t('chatFavorites') }] as const).map(tab => (
                <button key={tab.key} onClick={() => setSidebarTab(tab.key)}
                  className="flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: sidebarTab === tab.key ? 'rgba(192,122,47,0.14)' : 'transparent',
                    color: sidebarTab === tab.key ? '#C07A2F' : 'rgba(44,31,14,0.5)',
                    border: sidebarTab === tab.key ? '1px solid rgba(192,122,47,0.22)' : '1px solid transparent',
                  }}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-3 space-y-0.5 pb-4">
              {sidebarTab === 'history' && (
                historyConvs.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-10 text-center">
                    <Clock className="h-8 w-8" style={{ color: 'rgba(160,120,80,0.22)' }} />
                    <p className="text-xs" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('chatNoConversation')}</p>
                  </div>
                ) : historyConvs.map(conv => (
                  <SidebarItem key={conv.id} conv={conv} isActive={conv.id === activeId}
                    onSelect={() => loadConv(conv)} onRename={title => setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, title } : c))}
                    onDelete={() => { setConversations(prev => prev.filter(c => c.id !== conv.id)); if (activeId === conv.id) { setActiveId(null); setMessages([{ role: 'assistant', content: getWelcome() }]); } }}
                    onToggleFav={() => setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, isFavorite: !c.isFavorite } : c))} />
                ))
              )}

              {sidebarTab === 'favorites' && (
                favConvs.length === 0 && favMessages.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-10 text-center">
                    <Star className="h-8 w-8" style={{ color: 'rgba(160,120,80,0.22)' }} />
                    <p className="text-xs" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('chatNoConversation')}</p>
                  </div>
                ) : (
                  <>
                    {favConvs.map(conv => (
                      <SidebarItem key={conv.id} conv={conv} isActive={conv.id === activeId}
                        onSelect={() => loadConv(conv)} onRename={title => setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, title } : c))}
                        onDelete={() => { setConversations(prev => prev.filter(c => c.id !== conv.id)); }}
                        onToggleFav={() => setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, isFavorite: !c.isFavorite } : c))} />
                    ))}
                    {favMessages.map(m => (
                      <div key={m.id} className="rounded-xl px-3 py-2.5 space-y-1" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.12)' }}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium truncate" style={{ color: '#FBBF24' }}>{m.conversationTitle}</span>
                          <button onClick={() => setFavMessages(prev => prev.filter(fm => fm.id !== m.id))} style={{ color: 'rgba(160,120,80,0.5)' }}><X className="h-3 w-3" /></button>
                        </div>
                        <p className="text-xs line-clamp-2" style={{ color: 'rgba(44,31,14,0.6)' }}>{m.content}</p>
                        <p className="text-xs" style={{ color: 'rgba(160,120,80,0.42)' }}>{formatDate(m.savedAt)}</p>
                      </div>
                    ))}
                  </>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid rgba(160,120,80,0.14)' }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(v => !v)}
              className="h-8 w-8 rounded-xl flex items-center justify-center nav-item">
              {sidebarOpen ? <ChevronLeft className="h-4 w-4 text-stone-800/50" /> : <ChevronRight className="h-4 w-4 text-stone-800/50" />}
            </button>
            <div className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 0 15px rgba(192,122,47,0.28)' }}>
              <Sparkles className="h-4 w-4 text-stone-800" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>ODYSIA AI</h1>
              <div className="flex items-center gap-1.5">
                <span className="pulse-dot" style={{ width: 6, height: 6 }} />
                <p className="text-xs" style={{ color: 'rgba(44,31,14,0.5)' }}>{t('chatSubtitle')}</p>
              </div>
            </div>
          </div>
          <button onClick={clearChat}
            className="flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-medium transition-all"
            style={{ color: 'rgba(248,113,113,0.7)', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.12)' }}>
            <Trash2 className="h-3.5 w-3.5" /> {t('clearChat')}
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {messages.map((msg, i) => (
            <MessageBubble key={i} msg={msg} index={i} isSaved={isMessageSaved(msg)} onSave={() => toggleSaveMsg(msg)} />
          ))}

          {loading && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
              <div className="h-8 w-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
                <Sparkles className="h-4 w-4" style={{ color: '#C07A2F' }} />
              </div>
              <div className="px-4 py-3 rounded-2xl flex items-center gap-2"
                style={{ background: 'rgba(160,120,80,0.11)', border: '1px solid rgba(160,120,80,0.18)', borderRadius: '4px 18px 18px 18px' }}>
                {[0, 150, 300].map(d => (
                  <div key={d} className="h-2 w-2 rounded-full"
                    style={{ background: '#C07A2F', animation: `bounce 1.2s ease-in-out ${d}ms infinite` }} />
                ))}
              </div>
            </motion.div>
          )}

          {/* Suggestions */}
          {messages.length === 1 && !loading && (
            <div className="pt-4 space-y-2">
              <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.35)' }}>Suggestions rapides</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => setInput(s)}
                    className="text-xs px-3 py-1.5 rounded-full transition-all"
                    style={{ background: 'rgba(192,122,47,0.08)', border: '1px solid rgba(192,122,47,0.18)', color: 'rgba(44,31,14,0.7)' }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* Input */}
        <div className="px-5 py-4" style={{ borderTop: '1px solid rgba(160,120,80,0.14)' }}>
          <div className="flex gap-3 items-end">
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              disabled={loading} placeholder={t('chatPlaceholder')}
              className="flex-1 h-12 px-4 rounded-xl text-sm input-premium" />
            <button onClick={sendMessage} disabled={loading || !input.trim()}
              className="h-12 w-12 rounded-xl flex items-center justify-center btn-primary disabled:opacity-40 shrink-0">
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="text-center text-xs mt-2" style={{ color: 'rgba(160,120,80,0.36)' }}>{t('chatInputHint')}</p>
        </div>
      </div>
      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0);opacity:0.4} 50%{transform:translateY(-5px);opacity:1} }`}</style>
    </div>
  );
};
