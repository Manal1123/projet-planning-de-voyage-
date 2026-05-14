import React, { useState } from 'react';
import { flightService } from '@/services/travelService';
import { useSettings } from '@/context/SettingsContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, EmptyState } from '@/components/ui/Loading';
import { Plane, Search, ArrowRight, Utensils } from 'lucide-react';
import type { Flight } from '@/types';

export const FlightsPage: React.FC = () => {
  const { t } = useSettings();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers] = useState(1);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);
    try {
      const data = returnDate
        ? await flightService.searchRoundTrip(origin, destination, departureDate, returnDate, passengers)
        : await flightService.search(origin, destination, departureDate, passengers);
      setFlights(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{t('flightsTitle')}</h1>
        <p className="text-gray-500">{t('flightsDesc')}</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('originLabel')}</label>
              <Input placeholder="ex: Casablanca" value={origin} onChange={e => setOrigin(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('destLabel')}</label>
              <Input placeholder="ex: Paris" value={destination} onChange={e => setDestination(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('departureDateLabel')}</label>
              <Input type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('returnDateLabel')}</label>
              <Input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button onClick={handleSearch} disabled={loading} className="bg-gradient-to-r from-indigo-600 to-purple-600">
              {loading ? <LoadingSpinner size={16} className="mr-2" /> : <Search className="mr-2 h-4 w-4" />}
              {t('searchBtn')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {searched && flights.length === 0 && !loading && (
        <EmptyState title={t('noFlightFound')} description={t('noFlightDesc')} />
      )}

      <div className="space-y-4">
        {flights.map((flight) => (
          <Card key={flight.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <Plane className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-semibold">{flight.compagnie} · {flight.numeroVol}</p>
                    <p className="text-sm text-gray-500">{flight.escales === 0 ? t('direct') : `${flight.escales} ${t('stops')}`}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-center">
                  <div>
                    <p className="text-xl font-bold">{flight.heureDepart}</p>
                    <p className="text-sm text-gray-500">{flight.origine}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="text-xs text-gray-400">{flight.dureeTotal}</p>
                    <ArrowRight className="h-4 w-4 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{flight.heureArrivee}</p>
                    <p className="text-sm text-gray-500">{flight.destination}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-indigo-600">{flight.prix} {flight.devise}</p>
                  <p className="text-sm text-gray-500">{t('perPerson')}</p>
                  {flight.nourritureIncluse && (
                    <Badge variant="secondary" className="mt-1"><Utensils className="mr-1 h-3 w-3" /> {t('mealsIncluded')}</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
