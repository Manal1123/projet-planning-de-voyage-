import api from './api';
import type { Flight, Hotel } from '@/types';

export const flightService = {
  search: async (
    origin: string,
    destination: string,
    departureDate: string,
    passengers: number = 1,
    cabinClass: string = 'economy'
  ): Promise<Flight[]> => {
    const response = await api.get('/api/flights/search', {
      params: { origin, destination, departureDate, passengers, cabinClass },
    });
    return response.data || [];
  },

  searchRoundTrip: async (
    origin: string,
    destination: string,
    departureDate: string,
    returnDate: string,
    passengers: number = 1,
    cabinClass: string = 'economy'
  ): Promise<Flight[]> => {
    const response = await api.get('/api/flights/search/roundtrip', {
      params: { origin, destination, departureDate, returnDate, passengers, cabinClass },
    });
    return response.data || [];
  },
};

export const hotelService = {
  search: async (
    city: string,
    checkin: string,
    checkout: string,
    adults: number = 1
  ): Promise<Hotel[]> => {
    const response = await api.get('/api/hotels/search', {
      params: { city, checkin, checkout, adults },
    });
    return response.data || [];
  },
};
