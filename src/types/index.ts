export interface Utilisateur {
  idUser: number;
  nom: string;
  telephone: string;
  email: string;
  motDePasse: string;
  role: 'USER' | 'ADMIN';
  estBloque?: boolean;
  language?: 'fr' | 'en' | 'ar';
  voyages?: Voyage[];
  notifications?: Notification[];
  recommandations?: Recommandation[];
}

export interface Voyage {
  idVoyage: number;
  source: string;
  destination: string;
  dateDebut: string;
  dateFin: string;
  nbrJours: number;
  nbrAdults: number;
  nbrChildren: number;
  budget: number;
  typeDeTransport: string;
  typeHebergement: string;
  travelStyle: string;
  typeVoyage: string;
  preferences: string[];
  utilisateur?: Utilisateur;
  itineraire?: Itineraire;
  plannings?: Planning[];
  meteo?: Meteo[];
}

export interface Itineraire {
  idItineraire: number;
  description: string;
  voyage?: Voyage;
}

export interface Planning {
  idPlanning: number;
  date: string;
  activites?: Activite[];
  voyage?: Voyage;
}

export interface Activite {
  idActivite: number;
  nom: string;
  type: string;
  prix: number;
  lieu: string;
  heure: string;
  plannings?: Planning[];
}

export interface ActivitesParJour {
  jour: number;
  date: string;
  idPlanning: number;
  activites: Activite[];
}

export interface Meteo {
  idMeteo: number;
  temperature: number;
  conditions: string;
  ville: string;
  vent: number;
  humidite: number;
  iconMeteo: string;
  previsionJours: string;
  suggestionPacking: string;
  voyage?: Voyage;
}

export interface PrevisionJour {
  jour: string;
  temp: number;
  tempMin: number;
  tempMax: number;
  conditions: string;
  icon: string;
  humidite: number;
  vent: number;
}

export interface Notification {
  idNotification: number;
  message: string;
  dateEnvoi: string;
  estLue: boolean;
  utilisateur?: Utilisateur;
}

export interface PackingItem {
  idItem: number;
  nom: string;
  categorie: string;
  estPack: boolean;
  voyage?: Voyage;
}

export interface PackingGrouped {
  [categorie: string]: PackingItem[];
}

export interface Recommandation {
  idRecommendation: number;
  type: string;
  description: string;
  // Champs structurés pour le Dashboard (style Popular Destinations)
  nom?: string;
  pays?: string;
  budgetMin?: string;
  budgetMax?: string;
  devise?: string;
  tags?: string;        // CSV ex: "culture,nature,ville"
  bestTime?: string;
  utilisateur?: Utilisateur;
}

export interface Depense {
  id: number;
  nom: string;
  type: string;
  prix: number;
  date: string;
  icone?: string;
}

export interface Flight {
  id: string;
  prix: number;
  devise: string;
  compagnie: string;
  numeroVol: string;
  origine: string;
  destination: string;
  heureDepart: string;
  heureArrivee: string;
  dureeTotal: string;
  escales: number;
  nourritureIncluse: boolean;
}

export interface Hotel {
  name: string;
  rating?: number;
  image?: string;
  address?: string;
  price?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface LoginCredentials {
  email: string;
  motDePasse: string;
}

export interface RegisterData {
  nom: string;
  telephone: string;
  email: string;
  motDePasse: string;
  role?: string;
  language?: string;
}

export interface DashboardStats {
  totalVoyages: number;
  totalCountries: number;
  totalBudget: number;
  totalSpent: number;
  upcomingTrips: number;
  completedTrips: number;
  totalActivities: number;
  totalNotifications: number;
}

export interface AdminStats {
  totalUsers: number;
  totalVoyages: number;
  totalActivites: number;
  totalNotifications: number;
  totalRecommandations: number;
  recentUsers: Utilisateur[];
  recentVoyages: Voyage[];
}