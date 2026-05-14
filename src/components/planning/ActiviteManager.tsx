// src/components/planning/ActiviteManager.tsx
import React, { useState } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { Plus, Pencil, Trash2, X, Check, Clock, MapPin, Tag, DollarSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { activiteService } from '@/services/activiteService';
import { planningService } from '@/services/planningService';
import type { Activite, Planning } from '@/types';

interface ActiviteFormData {
  nom: string;
  type: string;
  prix: string;
  lieu: string;
  heure: string;
}

const EMPTY_FORM: ActiviteFormData = {
  nom: '',
  type: '',
  prix: '',
  lieu: '',
  heure: '',
};

const ACTIVITY_TYPES = [
  'sightseeing', 'culture', 'gastronomie', 'entertainment',
  'nature', 'sport', 'shopping', 'transport', 'autre',
];

const typeColors: Record<string, string> = {
  sightseeing: '#7c3aed',
  culture: '#2563eb',
  gastronomie: '#d97706',
  food: '#d97706',
  restaurant: '#d97706',
  entertainment: '#dc2626',
  nature: '#16a34a',
  sport: '#0891b2',
  shopping: '#db2777',
  transport: '#6b7280',
  autre: '#6366f1',
};

const getTypeColor = (type: string) =>
  typeColors[type?.toLowerCase()] ?? '#6366f1';

interface ActiviteFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ActiviteFormData) => Promise<void>;
  initial?: ActiviteFormData;
  title: string;
  loading: boolean;
}

