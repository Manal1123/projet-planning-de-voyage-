import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { voyageService } from '@/services/voyageService';
import { activiteService } from '@/services/activiteService';
import { useSettings } from '@/context/SettingsContext';
import { PageLoader, EmptyState } from '@/components/ui/Loading';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import type { Voyage, Activite } from '@/types';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

export const DepensesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { t, formatCurrency } = useSettings();
  const [voyage, setVoyage] = useState<Voyage | null>(null);
  const [activites, setActivites] = useState<Activite[]>([]);
  const [loading, setLoading] = useState(true);

  const voyageId = parseInt(id || '0');

  useEffect(() => {
    setLoading(true);
    const fetch = async () => {
      try {
        const [v, a] = await Promise.all([voyageService.getById(voyageId), activiteService.getByVoyage(voyageId)]);
        setVoyage(v); setActivites(a);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [voyageId, location.key]);

  const depensesParType = useMemo(() => {
    const map: Record<string, number> = {};
    activites.forEach(a => {
      const type = a.type || 'Autre';
      map[type] = (map[type] || 0) + (a.prix || 0);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [activites]);

  const totalSpent = activites.reduce((s, a) => s + (a.prix || 0), 0);
  const budget = voyage?.budget || 1;
  const remaining = Math.max(0, budget - totalSpent);
  const budgetPct = Math.min(100, Math.round((totalSpent / budget) * 100));

  if (loading) return <PageLoader />;
  if (!voyage) return <EmptyState title={t('tripNotFound')} description="" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{t('expensesTitle')}</h1>
        <p className="text-gray-500">{voyage.destination} · {voyage.dateDebut} → {voyage.dateFin}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500 uppercase">{t('totalBudgetLabel')}</p><p className="text-3xl font-bold text-gray-900">{formatCurrency(budget)}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500 uppercase">{t('spentLabel')}</p><p className="text-3xl font-bold text-indigo-600">{formatCurrency(totalSpent)}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500 uppercase">{t('remainingLabel')}</p><p className="text-3xl font-bold text-emerald-600">{formatCurrency(remaining)}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">{t('budgetUsage')}</span>
            <span className="text-sm font-bold">{budgetPct}%</span>
          </div>
          <Progress value={budgetPct} className="h-3" />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t('categoryBreakdown')}</CardTitle></CardHeader>
          <CardContent>
            {depensesParType.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">{t('noExpense')}</p>
            ) : (
              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="h-64 w-full md:w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={depensesParType} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                        {depensesParType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-2">
                  {depensesParType.map((d, i) => (
                    <div key={d.name} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-sm font-medium">{d.name}</span>
                      </div>
                      <span className="text-sm font-bold">{formatCurrency(d.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t('categoryChart')}</CardTitle></CardHeader>
          <CardContent>
            {depensesParType.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">{t('noData')}</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={depensesParType}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => formatCurrency(v)} />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t('expensesDetail')}</CardTitle>
          <Badge variant="secondary">{activites.length} {t('activities')}</Badge>
        </CardHeader>
        <CardContent>
          {activites.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">{t('noActivityRecorded')}</p>
          ) : (
            <div className="space-y-2">
              {activites.map(a => (
                <div key={a.idActivite} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                      {a.type?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{a.nom}</p>
                      <p className="text-xs text-gray-500">{a.type} · {a.lieu}</p>
                    </div>
                  </div>
                  <span className="font-bold text-indigo-600">{formatCurrency(a.prix || 0)}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 pt-4 border-t flex justify-between items-center">
            <span className="text-sm text-gray-500">{activites.length} {t('expenseCount')}</span>
            <span className="text-lg font-bold">{t('totalLabel')}: {formatCurrency(totalSpent)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
