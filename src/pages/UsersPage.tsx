import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { authService } from '@/services/authService';
import { PageLoader } from '@/components/ui/Loading';
import { Search, Trash2, KeyRound, RefreshCw, UserPlus, Pencil, Users, X, Check, AlertCircle, AlertTriangle, ShieldOff, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Utilisateur } from '@/types';

const EMPTY_FORM = { nom: '', email: '', telephone: '', motDePasse: '', role: 'USER' as 'USER' | 'ADMIN' };

const PremiumModal: React.FC<{ open: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ open, onClose, title, children }) => (
  <AnimatePresence>
    {open && (
      <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(100,60,20,0.35)', backdropFilter: 'blur(8px)' }}
          onClick={onClose} />
        <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
          <div className="w-full max-w-md pointer-events-auto rounded-2xl p-6 glass-card relative"
            style={{ background: 'rgba(250,245,236,0.97)' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</h2>
              <button onClick={onClose} className="h-7 w-7 rounded-lg flex items-center justify-center nav-item">
                <X className="h-4 w-4 text-stone-800/50" />
              </button>
            </div>
            {children}
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

export const UsersPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [users, setUsers] = useState<Utilisateur[]>([]);
  const [filtered, setFiltered] = useState<Utilisateur[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [resetOpen, setResetOpen] = useState(false);
  const [resetUser, setResetUser] = useState<Utilisateur | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetError, setResetError] = useState('');

  const [userFormOpen, setUserFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Utilisateur | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Utilisateur | null>(null);
  const [blockTarget, setBlockTarget] = useState<Utilisateur | null>(null);
  const [blockLoading, setBlockLoading] = useState(false);

  const loadUsers = async () => {
    setLoading(true); setError('');
    try {
      const allUsers = await authService.getAllUsers();
      setUsers(allUsers); setFiltered(allUsers);
    } catch { setError(t('loadError')); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (!isAdmin) { navigate('/dashboard'); return; }
    loadUsers();
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (!search.trim()) { setFiltered(users); return; }
    const q = search.toLowerCase();
    setFiltered(users.filter(u =>
      u.nom?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) ||
      u.telephone?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q)
    ));
  }, [search, users]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try { await authService.deleteUser(deleteTarget.idUser); setUsers(prev => prev.filter(u => u.idUser !== deleteTarget.idUser)); }
    catch { alert(t('deleteError')); }
    finally { setDeleteTarget(null); }
  };

  const handleToggleBlock = async () => {
    if (!blockTarget) return;
    setBlockLoading(true);
    try {
      if (blockTarget.estBloque) {
        await authService.unblockUser(blockTarget.idUser);
      } else {
        await authService.blockUser(blockTarget.idUser);
      }
      setUsers(prev => prev.map(u => u.idUser === blockTarget.idUser ? { ...u, estBloque: !u.estBloque } : u));
    } catch { alert('Erreur lors du blocage/déblocage.'); }
    finally { setBlockLoading(false); setBlockTarget(null); }
  };

  const openReset = (user: Utilisateur) => { setResetUser(user); setNewPassword(''); setResetSuccess(''); setResetError(''); setResetOpen(true); };
  const handleResetPassword = async () => {
    if (!resetUser || !newPassword.trim()) return;
    if (newPassword.length < 4) { setResetError(t('passwordMinLength')); return; }
    setResetLoading(true); setResetError('');
    try { await authService.resetPassword(resetUser.email, newPassword); setResetSuccess(t('resetSuccess')); setTimeout(() => setResetOpen(false), 1500); }
    catch { setResetError(t('resetError')); }
    finally { setResetLoading(false); }
  };

  const openAdd = () => { setEditingUser(null); setFormData(EMPTY_FORM); setFormError(''); setFormSuccess(''); setUserFormOpen(true); };
  const openEdit = (u: Utilisateur) => {
    setEditingUser(u);
    setFormData({ nom: u.nom || '', email: u.email || '', telephone: u.telephone || '', motDePasse: '', role: u.role });
    setFormError(''); setFormSuccess(''); setUserFormOpen(true);
  };

  const handleFormSubmit = async () => {
    if (!formData.nom.trim() || !formData.email.trim()) { setFormError(t('nameEmailRequired')); return; }
    if (!editingUser && !formData.motDePasse.trim()) { setFormError(t('passwordRequired')); return; }
    setFormLoading(true); setFormError('');
    try {
      if (editingUser) {
        await authService.updateUser(editingUser.idUser, { ...editingUser, nom: formData.nom, email: formData.email, telephone: formData.telephone, role: formData.role });
        setUsers(prev => prev.map(u => u.idUser === editingUser.idUser ? { ...u, nom: formData.nom, email: formData.email, telephone: formData.telephone, role: formData.role } : u));
        setFormSuccess(t('userUpdated'));
      } else {
        await authService.register({ nom: formData.nom, email: formData.email, telephone: formData.telephone, motDePasse: formData.motDePasse, role: formData.role });
        setFormSuccess(t('userAdded'));
        await loadUsers();
      }
      setTimeout(() => setUserFormOpen(false), 1500);
    } catch { setFormError(t('genericError')); }
    finally { setFormLoading(false); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 max-w-7xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(192,122,47,0.12)', border: '1px solid rgba(192,122,47,0.22)' }}>
            <Users className="h-5 w-5" style={{ color: '#C07A2F' }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>{t('userManagement')}</h1>
            <p className="text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{filtered.length} utilisateur(s)</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={loadUsers} className="h-9 w-9 rounded-xl flex items-center justify-center nav-item">
            <RefreshCw className="h-4 w-4 text-stone-800/50" />
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-semibold btn-primary">
            <UserPlus className="h-4 w-4" /> {t('addUser')}
          </button>
        </div>
      </motion.div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(160,120,80,0.5)' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchUsers')}
          className="w-full md:w-80 h-10 pl-10 pr-4 rounded-xl text-sm input-premium" />
      </div>

      {error && <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#F87171' }}>{error}</div>}

      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(160,120,80,0.14)', background: 'rgba(160,120,80,0.05)' }}>
                {['Utilisateur', 'Email', 'Téléphone', 'Rôle', 'Statut', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'rgba(255,255,255,0.35)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-sm" style={{ color: 'rgba(160,120,80,0.5)' }}>{t('noUser')}</td></tr>
              ) : filtered.map((u, i) => (
                <motion.tr key={u.idUser} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  style={{ borderBottom: '1px solid rgba(160,120,80,0.09)' }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
                        style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', color: '#2C1F0E' }}>
                        {u.nom?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <span className="text-sm font-medium text-stone-800/80">{u.nom || '—'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: 'rgba(44,31,14,0.6)' }}>{u.email}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: 'rgba(44,31,14,0.5)' }}>{u.telephone || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'badge-violet' : 'badge-cyan'}`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    {u.estBloque ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#F87171' }}>
                        <ShieldOff className="h-3 w-3" /> Bloqué
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)', color: '#34D399' }}>
                        <ShieldCheck className="h-3 w-3" /> Actif
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(u)}
                        className="h-7 w-7 rounded-lg flex items-center justify-center transition-all"
                        style={{ color: '#C07A2F', background: 'rgba(192,122,47,0.10)' }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => openReset(u)}
                        className="h-7 w-7 rounded-lg flex items-center justify-center transition-all"
                        style={{ color: '#F59E0B', background: 'rgba(245,158,11,0.08)' }}>
                        <KeyRound className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setBlockTarget(u)}
                        className="h-7 w-7 rounded-lg flex items-center justify-center transition-all"
                        title={u.estBloque ? 'Débloquer' : 'Bloquer'}
                        style={u.estBloque
                          ? { color: '#34D399', background: 'rgba(52,211,153,0.08)' }
                          : { color: '#FB923C', background: 'rgba(251,146,60,0.08)' }}>
                        {u.estBloque ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
                      </button>
                      <button onClick={() => setDeleteTarget(u)}
                        className="h-7 w-7 rounded-lg flex items-center justify-center transition-all"
                        style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)' }}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reset password modal */}
      <PremiumModal open={resetOpen} onClose={() => setResetOpen(false)} title={`Réinitialiser — ${resetUser?.nom}`}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>Nouveau mot de passe</label>
            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
              placeholder="••••••••" className="w-full h-10 px-4 rounded-xl text-sm input-premium" />
          </div>
          {resetError && <p className="text-xs" style={{ color: '#F87171' }}>{resetError}</p>}
          {resetSuccess && <p className="text-xs flex items-center gap-1" style={{ color: '#34D399' }}><Check className="h-3 w-3" />{resetSuccess}</p>}
          <button onClick={handleResetPassword} disabled={resetLoading || !newPassword}
            className="w-full h-10 rounded-xl text-sm font-semibold btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
            {resetLoading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><KeyRound className="h-4 w-4" /> Réinitialiser</>}
          </button>
        </div>
      </PremiumModal>

      {/* Add/Edit user modal */}
      <PremiumModal open={userFormOpen} onClose={() => setUserFormOpen(false)} title={editingUser ? t('editUser') : t('addUser')}>
        <div className="space-y-4">
          {[
            { name: 'nom', label: t('fullName'), type: 'text', ph: 'Alex Morgan' },
            { name: 'email', label: t('email'), type: 'email', ph: 'you@example.com' },
            { name: 'telephone', label: t('phone'), type: 'text', ph: '+212 6 00 00 00 00' },
            ...(!editingUser ? [{ name: 'motDePasse', label: t('passwordLabel'), type: 'password', ph: '••••••••' }] : []),
          ].map(f => (
            <div key={f.name}>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{f.label}</label>
              <input type={f.type} placeholder={f.ph} value={(formData as any)[f.name]}
                onChange={e => setFormData(prev => ({ ...prev, [f.name]: e.target.value }))}
                className="w-full h-10 px-4 rounded-xl text-sm input-premium" />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(44,31,14,0.6)' }}>{t('roleLabel')}</label>
            <div className="flex gap-2">
              {(['USER', 'ADMIN'] as const).map(r => (
                <button key={r} onClick={() => setFormData(prev => ({ ...prev, role: r }))}
                  className="flex-1 h-10 rounded-xl text-sm font-medium transition-all"
                  style={{
                    background: formData.role === r ? (r === 'ADMIN' ? 'rgba(139,69,19,0.18)' : 'rgba(192,122,47,0.14)') : 'rgba(160,120,80,0.07)',
                    border: `1px solid ${formData.role === r ? (r === 'ADMIN' ? 'rgba(139,69,19,0.35)' : 'rgba(192,122,47,0.32)') : 'rgba(160,120,80,0.16)'}`,
                    color: formData.role === r ? (r === 'ADMIN' ? '#6B3010' : '#C07A2F') : 'rgba(44,31,14,0.55)',
                  }}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          {formError && <p className="text-xs flex items-center gap-1" style={{ color: '#F87171' }}><AlertCircle className="h-3 w-3" />{formError}</p>}
          {formSuccess && <p className="text-xs flex items-center gap-1" style={{ color: '#34D399' }}><Check className="h-3 w-3" />{formSuccess}</p>}
          <button onClick={handleFormSubmit} disabled={formLoading}
            className="w-full h-10 rounded-xl text-sm font-semibold btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
            {formLoading ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : editingUser ? t('saveChanges') : t('addUser')}
          </button>
        </div>
      </PremiumModal>

      {/* Block/Unblock confirmation modal */}
      <AnimatePresence>
        {blockTarget && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(100,60,20,0.35)', backdropFilter: 'blur(8px)' }}
            onClick={() => setBlockTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-full max-w-md rounded-2xl p-6 space-y-5"
              style={{
                background: 'rgba(250,245,236,0.98)',
                border: blockTarget.estBloque ? '1px solid rgba(52,211,153,0.25)' : '1px solid rgba(251,146,60,0.25)',
                boxShadow: '0 25px 60px rgba(100,60,20,0.18)'
              }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-center">
                <div className="h-16 w-16 rounded-2xl flex items-center justify-center"
                  style={blockTarget.estBloque
                    ? { background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)' }
                    : { background: 'rgba(251,146,60,0.1)', border: '1px solid rgba(251,146,60,0.25)' }}>
                  {blockTarget.estBloque
                    ? <ShieldCheck className="h-8 w-8" style={{ color: '#34D399' }} />
                    : <ShieldOff className="h-8 w-8" style={{ color: '#FB923C' }} />}
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {blockTarget.estBloque ? 'Débloquer cet utilisateur ?' : 'Bloquer cet utilisateur ?'}
                </h3>
                <p className="text-sm" style={{ color: 'rgba(44,31,14,0.6)' }}>
                  {blockTarget.estBloque
                    ? <>Le compte de <span className="font-semibold text-stone-800/80">{blockTarget.nom}</span> sera réactivé. Il pourra se reconnecter normalement.</>
                    : <>Le compte de <span className="font-semibold text-stone-800/80">{blockTarget.nom}</span> sera bloqué. Il sera notifié lors de sa prochaine tentative de connexion.</>}
                </p>
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setBlockTarget(null)}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold transition-all"
                  style={{ background: 'rgba(160,120,80,0.14)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.75)' }}>
                  Annuler
                </button>
                <button
                  onClick={handleToggleBlock}
                  disabled={blockLoading}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  style={blockTarget.estBloque
                    ? { background: 'linear-gradient(135deg, #10b981, #059669)', color: '#2C1F0E', boxShadow: '0 4px 20px rgba(34,139,34,0.28)' }
                    : { background: 'linear-gradient(135deg, #f97316, #ea580c)', color: '#2C1F0E', boxShadow: '0 4px 20px rgba(185,100,30,0.28)' }}>
                  {blockLoading
                    ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : blockTarget.estBloque
                      ? <><ShieldCheck className="h-4 w-4" /> Débloquer</>
                      : <><ShieldOff className="h-4 w-4" /> Bloquer</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete user confirmation modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(100,60,20,0.35)', backdropFilter: 'blur(8px)' }}
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-full max-w-md rounded-2xl p-6 space-y-5"
              style={{ background: 'rgba(250,245,236,0.98)', border: '1px solid rgba(239,68,68,0.2)', boxShadow: '0 25px 60px rgba(100,60,20,0.18)' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-center">
                <div className="h-16 w-16 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                  <AlertTriangle className="h-8 w-8" style={{ color: '#F87171' }} />
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-stone-800" style={{ fontFamily: 'Syne, sans-serif' }}>
                  Supprimer cet utilisateur ?
                </h3>
                <p className="text-sm" style={{ color: 'rgba(44,31,14,0.6)' }}>
                  Le compte de <span className="font-semibold text-stone-800/80">{deleteTarget.nom}</span>
                  {' '}(<span style={{ color: 'rgba(44,31,14,0.5)' }}>{deleteTarget.email}</span>) sera définitivement supprimé. Cette action est irréversible.
                </p>
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(160,120,80,0.14)', border: '1px solid rgba(160,120,80,0.22)', color: 'rgba(44,31,14,0.75)' }}>
                  Annuler
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: '#2C1F0E', boxShadow: '0 4px 20px rgba(239,68,68,0.3)' }}>
                  <Trash2 className="h-4 w-4" /> Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};