const ActiviteForm: React.FC<ActiviteFormProps> = ({
  open, onClose, onSubmit, initial = EMPTY_FORM, title, loading,
}) => {
  const { t } = useSettings();
  const [form, setForm] = useState<ActiviteFormData>(initial);
  const [errors, setErrors] = useState<Partial<ActiviteFormData>>({});

  React.useEffect(() => {
    if (open) {
      setForm(initial);
      setErrors({});
    }
  }, [open, initial]);

  const validate = (): boolean => {
    const e: Partial<ActiviteFormData> = {};
    if (!form.nom.trim()) e.nom = t('activityName') + ' ' + t('commonRetry');
    if (!form.type.trim()) e.type = t('activityType') + ' ' + t('commonRetry');
    if (!form.lieu.trim()) e.lieu = t('activityLocation') + ' ' + t('commonRetry');
    if (!form.heure.trim()) e.heure = t('activityTime') + ' ' + t('commonRetry');
    if (form.prix && isNaN(Number(form.prix))) e.prix = t('activityPrice');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await onSubmit(form);
  };

  const field = (
    key: keyof ActiviteFormData,
    label: string,
    placeholder: string,
    icon: React.ReactNode,
    extra?: React.InputHTMLAttributes<HTMLInputElement>
  ) => (
    <div className="space-y-1">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center gap-1">
        {icon}
        {label}
      </label>
      <Input
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder}
        className={`text-sm ${errors[key] ? 'border-red-400 focus-visible:ring-red-300' : ''}`}
        {...extra}
      />
      {errors[key] && (
        <p className="text-xs text-red-500">{errors[key]}</p>
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {field('nom', t('activityName'), t('activityName'), <Tag className="h-3 w-3" />)}

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <Tag className="h-3 w-3" />
              {t('activityType')}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ACTIVITY_TYPES.map(tp => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, type: tp }))}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                    form.type === tp
                      ? 'text-stone-800 border-transparent shadow-sm'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                  style={form.type === tp ? { backgroundColor: getTypeColor(tp), borderColor: getTypeColor(tp) } : {}}
                >
                  {tp}
                </button>
              ))}
            </div>
            <Input
              value={form.type}
              onChange={e => setForm(prev => ({ ...prev, type: e.target.value }))}
              placeholder={t('activityType')}
              className={`text-sm mt-1.5 ${errors.type ? 'border-red-400' : ''}`}
            />
            {errors.type && <p className="text-xs text-red-500">{errors.type}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {field('heure', t('activityTime'), '09:00', <Clock className="h-3 w-3" />, { type: 'time' })}
            {field('prix', t('activityPrice'), '0', <DollarSign className="h-3 w-3" />, { type: 'number', min: '0' })}
          </div>

          {field('lieu', t('activityLocation'), t('activityLocation'), <MapPin className="h-3 w-3" />)}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
            <X className="h-4 w-4 mr-1" /> {t('activityCancel')}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={loading}>
            {loading
              ? <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              : <Check className="h-4 w-4 mr-1" />}
            {t('activitySave')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface ActiviteManagerProps {
  planning: Planning;
  dayIndex: number;
  dayColor: string;
  formatCurrency: (n: number) => string;
  readOnly?: boolean;
  onRefresh: () => void;
}

export const ActiviteManager: React.FC<ActiviteManagerProps> = ({
  planning,
  dayIndex,
  dayColor,
  formatCurrency,
  readOnly,
  onRefresh,
}) => {
  const { t } = useSettings();
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedActivite, setSelectedActivite] = useState<Activite | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const activites = planning.activites || [];

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddWithLink = async (data: ActiviteFormData) => {
    setFormLoading(true);
    try {
      await activiteService.create({
        nom: data.nom,
        type: data.type,
        prix: Number(data.prix) || 0,
        lieu: data.lieu,
        heure: data.heure,
      });

      const all = await activiteService.getAll();
      const created = all
        .filter(a => a.nom === data.nom && a.lieu === data.lieu)
        .pop();

      if (created) {
        await planningService.addActivite(planning.idPlanning, created.idActivite);
      }

      await onRefresh();
      setAddOpen(false);
      showToast(t('activityAdd'));
    } catch (err) {
      console.error(err);
      showToast(t('activityAdd'), 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = async (data: ActiviteFormData) => {
    if (!selectedActivite) return;
    setFormLoading(true);
    try {
      await activiteService.update(selectedActivite.idActivite, {
        nom: data.nom,
        type: data.type,
        prix: Number(data.prix) || 0,
        lieu: data.lieu,
        heure: data.heure,
      });
      await onRefresh();
      setEditOpen(false);
      setSelectedActivite(null);
      showToast(t('activityEdit'));
    } catch (err) {
      console.error(err);
      showToast(t('activityEdit'), 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedActivite) return;
    setDeleteLoading(true);
    try {
      await planningService.removeActivite(planning.idPlanning, selectedActivite.idActivite);
      await activiteService.delete(selectedActivite.idActivite);
      await onRefresh();
      setDeleteOpen(false);
      setSelectedActivite(null);
      showToast(t('activityDelete'));
    } catch (err) {
      console.error(err);
      showToast(t('activityDelete'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEdit = (a: Activite) => {
    setSelectedActivite(a);
    setEditOpen(true);
  };

  const openDelete = (a: Activite) => {
    setSelectedActivite(a);
    setDeleteOpen(true);
  };

  const editInitial: ActiviteFormData = selectedActivite
    ? {
        nom: selectedActivite.nom,
        type: selectedActivite.type,
        prix: String(selectedActivite.prix || ''),
        lieu: selectedActivite.lieu,
        heure: selectedActivite.heure,
      }
    : EMPTY_FORM;

  return (
    <>
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-stone-800 transition-all animate-in slide-in-from-bottom-3 ${
            toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'
          }`}
        >
          {toast.type === 'success'
            ? <Check className="h-4 w-4" />
            : <X className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="space-y-2">
        {activites.length === 0 ? (
          <p className="text-sm text-gray-400 italic py-2">
            {t('activityNoActivity')}
          </p>
        ) : (
          activites.map((a, i) => (
            <div
              key={`${a.idActivite}-${i}`}
              className="group flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-200 hover:shadow-sm transition-all"
            >
              <div
                className="flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center text-stone-800 text-xs font-bold shadow-sm"
                style={{ backgroundColor: dayColor }}
              >
                {i + 1}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-800 truncate">{a.nom}</p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="text-xs text-gray-400 flex items-center gap-0.5">
                    <Clock className="h-3 w-3" /> {a.heure}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-0.5">
                    <MapPin className="h-3 w-3" /> {a.lieu}
                  </span>
                  <Badge
                    className="text-xs px-1.5 py-0 h-4 font-medium border-0"
                    style={{
                      backgroundColor: getTypeColor(a.type) + '20',
                      color: getTypeColor(a.type),
                    }}
                  >
                    {a.type}
                  </Badge>
                </div>
              </div>

              <span className="text-sm font-semibold text-indigo-600 flex-shrink-0">
                {a.prix > 0 ? formatCurrency(a.prix) : '—'}
              </span>

              {!readOnly && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEdit(a)}
                    className="h-7 w-7 rounded-lg bg-blue-50 hover:bg-blue-100 flex items-center justify-center text-blue-600 transition-colors"
                    title={t('activityEdit')}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => openDelete(a)}
                    className="h-7 w-7 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition-colors"
                    title={t('activityDelete')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {!readOnly && (
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full border-dashed border-2 text-gray-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all"
          onClick={() => setAddOpen(true)}
        >
          <Plus className="h-4 w-4 mr-1.5" />
          {t('activityAddButton')}
        </Button>
      )}

      <ActiviteForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddWithLink}
        title={`➕ ${t('activityAdd')} — ${t('routeMapDay')} ${dayIndex + 1}`}
        loading={formLoading}
      />

      <ActiviteForm
        open={editOpen}
        onClose={() => { setEditOpen(false); setSelectedActivite(null); }}
        onSubmit={handleEdit}
        initial={editInitial}
        title={`✏️ ${t('activityEdit')}`}
        loading={formLoading}
      />

      <AlertDialog open={deleteOpen} onOpenChange={v => { if (!v) { setDeleteOpen(false); setSelectedActivite(null); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('activityDeleteConfirm')}</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-gray-800">{selectedActivite?.nom}</span> {t('deleteIrreversible')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteLoading}>{t('activityCancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteLoading}
              className="bg-red-500 hover:bg-red-600 focus:ring-red-500"
            >
              {deleteLoading
                ? <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                : <Trash2 className="h-4 w-4 mr-1" />}
              {t('activityDelete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};