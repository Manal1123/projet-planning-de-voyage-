import React, { useState } from 'react';
import { hotelService } from '@/services/travelService';
import { useSettings } from '@/context/SettingsContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, EmptyState } from '@/components/ui/Loading';
import { Hotel, Search, Star, MapPin } from 'lucide-react';
import type { Hotel as HotelType } from '@/types';

export const HotelsPage: React.FC = () => {
  const { t } = useSettings();
  const [city, setCity] = useState('');
  const [checkin, setCheckin] = useState('');
  const [checkout, setCheckout] = useState('');
  const [adults, setAdults] = useState(1);
  const [hotels, setHotels] = useState<HotelType[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);
    try {
      const data = await hotelService.search(city, checkin, checkout, adults);
      setHotels(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{t('hotelsTitle')}</h1>
        <p className="text-gray-500">{t('hotelsDesc')}</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('cityLabel')}</label>
              <Input placeholder="ex: Marrakech" value={city} onChange={e => setCity(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('arrivalLabel')}</label>
              <Input type="date" value={checkin} onChange={e => setCheckin(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('departLabel')}</label>
              <Input type="date" value={checkout} onChange={e => setCheckout(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('adultsLabel')}</label>
              <Input type="number" min={1} value={adults} onChange={e => setAdults(parseInt(e.target.value))} />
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

      {searched && hotels.length === 0 && !loading && (
        <EmptyState title={t('noHotelFound')} description={t('noHotelDesc')} />
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hotels.map((hotel, i) => (
          <Card key={i} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-40 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
              <Hotel className="h-12 w-12 text-indigo-300" />
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg">{hotel.name}</h3>
              <div className="flex items-center gap-1 mt-1">
                <MapPin className="h-3 w-3 text-gray-400" />
                <span className="text-sm text-gray-500">{hotel.address || city}</span>
              </div>
              <div className="flex items-center gap-1 mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < (hotel.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                ))}
              </div>
              <div className="flex items-center justify-between mt-3">
                <Badge variant="secondary">${hotel.price || '---'}</Badge>
                <Button size="sm" variant="outline">{t('viewDetails')}</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
