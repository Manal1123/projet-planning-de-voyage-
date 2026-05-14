import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// ── Types ──────────────────────────────────────────────────────────────────
export type Language = 'fr' | 'en' | 'ar';
export type Currency = 'MAD' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyInfo {
  code: Currency;
  symbol: string;
  label: string;
  rateFromMAD: number;
}

export interface LanguageInfo {
  code: Language;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  flag: string;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'MAD', symbol: 'DH',  label: 'Dirham marocain',  rateFromMAD: 1 },
  { code: 'USD', symbol: '$',   label: 'Dollar américain', rateFromMAD: 0.098 },
  { code: 'EUR', symbol: '€',   label: 'Euro',             rateFromMAD: 0.091 },
  { code: 'GBP', symbol: '£',   label: 'Livre sterling',   rateFromMAD: 0.078 },
];

export const LANGUAGES: LanguageInfo[] = [
  { code: 'fr', label: 'Français',  nativeLabel: 'Français',  dir: 'ltr', flag: '🇫🇷' },
  { code: 'en', label: 'Anglais',   nativeLabel: 'English',   dir: 'ltr', flag: '🇬🇧' },
  { code: 'ar', label: 'Arabe',     nativeLabel: 'العربية',   dir: 'rtl', flag: '🇲🇦' },
];

// ── Traductions ────────────────────────────────────────────────────────────
export type TranslationKey =
  | 'dashboard' | 'myTrips' | 'notifications' | 'profile' | 'aiAssistant' | 'settings'
  | 'administration' | 'users' | 'trips' | 'statistics' | 'mainMenu'
  | 'logout' | 'newTrip' | 'search' | 'budget' | 'days' | 'travelers'
  | 'transport' | 'accommodation' | 'itinerary' | 'planning' | 'weather'
  | 'packing' | 'flights' | 'hotels' | 'expenses' | 'generate' | 'regenerate'
  | 'save' | 'cancel' | 'delete' | 'edit' | 'welcome' | 'language' | 'currency'
  | 'tripsPlanned' | 'completedTrips' | 'totalBudget' | 'totalActivities'
  | 'settingsTitle' | 'settingsDesc' | 'languageSection' | 'currencySection'
  | 'currencyNote' 
  // Dashboard
  | 'welcomeBack' | 'whereNext' | 'recentTrips' | 'viewAll' | 'newTripStart'
  | 'startPlanning' | 'budgetOverview' | 'recentNotifications'
  | 'upcoming' | 'completed' | 'active' | 'upcomingCount' | 'spent' | 'usedPct'
  | 'acrossTrips' | 'voyagesCompleted'
  // VoyageList
  | 'myTripsTitle' | 'myTripsDesc' | 'searchByDest' | 'all' | 'adults' | 'children'
  // Notifications
  | 'unreadCount' | 'markAllRead' | 'noNotifications'
  // Profile
  | 'profileTitle' | 'profileDesc' | 'personalInfo' | 'fullName' | 'email'
  | 'phone' | 'role' | 'saveChanges' | 'profileUpdated'
  | 'changePassword' | 'currentPassword' | 'newPassword' | 'confirmPassword'
  | 'passwordChanged' | 'passwordError' | 'passwordShort' | 'passwordWrong'
  // ChatPage
  | 'chatSubtitle' | 'chatPlaceholder' | 'clearChat'
  // Admin général
  | 'adminDashboard' | 'platformOverview' | 'refresh' | 'backToDashboard'
  | 'recentUsersTitle' | 'recentTripsTitle' | 'noUser' | 'noTrip'
  // Admin Users
  | 'userManagement' | 'usersRegistered' | 'searchPlaceholder' | 'resetPassword'
  | 'resetPasswordTitle' | 'newPasswordLabel' | 'confirmBtn' | 'savingLabel'
  | 'deleteUserConfirm' | 'deleteError' | 'loadError' | 'resetSuccess' | 'resetError'
  | 'passwordMinLength' | 'noResultSearch' | 'noUserFound'
  // Admin Voyages
  | 'tripManagement' | 'tripsRegistered' | 'searchTripsPlaceholder' | 'deleteConfirmTitle'
  | 'deleteIrreversible' | 'deleteMultipleConfirm' | 'deleteSelection'
  | 'cancelSelection' | 'selectedLabel' | 'noResultTrip' | 'noTripFound' | 'deletingLabel'
  // Admin Notifications
  | 'notifTotal' | 'notifUnread' | 'notifRead' | 'markAllAsRead'
  | 'noNotifSystem' | 'newBadge' | 'userLabel'
  // Admin Stats
  | 'statsTitle' | 'statsDesc' | 'tripAnalysis' | 'avgBudgetPerTrip'
  | 'avgDuration' | 'popularType' | 'favTransport' | 'typeRepartition'
  | 'cumulativeBudget' | 'allTripsLabel' | 'daysUnit' | 'manageLink'
  | 'registeredUsers' | 'tripsCreated' | 'plannedActivities' | 'sentNotifications' | 'generatedReco'
  // Login
  | 'loginWelcome' | 'loginSubtitle' | 'loginBtn' | 'loginPasswordLabel'
  | 'loginEmailPlaceholder' | 'loginError' | 'noAccount' | 'register'
  | 'tripsPlannedStat' | 'destinationsStat' | 'satisfactionStat' | 'ratingsStat'
  // Register
  | 'registerTitle' | 'registerSubtitle' | 'registerDesc' | 'createAccountBtn'
  | 'fullNameLabel' | 'phoneLabel' | 'passwordLabel' | 'confirmPasswordLabel'
  | 'alreadyAccount' | 'signIn' | 'passwordMismatch' | 'registerError'
  | 'createAccountHero'
  // Landing
  | 'landingTitle' | 'landingTitleAccent' | 'landingDesc' | 'getStarted' | 'signInBtn'
  | 'landingConnect' | 'landingRegister'
  | 'featureAI' | 'featureAIDesc' | 'featureMap' | 'featureMapDesc'
  | 'featureManage' | 'featureManageDesc'
  | 'navFeatures' | 'navDestinations' | 'navPricing'
  | 'popularDestinations' | 'popularDestinationsDesc'
  | 'everythingYouNeed' | 'everythingYouNeedDesc'
  | 'readyToExplore' | 'readyToExploreDesc'
  | 'startFree' | 'footerCopyright'
  | 'statsAvgRating' | 'statsAvgRatingLabel'
  | 'statsSatisfaction' | 'statsSatisfactionLabel'
  | 'statsDestinations' | 'statsDestinationsLabel'
  | 'statsTripsPlanned' | 'statsTripsPlannedLabel'
  | 'featureAITitle' 
  | 'featureMapsTitle' | 'featureMapsDesc'
  | 'featurePlanningTitle' | 'featurePlanningDesc'
  | 'featureRecommendationsTitle' | 'featureRecommendationsDesc'
  | 'featureSecurityTitle' | 'featureSecurityDesc'
  | 'featureWorldwideTitle' | 'featureWorldwideDesc'
  // VoyageForm
  | 'back' | 'stepOf' | 'stepInfo' | 'stepTransport' | 'stepAccom' | 'stepStyle' | 'stepPrefs'
  | 'editTrip' | 'newTripTitle' | 'from' | 'to' | 'startDate' | 'endDate'
  | 'adultsLabel' | 'childrenLabel' | 'totalBudget2'
  | 'transportPlane' | 'transportPlaneDesc' | 'transportTrain' | 'transportTrainDesc'
  | 'transportCar' | 'transportCarDesc' | 'transportCarNote'
  | 'trainMoroccoTitle' | 'trainMoroccoDesc' | 'trainOtherDesc'
  | 'selectTransportErr' | 'selectAccomErr' | 'selectStyleErr' | 'selectPrefErr'
  | 'accomHotel' | 'accomHotelDesc' | 'accomHomestay' | 'accomHomestayDesc'
  | 'accomHostel' | 'accomHostelDesc' | 'accomCamping' | 'accomCampingDesc'
  | 'styleLuxury' | 'styleLuxuryDesc' | 'styleComfort' | 'styleComfortDesc'
  | 'styleModerate' | 'styleModerateDesc' | 'styleBudget' | 'styleBudgetDesc'
  | 'typeRomantic' | 'typeRomanticDesc' | 'typeAdventure' | 'typeAdventureDesc'
  | 'typeFamily' | 'typeFamilyDesc' | 'typeRelaxed' | 'typeRelaxedDesc'
  | 'travelStyleLabel' | 'tripTypeLabel'
  | 'prefsLabel' | 'prefsNote' | 'previous' | 'next' | 'createTrip' | 'saveChangesBtn'
  | 'loadTripError' | 'createError' | 'editError'
  // Hotels
  | 'hotelsTitle' | 'hotelsDesc' | 'cityLabel' | 'arrivalLabel' | 'departLabel'
  | 'searchBtn' | 'noHotelFound' | 'noHotelDesc' | 'viewDetails' | 'perPerson'
  // Flights
  | 'flightsTitle' | 'flightsDesc' | 'originLabel' | 'destLabel' | 'departureDateLabel'
  | 'returnDateLabel' | 'noFlightFound' | 'noFlightDesc' | 'direct' | 'stops' | 'mealsIncluded'
  // FeedbackPage (admin)
  | 'feedbacksTitle' | 'feedbacksDesc' | 'backToDashboardBtn'
  // MesFeedbacks
  | 'myFeedbacksTitle' | 'myFeedbacksDesc' | 'replied' | 'pending'
  | 'noFeedbackYet' | 'backToDashboard2' | 'responseLabel' | 'hideResponse' | 'showResponse' 
  | 'feedbackApplication' | 'feedbackTrip' | 'feedbackBug' | 'feedbackSuggestion'
  | 'feedbackNoFeedback' | 'feedbackReplied'
  // VoyageDetail tabs & labels
  | 'tabOverview' | 'tabPlanning' | 'tabWeather' | 'tabPacking' | 'tabItinerary'
  | 'tabFlights' | 'tabHotels' | 'tabExpenses'
  | 'budgetUsed' | 'tripNotFound' | 'tripNotFoundDesc'
  | 'durationLabel' | 'travelersLabel' | 'budgetLabel' | 'transportLabel'
  | 'tripDetailsTitle' | 'departureLabel' | 'destinationLabel'
  | 'accommodationLabel' | 'styleLabel' | 'typeLabel'
  | 'activitiesSummary' | 'noActivityPlanned' | 'more'
  | 'dailyPlanning' | 'noPlanningDesc' | 'noPlanning'
  | 'allDays' | 'day' | 'mapTitle' | 'activities'
  | 'weatherRefresh' | 'noWeatherDesc' | 'noWeather' | 'generateWeather' | 'advice'
  | 'packingList' | 'noPackingDesc' | 'noPacking' | 'generatePacking' | 'generateIA'
  | 'aiItinerary' | 'noItineraryDesc' | 'noItinerary' | 'generating' | 'generateBtn' | 'regenerateBtn'
  | 'prefilledInfo' | 'passengersLabel' | 'searchFlights' | 'searchHotels' | 'returnLabel'
  | 'expensesTab' | 'expensesDesc' | 'viewExpenses'
  | 'noFlightAlt' | 'noHotelAlt' | 'priceNA'
  | 'modifyBtn' | 'expensesBtn' | 'generatingLabel'
  // DepensesPage
  | 'expensesTitle' | 'totalBudgetLabel' | 'spentLabel' | 'remainingLabel'
  | 'budgetUsage' | 'categoryBreakdown' | 'categoryChart'
  | 'noExpense' | 'noData' | 'expensesDetail' | 'noActivityRecorded'
  | 'totalLabel' | 'expenseCount'
  // Table headers
  | 'tableActions' | 'tableDates' | 'tableType' | 'tableId'
  // UsersPage create/edit form
  | 'fullNameCreate' | 'emailCreate' | 'phoneCreate' | 'passwordCreate' | 'roleCreate'
  | 'addUser' | 'editUser' | 'chooseRole' | 'nameEmailRequired' | 'passwordRequired'
  | 'userUpdated' | 'userAdded' | 'genericError' | 'modify' | 'add'
  // Nouveaux clés pour les composants feedback et autres
  | 'feedbackType' | 'feedbackTypeLabel' | 'feedbackVoyage' | 'feedbackVoyageOptional'
  | 'feedbackNote' | 'feedbackNoteRequired' | 'feedbackComment' | 'feedbackCommentRequired'
  | 'feedbackPlaceholderBug' | 'feedbackPlaceholderSuggestion' | 'feedbackPlaceholderGeneral'
  | 'feedbackSubmit' | 'feedbackSending' | 'feedbackSuccessTitle' | 'feedbackSuccessMessage'
  | 'feedbackErrorGeneric' | 'feedbackBackToDashboard' | 'feedbackViewResponse'
  | 'feedbackHideResponse' | 'feedbackShowResponse' | 'feedbackStarVeryBad' | 'feedbackStarBad'
  | 'feedbackStarAverage' | 'feedbackStarGood' | 'feedbackStarExcellent'
  | 'feedbackAll' | 'feedbackApplication' | 'feedbackTrip' | 'feedbackBug' | 'feedbackSuggestion'
  | 'feedbackReplied' | 'feedbackPending' | 'feedbackModifyReply' | 'feedbackReplyToThis'
  | 'feedbackCancel' | 'feedbackSend' | 'feedbackNoFeedback' | 'feedbackYourOpinionCounts'
  | 'feedbackGiveOpinion' | 'feedbackModalTitle'
  | 'activityAdd' | 'activityEdit' | 'activityDeleteConfirm' | 'activityName' | 'activityType'
  | 'activityPrice' | 'activityLocation' | 'activityTime' | 'activitySave' | 'activityCancel'
  | 'activityDelete' | 'activityNoActivity' | 'activityAddButton'
  | 'routeMapDays' | 'routeMapItinerary' | 'routeMapActivities' | 'routeMapViewing'
  | 'routeMapGeocoding' | 'routeMapDay' | 'routeMapAllDays'
  | 'chatNewConversation' | 'chatHistory' | 'chatFavorites' | 'chatNoConversation'
  | 'chatSavedMessages' | 'chatRemoveFavorite' | 'chatAddFavorite' | 'chatSave'
  | 'chatSaved' | 'chatInputHint'
  | 'dashboardAiRecommendations' | 'dashboardPersonalized' | 'dashboardRefresh'
  | 'dashboardGenerating' | 'dashboardNoRecommendations' | 'dashboardGenerateRecommendations'
  | 'settingsPreviewTitle' | 'settingsPreviewExample'
  | 'statsFeedbacks' | 'statsTotalFeedbacks' | 'statsAvgAppRating' | 'statsBugsReported'
  | 'statsSuggestions' | 'statsTypeDistribution' | 'statsLatestFeedbacks' | 'statsViewAll'
  | 'statsNoFeedback' | 'statsSeeAll'
  | 'notifSeeResponse' | 'notifBack'
  | 'commonBack' | 'commonRetry';

type Translations = Record<TranslationKey, string>;

export const translations: Record<Language, Translations> = {
  fr: {
    dashboard: 'Dashboard', myTrips: 'Mes Voyages', notifications: 'Notifications',
    profile: 'Profil', aiAssistant: 'Assistant IA', settings: 'Paramètres',
    administration: 'Administration', users: 'Utilisateurs', trips: 'Voyages',
    statistics: 'Statistiques', mainMenu: 'MENU PRINCIPAL', logout: 'Déconnexion',
    newTrip: 'Nouveau Voyage', search: 'Rechercher destinations, voyages...',
    budget: 'Budget', days: 'jours', travelers: 'Voyageurs',
    transport: 'Transport', accommodation: 'Hébergement', itinerary: 'Itinéraire',
    planning: 'Planning', weather: 'Météo', packing: 'Packing',
    flights: 'Vols', hotels: 'Hôtels', expenses: 'Dépenses',
    generate: 'Générer', regenerate: 'Régénérer',
    save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', edit: 'Modifier',
    welcome: 'Bienvenue', language: 'Langue', currency: 'Devise',
    tripsPlanned: 'Voyages Planifiés', completedTrips: 'Voyages Terminés',
    totalBudget: 'Budget Total', totalActivities: 'Activités Totales',
    settingsTitle: 'Paramètres', settingsDesc: 'Personnalisez votre expérience TRIPIZA',
    languageSection: "Langue de l'application", currencySection: "Devise d'affichage",
    currencyNote: 'Les taux de conversion sont indicatifs. Les prix réels peuvent varier.',
    welcomeBack: 'Bon retour', whereNext: 'Où allez-vous ensuite ?',
    recentTrips: 'Voyages Récents', viewAll: 'Voir tout', newTripStart: 'Nouveau Voyage',
    startPlanning: 'Commencer à planifier', budgetOverview: 'Aperçu Budget',
    recentNotifications: 'Notifications Récentes',
    upcoming: 'À venir', completed: 'Terminé', active: 'En cours',
    upcomingCount: 'à venir', spent: 'dépensé', usedPct: '% utilisé',
    acrossTrips: 'Sur tous les voyages', voyagesCompleted: 'Voyages complétés',
    myTripsTitle: 'Mes Voyages', myTripsDesc: 'Gérez tous vos voyages planifiés',
    searchByDest: 'Rechercher par destination...', all: 'Tous',
    adults: 'adultes', children: 'enfants',
    unreadCount: 'non lues', markAllRead: 'Tout marquer comme lu', noNotifications: 'Aucune notification',
    profileTitle: 'Profil', profileDesc: 'Gérez vos informations personnelles et votre sécurité',
    personalInfo: 'Informations personnelles', fullName: 'Nom', email: 'Email',
    phone: 'Téléphone', role: 'Rôle', saveChanges: 'Enregistrer les modifications',
    profileUpdated: 'Profil mis à jour avec succès.',
    changePassword: 'Changer le mot de passe', currentPassword: 'Mot de passe actuel',
    newPassword: 'Nouveau mot de passe', confirmPassword: 'Confirmer le nouveau mot de passe',
    passwordChanged: 'Mot de passe modifié avec succès.',
    passwordError: 'Veuillez saisir votre mot de passe actuel.',
    passwordShort: 'Le nouveau mot de passe doit contenir au moins 4 caractères.',
    passwordWrong: 'Le mot de passe actuel est incorrect.',
    chatSubtitle: 'Assistant de voyage intelligent',
    chatPlaceholder: 'Posez une question sur les destinations, conseils...',
    clearChat: 'Effacer',
    adminDashboard: 'Admin Dashboard', platformOverview: "Vue d'ensemble de la plateforme",
    refresh: 'Actualiser', backToDashboard: 'Retour au dashboard',
    recentUsersTitle: 'Utilisateurs récents', recentTripsTitle: 'Voyages récents',
    noUser: 'Aucun utilisateur', noTrip: 'Aucun voyage',
    userManagement: 'Gestion des Utilisateurs', usersRegistered: 'utilisateur(s) enregistré(s)',
    searchPlaceholder: 'Rechercher...', resetPassword: 'Réinitialiser le mot de passe',
    resetPasswordTitle: 'Réinitialiser le mot de passe', newPasswordLabel: 'Nouveau mot de passe',
    confirmBtn: 'Confirmer', savingLabel: 'Enregistrement...',
    deleteUserConfirm: 'Supprimer cet utilisateur définitivement ?',
    deleteError: 'Erreur lors de la suppression.', loadError: 'Impossible de charger les utilisateurs.',
    resetSuccess: 'Mot de passe réinitialisé avec succès !',
    resetError: 'Erreur lors de la réinitialisation.',
    passwordMinLength: 'Le mot de passe doit contenir au moins 4 caractères.',
    noResultSearch: 'Aucun résultat pour cette recherche.', noUserFound: 'Aucun utilisateur trouvé.',
    tripManagement: 'Gestion des Voyages', tripsRegistered: 'voyage(s) enregistré(s)',
    searchTripsPlaceholder: 'Rechercher destination, user...',
    deleteConfirmTitle: 'Confirmer la suppression',
    deleteIrreversible: 'Ce voyage sera supprimé définitivement. Cette action est irréversible.',
    deleteMultipleConfirm: 'voyage(s) sélectionné(s). Cette action est irréversible.',
    deleteSelection: 'Supprimer la sélection', cancelSelection: 'Annuler',
    selectedLabel: 'voyage(s) sélectionné(s)', noResultTrip: 'Aucun résultat pour cette recherche.',
    noTripFound: 'Aucun voyage trouvé.', deletingLabel: 'Suppression...',
    notifTotal: 'Total', notifUnread: 'Non lues', notifRead: 'Lues',
    markAllAsRead: 'Tout marquer comme lu', noNotifSystem: 'Aucune notification dans le système',
    newBadge: 'Nouveau', userLabel: 'Utilisateur',
    statsTitle: 'Statistiques', statsDesc: "Vue détaillée de l'activité de la plateforme",
    tripAnalysis: 'Analyse des voyages', avgBudgetPerTrip: 'Budget moyen / voyage',
    avgDuration: 'Durée moyenne', popularType: 'Type populaire', favTransport: 'Transport favori',
    typeRepartition: 'Répartition par type de voyage', cumulativeBudget: 'Budget cumulé — tous les voyages',
    allTripsLabel: 'tous les voyages', daysUnit: 'jours', manageLink: 'Gérer →',
    registeredUsers: 'Utilisateurs inscrits', tripsCreated: 'Voyages créés',
    plannedActivities: 'Activités planifiées', sentNotifications: 'Notifications envoyées',
    generatedReco: 'Recommandations générées',
    // Login
    loginWelcome: 'Bon retour !', loginSubtitle: 'Entrez vos identifiants pour continuer votre voyage',
    loginBtn: 'Se connecter', loginPasswordLabel: 'Mot de passe',
    loginEmailPlaceholder: 'vous@exemple.com', loginError: 'Erreur de connexion',
    noAccount: "Pas encore de compte ?", register: "S'inscrire",
    tripsPlannedStat: 'Voyages planifiés', destinationsStat: 'Destinations',
    satisfactionStat: 'Satisfaction', ratingsStat: 'Note app',
    // Register
    registerTitle: 'Créer un compte', registerSubtitle: 'Commencez à planifier vos voyages de rêve',
    registerDesc: 'Commencez dès aujourd\'hui avec des recommandations basées sur l\'IA.',
    createAccountBtn: 'Créer un compte', fullNameLabel: 'Nom complet',
    phoneLabel: 'Téléphone', passwordLabel: 'Mot de passe',
    confirmPasswordLabel: 'Confirmer le mot de passe',
    alreadyAccount: 'Déjà un compte ?', signIn: 'Se connecter',
    passwordMismatch: 'Les mots de passe ne correspondent pas',
    registerError: "Erreur lors de l'inscription", createAccountHero: 'Créez votre compte',
    // Landing
    landingTitle: 'Planifiez votre voyage', landingTitleAccent: "parfait avec l'IA",
    landingDesc: 'Entrez votre destination, budget et préférences. Notre IA crée un itinéraire personnalisé jour par jour avec hôtels, activités et attractions.',
    getStarted: 'Commencer', signInBtn: 'Se connecter',
    landingConnect: 'Connexion', landingRegister: "S'inscrire",
    featureAI: 'Itinéraires IA', featureAIDesc: 'Plans personnalisés générés par IA selon vos préférences',
    featureMap: 'Cartes interactives', featureMapDesc: 'Visualisez toutes les destinations sur une carte interactive',
    featureManage: 'Gérez & Sauvegardez', featureManageDesc: 'Stockez tous vos voyages en un seul endroit',
    navFeatures: 'Fonctionnalités',
    navDestinations: 'Destinations',
    navPricing: 'Tarifs',
    popularDestinations: 'Destinations Populaires',
    popularDestinationsDesc: 'Explorez les plus belles destinations du monde',
    everythingYouNeed: 'Tout ce dont vous avez besoin',
    everythingYouNeedDesc: 'Une plateforme complète pour planifier, gérer et vivre vos voyages.',
    readyToExplore: 'Prêt à explorer le monde ?',
    readyToExploreDesc: 'Rejoignez nous et fait confiance à ODYSIA.',
    startFree: 'Commencer gratuitement',
    footerCopyright: '© 2025 ODYSIA — AI Travel Planner. Tous droits réservés.',
    statsAvgRating: '4.9★',
    statsAvgRatingLabel: 'Note moyenne',
    statsSatisfaction: '98%',
    statsSatisfactionLabel: 'Satisfaction',
    statsDestinations: '+150',
    statsDestinationsLabel: 'Destinations',
    statsTripsPlanned: '+2M',
    statsTripsPlannedLabel: 'Voyages planifiés',
    featureAITitle: 'IA Intelligente',
    featureMapsTitle: 'Cartes Interactives',
    featureMapsDesc: 'Visualisez votre voyage sur des cartes dynamiques avec toutes vos étapes.',
    featurePlanningTitle: 'Planning Complet',
    featurePlanningDesc: 'Gérez budgets, activités, hôtels et vols au même endroit.',
    featureRecommendationsTitle: 'Recommandations IA',
    featureRecommendationsDesc: 'Des suggestions personnalisées basées sur vos voyages précédents.',
    featureSecurityTitle: 'Sécurité & Confiance',
    featureSecurityDesc: 'Vos données voyagent en toute sécurité avec un chiffrement de bout en bout.',
    featureWorldwideTitle: 'Destinations Mondiales',
    featureWorldwideDesc: 'Explorez 150+ destinations avec des recommandations locales exclusives.',
    // VoyageForm
    back: 'Retour', stepOf: 'sur', stepInfo: 'Informations', stepTransport: 'Transport',
    stepAccom: 'Hébergement', stepStyle: 'Style', stepPrefs: 'Préférences',
    editTrip: 'Modifier le Voyage', newTripTitle: 'Nouveau Voyage',
    from: 'De (Origine)', to: 'À (Destination)',
    startDate: 'Date début', endDate: 'Date fin',
    adultsLabel: 'Adultes', childrenLabel: 'Enfants', totalBudget2: 'Budget total ($)',
    transportPlane: 'Avion', transportPlaneDesc: 'Plus rapide, idéal pour les longues distances',
    transportTrain: 'Train', transportTrainDesc: 'Économique & panoramique',
    transportCar: 'Voiture personnelle', transportCarDesc: 'Votre propre véhicule, flexibilité totale',
    transportCarNote: '🚗 Votre propre véhicule',
    trainMoroccoTitle: 'Réservation de train au Maroc',
    trainMoroccoDesc: "La gestion des billets de train n'est pas intégrée dans TRIPIZA. Réservez directement sur le site officiel de l'ONCF :",
    trainOtherDesc: "La réservation de billets de train n'est pas intégrée dans TRIPIZA. Pensez à réserver vos billets sur le site officiel de la compagnie ferroviaire de votre destination.",
    selectTransportErr: 'Veuillez sélectionner un moyen de transport pour continuer.',
    selectAccomErr: 'Veuillez sélectionner un hébergement pour continuer.',
    selectStyleErr: 'Veuillez sélectionner un style et un type de voyage pour continuer.',
    selectPrefErr: 'Sélectionnez au moins une préférence pour continuer.',
    accomHotel: 'Hôtel', accomHotelDesc: 'Confort avec services',
    accomHomestay: 'Homestay', accomHomestayDesc: 'Expérience locale',
    accomHostel: 'Auberge', accomHostelDesc: 'Social & économique',
    accomCamping: 'Camping', accomCampingDesc: 'Nature & aventure',
    styleLuxury: 'Luxe', styleLuxuryDesc: 'Premium',
    styleComfort: 'Confort', styleComfortDesc: 'Haut de gamme',
    styleModerate: 'Modéré', styleModerateDesc: 'Équilibré',
    styleBudget: 'Budget', styleBudgetDesc: 'Économique',
    typeRomantic: 'Romantique', typeRomanticDesc: 'Dîners aux chandelles, vues',
    typeAdventure: 'Aventure', typeAdventureDesc: 'Trekking, sports, nature',
    typeFamily: 'Famille', typeFamilyDesc: 'Activités enfants, sécurisé',
    typeRelaxed: 'Détente', typeRelaxedDesc: 'Spa, plages, tranquillité',
    travelStyleLabel: 'Style de voyage', tripTypeLabel: 'Type de voyage',
    prefsLabel: 'Préférences', prefsNote: '(sélectionnez au moins une)',
    previous: 'Précédent', next: 'Suivant',
    createTrip: 'Créer le voyage', saveChangesBtn: 'Enregistrer les modifications',
    loadTripError: 'Impossible de charger le voyage.',
    createError: 'Erreur lors de la création', editError: 'Erreur lors de la modification',
    // Hotels
    hotelsTitle: "Recherche d'Hôtels", hotelsDesc: 'Trouvez les meilleurs hébergements pour votre séjour',
    cityLabel: 'Ville', arrivalLabel: 'Arrivée', departLabel: 'Départ',
    searchBtn: 'Rechercher', noHotelFound: 'Aucun hôtel trouvé',
    noHotelDesc: "Essayez avec d'autres dates ou villes",
    viewDetails: 'Voir détails', perPerson: 'par personne',
    // Flights
    flightsTitle: 'Recherche de Vols', flightsDesc: 'Trouvez les meilleurs vols pour votre destination',
    originLabel: 'Origine', destLabel: 'Destination',
    departureDateLabel: 'Départ', returnDateLabel: 'Retour (optionnel)',
    noFlightFound: 'Aucun vol trouvé', noFlightDesc: "Essayez avec d'autres dates ou destinations",
    direct: 'Direct', stops: 'escale(s)', mealsIncluded: 'Repas inclus',
    // FeedbackPage
    feedbacksTitle: 'Feedbacks utilisateurs', feedbacksDesc: 'Consultez et analysez les retours de vos utilisateurs',
    backToDashboardBtn: 'Tableau de bord',
    // MesFeedbacks
    myFeedbacksTitle: 'Mes Feedbacks', myFeedbacksDesc: "Suivez vos retours et les réponses de l'équipe",
    replied: 'répondu', pending: 'en attente',
    noFeedbackYet: "Vous n'avez encore soumis aucun feedback.",
    backToDashboard2: 'Retour au tableau de bord',
    responseLabel: 'Réponse admin', hideResponse: 'Masquer', showResponse: 'Voir réponse',
    // VoyageDetail
    tabOverview: 'Aperçu', tabPlanning: 'Planning', tabWeather: 'Météo', tabPacking: 'Packing',
    tabItinerary: 'Itinéraire', tabFlights: 'Vols', tabHotels: 'Hôtels', tabExpenses: 'Dépenses',
    budgetUsed: 'Budget utilisé', tripNotFound: 'Voyage introuvable', tripNotFoundDesc: "Ce voyage n'existe pas ou a été supprimé",
    durationLabel: 'Durée', travelersLabel: 'Voyageurs', budgetLabel: 'Budget', transportLabel: 'Transport',
    tripDetailsTitle: 'Détails du voyage', departureLabel: 'Départ', destinationLabel: 'Destination',
    accommodationLabel: 'Hébergement', styleLabel: 'Style', typeLabel: 'Type',
    activitiesSummary: 'Résumé des activités', noActivityPlanned: 'Aucune activité planifiée', more: 'autres',
    dailyPlanning: 'Planning journalier', noPlanningDesc: 'Générez un itinéraire IA pour créer le planning automatiquement', noPlanning: 'Aucun planning',
    allDays: 'Tous les jours', day: 'Jour', mapTitle: "Carte de l'itinéraire", activities: 'activité(s)',
    weatherRefresh: 'Rafraîchir', noWeatherDesc: 'Générez les prévisions météo pour votre destination', noWeather: 'Pas de données météo', generateWeather: 'Générer météo', advice: 'Conseil',
    packingList: 'Packing List', noPackingDesc: "Générez votre packing list intelligente avec l'IA", noPacking: 'Liste vide', generatePacking: 'Générer IA', generateIA: 'Générer IA',
    aiItinerary: 'Itinéraire IA', noItineraryDesc: 'Générez un itinéraire personnalisé avec notre IA', noItinerary: 'Aucun itinéraire',
    generating: 'Génération...', generateBtn: 'Générer', regenerateBtn: 'Régénérer',
    prefilledInfo: 'Ces informations sont pré-remplies depuis votre voyage',
    passengersLabel: 'Passagers :', searchFlights: 'Rechercher les vols', searchHotels: 'Rechercher les hôtels', returnLabel: 'Retour',
    expensesTab: 'Suivi des dépenses', expensesDesc: 'Vue détaillée des dépenses par catégorie', viewExpenses: 'Voir les dépenses',
    noFlightAlt: 'Essayez avec un nombre de passagers différent', noHotelAlt: "Essayez avec un autre nombre d'adultes", priceNA: 'Prix N/A',
    modifyBtn: 'Modifier', expensesBtn: 'Dépenses', generatingLabel: 'Génération en cours...',
    // DepensesPage
    expensesTitle: 'Suivi des Dépenses', totalBudgetLabel: 'Budget Total', spentLabel: 'Dépensé', remainingLabel: 'Restant',
    budgetUsage: 'Utilisation du budget', categoryBreakdown: 'Répartition par catégorie', categoryChart: 'Graphique par catégorie',
    noExpense: 'Aucune dépense', noData: 'Aucune donnée', expensesDetail: 'Détail des dépenses (activités)', noActivityRecorded: 'Aucune activité enregistrée',
    totalLabel: 'Total', expenseCount: 'dépenses',
    tableActions: 'Actions', tableDates: 'Dates', tableType: 'Type', tableId: 'ID',
    fullNameCreate: 'Nom complet', emailCreate: 'Email', phoneCreate: 'Téléphone', passwordCreate: 'Mot de passe', roleCreate: 'Rôle',
    addUser: 'Ajouter un utilisateur', editUser: "Modifier l'utilisateur", chooseRole: 'Choisir un rôle',
    nameEmailRequired: "Le nom et l'email sont obligatoires.",
    passwordRequired: 'Le mot de passe est obligatoire pour un nouvel utilisateur.',
    userUpdated: 'Utilisateur modifié avec succès.', userAdded: 'Utilisateur ajouté avec succès.',
    genericError: 'Une erreur est survenue. Veuillez réessayer.',
    modify: 'Modifier', add: 'Ajouter',
    // Nouveaux
    feedbackType: 'Type de feedback', feedbackTypeLabel: 'Type', feedbackVoyage: 'Voyage concerné',
    feedbackVoyageOptional: '(facultatif)', feedbackNote: 'Note', feedbackNoteRequired: '* obligatoire',
    feedbackComment: 'Commentaire', feedbackCommentRequired: '* obligatoire',
    feedbackPlaceholderBug: 'Décrivez le bug : étapes pour le reproduire, ce que vous avez observé…',
    feedbackPlaceholderSuggestion: 'Décrivez votre idée d\'amélioration…',
    feedbackPlaceholderGeneral: 'Partagez votre expérience…',
    feedbackSubmit: 'Envoyer mon avis', feedbackSending: 'Envoi en cours…',
    feedbackSuccessTitle: 'Merci pour votre avis !', feedbackSuccessMessage: 'Votre feedback a bien été envoyé.',
    feedbackErrorGeneric: 'Une erreur est survenue. Réessayez.',
    feedbackBackToDashboard: 'Retour au tableau de bord', feedbackViewResponse: 'Voir la réponse dans mes feedbacks',
    feedbackHideResponse: 'Masquer', feedbackShowResponse: 'Voir réponse',
    feedbackStarVeryBad: 'Très mauvais', feedbackStarBad: 'Mauvais', feedbackStarAverage: 'Moyen',
    feedbackStarGood: 'Bien', feedbackStarExcellent: 'Excellent',
    feedbackAll: 'Tous', feedbackApplication: 'Application', feedbackTrip: 'Voyage',
    feedbackBug: 'Bug', feedbackSuggestion: 'Suggestion',
    feedbackReplied: 'Répondu', feedbackPending: 'En attente',
    feedbackModifyReply: 'Modifier la réponse', feedbackReplyToThis: 'Répondre à cet avis',
    feedbackCancel: 'Annuler', feedbackSend: 'Envoyer',
    feedbackNoFeedback: 'Aucun feedback', feedbackYourOpinionCounts: 'Votre avis compte',
    feedbackGiveOpinion: 'Donner votre avis', feedbackModalTitle: 'Formulaire de feedback',
    activityAdd: 'Ajouter une activité', activityEdit: "Modifier l'activité",
    activityDeleteConfirm: 'Supprimer l\'activité ?', activityName: 'Nom', activityType: 'Type',
    activityPrice: 'Prix (MAD)', activityLocation: 'Lieu', activityTime: 'Heure',
    activitySave: 'Enregistrer', activityCancel: 'Annuler', activityDelete: 'Supprimer',
    activityNoActivity: 'Aucune activité pour ce jour — ajoutez-en une !', activityAddButton: 'Ajouter une activité',
    routeMapDays: 'Jours', routeMapItinerary: 'Itinéraire', routeMapActivities: 'activité(s)',
    routeMapViewing: 'Affichage', routeMapGeocoding: 'Géolocalisation des activités…',
    routeMapDay: 'Jour', routeMapAllDays: 'Tous les jours',
    chatNewConversation: 'Nouvelle conversation', chatHistory: 'Historique', chatFavorites: 'Favoris',
    chatNoConversation: 'Aucune conversation', chatSavedMessages: 'Messages sauvegardés',
    chatRemoveFavorite: 'Retirer des favoris', chatAddFavorite: 'Ajouter aux favoris',
    chatSave: 'Sauvegarder', chatSaved: 'Sauvegardé', chatInputHint: 'Entrée pour envoyer · Sauvegardez les réponses avec le bouton 🔖',
    dashboardAiRecommendations: 'Recommandations IA', dashboardPersonalized: 'Personnalisées',
    dashboardRefresh: 'Actualiser', dashboardGenerating: 'Génération...',
    dashboardNoRecommendations: 'Pas encore de recommandations', dashboardGenerateRecommendations: 'Générer mes recommandations',
    settingsPreviewTitle: 'Aperçu des paramètres actifs', settingsPreviewExample: 'Exemple :',
    statsFeedbacks: 'Feedbacks utilisateurs', statsTotalFeedbacks: 'Total feedbacks',
    statsAvgAppRating: 'Note moy. Application', statsBugsReported: 'Bugs signalés',
    statsSuggestions: 'Suggestions', statsTypeDistribution: 'Répartition par type',
    statsLatestFeedbacks: 'Derniers feedbacks', statsViewAll: 'Voir tout',
    statsNoFeedback: 'Aucun feedback', statsSeeAll: 'Tous',
    notifSeeResponse: 'Voir la réponse dans mes feedbacks', notifBack: 'Retour',
    commonBack: 'Retour', commonRetry: 'Réessayer',
  },
  en: {
    dashboard: 'Dashboard', myTrips: 'My Trips', notifications: 'Notifications',
    profile: 'Profile', aiAssistant: 'AI Assistant', settings: 'Settings',
    administration: 'Administration', users: 'Users', trips: 'Trips',
    statistics: 'Statistics', mainMenu: 'MAIN MENU', logout: 'Logout',
    newTrip: 'New Trip', search: 'Search destinations, trips...',
    budget: 'Budget', days: 'days', travelers: 'Travelers',
    transport: 'Transport', accommodation: 'Accommodation', itinerary: 'Itinerary',
    planning: 'Planning', weather: 'Weather', packing: 'Packing',
    flights: 'Flights', hotels: 'Hotels', expenses: 'Expenses',
    generate: 'Generate', regenerate: 'Regenerate',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit',
    welcome: 'Welcome', language: 'Language', currency: 'Currency',
    tripsPlanned: 'Trips Planned', completedTrips: 'Completed Trips',
    totalBudget: 'Total Budget', totalActivities: 'Total Activities',
    settingsTitle: 'Settings', settingsDesc: 'Customize your TRIPIZA experience',
    languageSection: 'Application language', currencySection: 'Display currency',
    currencyNote: 'Conversion rates are indicative. Actual prices may vary.',
    welcomeBack: 'Welcome back', whereNext: 'Where are you headed next?',
    recentTrips: 'Recent Trips', viewAll: 'View all', newTripStart: 'New Trip',
    startPlanning: 'Start planning', budgetOverview: 'Budget Overview',
    recentNotifications: 'Recent Notifications',
    upcoming: 'Upcoming', completed: 'Completed', active: 'Active',
    upcomingCount: 'upcoming', spent: 'spent', usedPct: '% used',
    acrossTrips: 'Across all trips', voyagesCompleted: 'Trips completed',
    myTripsTitle: 'My Trips', myTripsDesc: 'Manage all your planned trips',
    searchByDest: 'Search by destination...', all: 'All',
    adults: 'adults', children: 'children',
    unreadCount: 'unread', markAllRead: 'Mark all as read', noNotifications: 'No notifications',
    profileTitle: 'Profile', profileDesc: 'Manage your personal information and security',
    personalInfo: 'Personal information', fullName: 'Name', email: 'Email',
    phone: 'Phone', role: 'Role', saveChanges: 'Save changes',
    profileUpdated: 'Profile updated successfully.',
    changePassword: 'Change password', currentPassword: 'Current password',
    newPassword: 'New password', confirmPassword: 'Confirm new password',
    passwordChanged: 'Password changed successfully.',
    passwordError: 'Please enter your current password.',
    passwordShort: 'New password must be at least 4 characters.',
    passwordWrong: 'Current password is incorrect.',
    chatSubtitle: 'Intelligent travel assistant',
    chatPlaceholder: 'Ask about destinations, tips, itineraries...',
    clearChat: 'Clear',
    adminDashboard: 'Admin Dashboard', platformOverview: 'Platform overview',
    refresh: 'Refresh', backToDashboard: 'Back to dashboard',
    recentUsersTitle: 'Recent users', recentTripsTitle: 'Recent trips',
    noUser: 'No user', noTrip: 'No trip',
    userManagement: 'User Management', usersRegistered: 'registered user(s)',
    searchPlaceholder: 'Search...', resetPassword: 'Reset password',
    resetPasswordTitle: 'Reset password', newPasswordLabel: 'New password',
    confirmBtn: 'Confirm', savingLabel: 'Saving...',
    deleteUserConfirm: 'Permanently delete this user?',
    deleteError: 'Error during deletion.', loadError: 'Unable to load users.',
    resetSuccess: 'Password reset successfully!',
    resetError: 'Error during reset.',
    passwordMinLength: 'Password must be at least 4 characters.',
    noResultSearch: 'No results for this search.', noUserFound: 'No user found.',
    tripManagement: 'Trip Management', tripsRegistered: 'registered trip(s)',
    searchTripsPlaceholder: 'Search destination, user...',
    deleteConfirmTitle: 'Confirm deletion',
    deleteIrreversible: 'This trip will be permanently deleted. This action is irreversible.',
    deleteMultipleConfirm: 'selected trip(s). This action is irreversible.',
    deleteSelection: 'Delete selection', cancelSelection: 'Cancel',
    selectedLabel: 'selected trip(s)', noResultTrip: 'No results for this search.',
    noTripFound: 'No trip found.', deletingLabel: 'Deleting...',
    notifTotal: 'Total', notifUnread: 'Unread', notifRead: 'Read',
    markAllAsRead: 'Mark all as read', noNotifSystem: 'No notifications in the system',
    newBadge: 'New', userLabel: 'User',
    statsTitle: 'Statistics', statsDesc: 'Detailed view of platform activity',
    tripAnalysis: 'Trip analysis', avgBudgetPerTrip: 'Average budget / trip',
    avgDuration: 'Average duration', popularType: 'Popular type', favTransport: 'Favourite transport',
    typeRepartition: 'Distribution by trip type', cumulativeBudget: 'Cumulative budget — all trips',
    allTripsLabel: 'all trips', daysUnit: 'days', manageLink: 'Manage →',
    registeredUsers: 'Registered users', tripsCreated: 'Trips created',
    plannedActivities: 'Planned activities', sentNotifications: 'Sent notifications',
    generatedReco: 'Generated recommendations',
    // Login
    loginWelcome: 'Welcome back!', loginSubtitle: 'Enter your details to continue your journey',
    loginBtn: 'Sign In', loginPasswordLabel: 'Password',
    loginEmailPlaceholder: 'you@example.com', loginError: 'Login error',
    noAccount: 'No account yet?', register: 'Sign Up',
    tripsPlannedStat: 'Trips Planned', destinationsStat: 'Destinations',
    satisfactionStat: 'Satisfaction', ratingsStat: 'App Rating',
    // Register
    registerTitle: 'Create account', registerSubtitle: 'Start planning your dream trips today',
    registerDesc: 'Start planning your dream trips today with AI-powered recommendations.',
    createAccountBtn: 'Create Account', fullNameLabel: 'Full Name',
    phoneLabel: 'Phone', passwordLabel: 'Password',
    confirmPasswordLabel: 'Confirm Password',
    alreadyAccount: 'Already have an account?', signIn: 'Sign In',
    passwordMismatch: 'Passwords do not match',
    registerError: 'Error during registration', createAccountHero: 'Create your account',
    // Landing
    landingTitle: 'Plan your perfect', landingTitleAccent: 'journey with AI',
    landingDesc: 'Enter your destination, budget and preferences. Our AI creates a personalized day-by-day itinerary with hotels, activities and attractions.',
    getStarted: 'Get Started', signInBtn: 'Sign In',
    landingConnect: 'Sign In', landingRegister: 'Sign Up',
    featureAI: 'AI Itineraries', featureAIDesc: 'Personalized plans generated by AI based on your preferences',
    featureMap: 'Interactive Maps', featureMapDesc: 'Visualize all your destinations on an interactive map',
    featureManage: 'Manage & Save', featureManageDesc: 'Store all your trips in one place',
    navFeatures: 'Features',
    navDestinations: 'Destinations',
    navPricing: 'Pricing',
    popularDestinations: 'Popular Destinations',
    popularDestinationsDesc: 'Explore the most beautiful destinations in the world',
    everythingYouNeed: 'Everything you need',
    everythingYouNeedDesc: 'A complete platform to plan, manage and live your travels.',
    readyToExplore: 'Ready to explore the world?',
    readyToExploreDesc: 'Join us and trust ODYSIA.',
    startFree: 'Start free',
    footerCopyright: '© 2025 ODYSIA — AI Travel Planner. All rights reserved.',
    statsAvgRating: '4.9★',
    statsAvgRatingLabel: 'Average rating',
    statsSatisfaction: '98%',
    statsSatisfactionLabel: 'Satisfaction',
    statsDestinations: '+150',
    statsDestinationsLabel: 'Destinations',
    statsTripsPlanned: '+2M',
    statsTripsPlannedLabel: 'Trips planned',
    featureAITitle: 'Smart AI',
    featureMapsTitle: 'Interactive Maps',
    featureMapsDesc: 'Visualize your trip on dynamic maps with all your steps.',
    featurePlanningTitle: 'Complete Planning',
    featurePlanningDesc: 'Manage budgets, activities, hotels and flights in one place.',
    featureRecommendationsTitle: 'AI Recommendations',
    featureRecommendationsDesc: 'Personalized suggestions based on your past travels.',
    featureSecurityTitle: 'Security & Trust',
    featureSecurityDesc: 'Your data travels safely with end-to-end encryption.',
    featureWorldwideTitle: 'Worldwide Destinations',
    featureWorldwideDesc: 'Explore 150+ destinations with exclusive local recommendations.',
    // VoyageForm
    back: 'Back', stepOf: 'of', stepInfo: 'Information', stepTransport: 'Transport',
    stepAccom: 'Accommodation', stepStyle: 'Style', stepPrefs: 'Preferences',
    editTrip: 'Edit Trip', newTripTitle: 'New Trip',
    from: 'From (Origin)', to: 'To (Destination)',
    startDate: 'Start date', endDate: 'End date',
    adultsLabel: 'Adults', childrenLabel: 'Children', totalBudget2: 'Total budget ($)',
    transportPlane: 'Plane', transportPlaneDesc: 'Fastest, ideal for long distances',
    transportTrain: 'Train', transportTrainDesc: 'Economical & scenic',
    transportCar: 'Personal car', transportCarDesc: 'Your own vehicle, total flexibility',
    transportCarNote: '🚗 Your own vehicle',
    trainMoroccoTitle: 'Train booking in Morocco',
    trainMoroccoDesc: 'Train ticket management is not integrated in TRIPIZA. Book directly on the official ONCF website:',
    trainOtherDesc: 'Train ticket booking is not integrated in TRIPIZA. Remember to book your tickets on the official railway website for your destination.',
    selectTransportErr: 'Please select a transport method to continue.',
    selectAccomErr: 'Please select an accommodation to continue.',
    selectStyleErr: 'Please select a travel style and trip type to continue.',
    selectPrefErr: 'Select at least one preference to continue.',
    accomHotel: 'Hotel', accomHotelDesc: 'Comfort with services',
    accomHomestay: 'Homestay', accomHomestayDesc: 'Local experience',
    accomHostel: 'Hostel', accomHostelDesc: 'Social & affordable',
    accomCamping: 'Camping', accomCampingDesc: 'Nature & adventure',
    styleLuxury: 'Luxury', styleLuxuryDesc: 'Premium',
    styleComfort: 'Comfort', styleComfortDesc: 'Upscale',
    styleModerate: 'Moderate', styleModerateDesc: 'Balanced',
    styleBudget: 'Budget', styleBudgetDesc: 'Economical',
    typeRomantic: 'Romantic', typeRomanticDesc: 'Candlelit dinners, views',
    typeAdventure: 'Adventure', typeAdventureDesc: 'Trekking, sports, nature',
    typeFamily: 'Family', typeFamilyDesc: 'Kids activities, safe',
    typeRelaxed: 'Relaxed', typeRelaxedDesc: 'Spa, beaches, tranquility',
    travelStyleLabel: 'Travel style', tripTypeLabel: 'Trip type',
    prefsLabel: 'Preferences', prefsNote: '(select at least one)',
    previous: 'Previous', next: 'Next',
    createTrip: 'Create trip', saveChangesBtn: 'Save changes',
    loadTripError: 'Unable to load trip.',
    createError: 'Error creating trip', editError: 'Error updating trip',
    // Hotels
    hotelsTitle: 'Hotel Search', hotelsDesc: 'Find the best accommodations for your stay',
    cityLabel: 'City', arrivalLabel: 'Check-in', departLabel: 'Check-out',
    searchBtn: 'Search', noHotelFound: 'No hotel found',
    noHotelDesc: 'Try with different dates or cities',
    viewDetails: 'View details', perPerson: 'per person',
    // Flights
    flightsTitle: 'Flight Search', flightsDesc: 'Find the best flights for your destination',
    originLabel: 'Origin', destLabel: 'Destination',
    departureDateLabel: 'Departure', returnDateLabel: 'Return (optional)',
    noFlightFound: 'No flight found', noFlightDesc: 'Try with different dates or destinations',
    direct: 'Direct', stops: 'stop(s)', mealsIncluded: 'Meals included',
    // FeedbackPage
    feedbacksTitle: 'User Feedbacks', feedbacksDesc: 'Review and analyze feedback from your users',
    backToDashboardBtn: 'Dashboard',
    // MesFeedbacks
    myFeedbacksTitle: 'My Feedbacks', myFeedbacksDesc: 'Track your feedback and team responses',
    replied: 'replied', pending: 'pending',
    noFeedbackYet: 'You have not submitted any feedback yet.',
    backToDashboard2: 'Back to dashboard',
    responseLabel: 'Admin response', hideResponse: 'Hide', showResponse: 'View response',
    // VoyageDetail
    tabOverview: 'Overview', tabPlanning: 'Planning', tabWeather: 'Weather', tabPacking: 'Packing',
    tabItinerary: 'Itinerary', tabFlights: 'Flights', tabHotels: 'Hotels', tabExpenses: 'Expenses',
    budgetUsed: 'Budget used', tripNotFound: 'Trip not found', tripNotFoundDesc: 'This trip does not exist or has been deleted',
    durationLabel: 'Duration', travelersLabel: 'Travelers', budgetLabel: 'Budget', transportLabel: 'Transport',
    tripDetailsTitle: 'Trip details', departureLabel: 'Departure', destinationLabel: 'Destination',
    accommodationLabel: 'Accommodation', styleLabel: 'Style', typeLabel: 'Type',
    activitiesSummary: 'Activities summary', noActivityPlanned: 'No activity planned', more: 'more',
    dailyPlanning: 'Daily planning', noPlanningDesc: 'Generate an AI itinerary to create the planning automatically', noPlanning: 'No planning',
    allDays: 'All days', day: 'Day', mapTitle: 'Itinerary map', activities: 'activity(ies)',
    weatherRefresh: 'Refresh', noWeatherDesc: 'Generate weather forecasts for your destination', noWeather: 'No weather data', generateWeather: 'Generate weather', advice: 'Tip',
    packingList: 'Packing List', noPackingDesc: 'Generate your smart packing list with AI', noPacking: 'Empty list', generatePacking: 'Generate AI', generateIA: 'Generate AI',
    aiItinerary: 'AI Itinerary', noItineraryDesc: 'Generate a personalized itinerary with our AI', noItinerary: 'No itinerary',
    generating: 'Generating...', generateBtn: 'Generate', regenerateBtn: 'Regenerate',
    prefilledInfo: 'This information is pre-filled from your trip',
    passengersLabel: 'Passengers:', searchFlights: 'Search flights', searchHotels: 'Search hotels', returnLabel: 'Return',
    expensesTab: 'Expense tracker', expensesDesc: 'Detailed view of expenses by category', viewExpenses: 'View expenses',
    noFlightAlt: 'Try with a different number of passengers', noHotelAlt: 'Try with a different number of adults', priceNA: 'Price N/A',
    modifyBtn: 'Edit', expensesBtn: 'Expenses', generatingLabel: 'Generating...',
    // DepensesPage
    expensesTitle: 'Expense Tracker', totalBudgetLabel: 'Total Budget', spentLabel: 'Spent', remainingLabel: 'Remaining',
    budgetUsage: 'Budget usage', categoryBreakdown: 'Category breakdown', categoryChart: 'Category chart',
    noExpense: 'No expense', noData: 'No data', expensesDetail: 'Expense details (activities)', noActivityRecorded: 'No activity recorded',
    totalLabel: 'Total', expenseCount: 'expenses',
    tableActions: 'Actions', tableDates: 'Dates', tableType: 'Type', tableId: 'ID',
    fullNameCreate: 'Full Name', emailCreate: 'Email', phoneCreate: 'Phone', passwordCreate: 'Password', roleCreate: 'Role',
    addUser: 'Add user', editUser: 'Edit user', chooseRole: 'Choose a role',
    nameEmailRequired: 'Name and email are required.',
    passwordRequired: 'Password is required for a new user.',
    userUpdated: 'User updated successfully.', userAdded: 'User added successfully.',
    genericError: 'An error occurred. Please try again.',
    modify: 'Update', add: 'Add',
    // New
    feedbackType: 'Feedback type', feedbackTypeLabel: 'Type', feedbackVoyage: 'Related trip',
    feedbackVoyageOptional: '(optional)', feedbackNote: 'Rating', feedbackNoteRequired: '* required',
    feedbackComment: 'Comment', feedbackCommentRequired: '* required',
    feedbackPlaceholderBug: 'Describe the bug: steps to reproduce, what you observed...',
    feedbackPlaceholderSuggestion: 'Describe your improvement idea...',
    feedbackPlaceholderGeneral: 'Share your experience...',
    feedbackSubmit: 'Submit feedback', feedbackSending: 'Sending...',
    feedbackSuccessTitle: 'Thank you for your feedback!', feedbackSuccessMessage: 'Your feedback has been sent.',
    feedbackErrorGeneric: 'An error occurred. Please try again.',
    feedbackBackToDashboard: 'Back to dashboard', feedbackViewResponse: 'See response in my feedbacks',
    feedbackHideResponse: 'Hide', feedbackShowResponse: 'Show response',
    feedbackStarVeryBad: 'Very bad', feedbackStarBad: 'Bad', feedbackStarAverage: 'Average',
    feedbackStarGood: 'Good', feedbackStarExcellent: 'Excellent',
    feedbackAll: 'All', feedbackApplication: 'Application', feedbackTrip: 'Trip',
    feedbackBug: 'Bug', feedbackSuggestion: 'Suggestion',
    feedbackReplied: 'Replied', feedbackPending: 'Pending',
    feedbackModifyReply: 'Edit reply', feedbackReplyToThis: 'Reply to this feedback',
    feedbackCancel: 'Cancel', feedbackSend: 'Send',
    feedbackNoFeedback: 'No feedback', feedbackYourOpinionCounts: 'Your opinion matters',
    feedbackGiveOpinion: 'Give your opinion', feedbackModalTitle: 'Feedback form',
    activityAdd: 'Add activity', activityEdit: 'Edit activity',
    activityDeleteConfirm: 'Delete activity?', activityName: 'Name', activityType: 'Type',
    activityPrice: 'Price (MAD)', activityLocation: 'Location', activityTime: 'Time',
    activitySave: 'Save', activityCancel: 'Cancel', activityDelete: 'Delete',
    activityNoActivity: 'No activities for this day — add one!', activityAddButton: 'Add an activity',
    routeMapDays: 'Days', routeMapItinerary: 'Itinerary', routeMapActivities: 'activity(ies)',
    routeMapViewing: 'Viewing', routeMapGeocoding: 'Geolocating activities…',
    routeMapDay: 'Day', routeMapAllDays: 'All days',
    chatNewConversation: 'New conversation', chatHistory: 'History', chatFavorites: 'Favorites',
    chatNoConversation: 'No conversations', chatSavedMessages: 'Saved messages',
    chatRemoveFavorite: 'Remove from favorites', chatAddFavorite: 'Add to favorites',
    chatSave: 'Save', chatSaved: 'Saved', chatInputHint: 'Enter to send · Save responses with 🔖',
    dashboardAiRecommendations: 'AI Recommendations', dashboardPersonalized: 'Personalized',
    dashboardRefresh: 'Refresh', dashboardGenerating: 'Generating...',
    dashboardNoRecommendations: 'No recommendations yet', dashboardGenerateRecommendations: 'Generate my recommendations',
    settingsPreviewTitle: 'Active settings preview', settingsPreviewExample: 'Example:',
    statsFeedbacks: 'User Feedbacks', statsTotalFeedbacks: 'Total feedbacks',
    statsAvgAppRating: 'Avg App Rating', statsBugsReported: 'Bugs reported',
    statsSuggestions: 'Suggestions', statsTypeDistribution: 'Type distribution',
    statsLatestFeedbacks: 'Latest feedbacks', statsViewAll: 'View all',
    statsNoFeedback: 'No feedback', statsSeeAll: 'All',
    notifSeeResponse: 'See response in my feedbacks', notifBack: 'Back',
    commonBack: 'Back', commonRetry: 'Retry',
  },
  ar: {
    dashboard: 'لوحة القيادة', myTrips: 'رحلاتي', notifications: 'الإشعارات',
    profile: 'الملف الشخصي', aiAssistant: 'المساعد الذكي', settings: 'الإعدادات',
    administration: 'الإدارة', users: 'المستخدمون', trips: 'الرحلات',
    statistics: 'الإحصائيات', mainMenu: 'القائمة الرئيسية', logout: 'تسجيل الخروج',
    newTrip: 'رحلة جديدة', search: 'ابحث عن وجهات، رحلات...',
    budget: 'الميزانية', days: 'أيام', travelers: 'المسافرون',
    transport: 'النقل', accommodation: 'الإقامة', itinerary: 'خط السير',
    planning: 'التخطيط', weather: 'الطقس', packing: 'حقيبة السفر',
    flights: 'الرحلات الجوية', hotels: 'الفنادق', expenses: 'المصروفات',
    generate: 'توليد', regenerate: 'إعادة توليد',
    save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل',
    welcome: 'مرحباً', language: 'اللغة', currency: 'العملة',
    tripsPlanned: 'الرحلات المخططة', completedTrips: 'الرحلات المنجزة',
    totalBudget: 'الميزانية الإجمالية', totalActivities: 'إجمالي الأنشطة',
    settingsTitle: 'الإعدادات', settingsDesc: 'خصّص تجربتك في TRIPIZA',
    languageSection: 'لغة التطبيق', currencySection: 'عملة العرض',
    currencyNote: 'أسعار الصرف استرشادية. قد تختلف الأسعار الفعلية.',
    welcomeBack: 'مرحباً بعودتك،', whereNext: 'إلى أين ستتجه قريباً؟',
    recentTrips: 'الرحلات الأخيرة', viewAll: 'عرض الكل', newTripStart: 'رحلة جديدة',
    startPlanning: 'ابدأ التخطيط', budgetOverview: 'نظرة على الميزانية',
    recentNotifications: 'الإشعارات الأخيرة',
    upcoming: 'قادمة', completed: 'منتهية', active: 'جارية',
    upcomingCount: 'قادمة', spent: 'مُنفق', usedPct: '% مستخدم',
    acrossTrips: 'عبر جميع الرحلات', voyagesCompleted: 'رحلات مكتملة',
    myTripsTitle: 'رحلاتي', myTripsDesc: 'إدارة جميع رحلاتك المخططة',
    searchByDest: 'البحث حسب الوجهة...', all: 'الكل',
    adults: 'بالغين', children: 'أطفال',
    unreadCount: 'غير مقروءة', markAllRead: 'تحديد الكل كمقروء', noNotifications: 'لا توجد إشعارات',
    profileTitle: 'الملف الشخصي', profileDesc: 'إدارة معلوماتك الشخصية وأمانك',
    personalInfo: 'المعلومات الشخصية', fullName: 'الاسم', email: 'البريد الإلكتروني',
    phone: 'الهاتف', role: 'الدور', saveChanges: 'حفظ التغييرات',
    profileUpdated: 'تم تحديث الملف الشخصي بنجاح.',
    changePassword: 'تغيير كلمة المرور', currentPassword: 'كلمة المرور الحالية',
    newPassword: 'كلمة المرور الجديدة', confirmPassword: 'تأكيد كلمة المرور الجديدة',
    passwordChanged: 'تم تغيير كلمة المرور بنجاح.',
    passwordError: 'يرجى إدخال كلمة المرور الحالية.',
    passwordShort: 'يجب أن تحتوي كلمة المرور الجديدة على 4 أحرف على الأقل.',
    passwordWrong: 'كلمة المرور الحالية غير صحيحة.',
    chatSubtitle: 'مساعد السفر الذكي',
    chatPlaceholder: 'اسأل عن الوجهات، النصائح، المسارات...',
    clearChat: 'مسح',
    adminDashboard: 'لوحة الإدارة', platformOverview: 'نظرة عامة على المنصة',
    refresh: 'تحديث', backToDashboard: 'العودة إلى لوحة القيادة',
    recentUsersTitle: 'المستخدمون الأخيرون', recentTripsTitle: 'الرحلات الأخيرة',
    noUser: 'لا يوجد مستخدم', noTrip: 'لا توجد رحلة',
    userManagement: 'إدارة المستخدمين', usersRegistered: 'مستخدم(ون) مسجل(ون)',
    searchPlaceholder: 'بحث...', resetPassword: 'إعادة تعيين كلمة المرور',
    resetPasswordTitle: 'إعادة تعيين كلمة المرور', newPasswordLabel: 'كلمة المرور الجديدة',
    confirmBtn: 'تأكيد', savingLabel: 'جاري الحفظ...',
    deleteUserConfirm: 'حذف هذا المستخدم نهائياً؟',
    deleteError: 'خطأ أثناء الحذف.', loadError: 'تعذّر تحميل المستخدمين.',
    resetSuccess: 'تمت إعادة تعيين كلمة المرور بنجاح!',
    resetError: 'خطأ أثناء إعادة التعيين.',
    passwordMinLength: 'يجب أن تحتوي كلمة المرور على 4 أحرف على الأقل.',
    noResultSearch: 'لا توجد نتائج لهذا البحث.', noUserFound: 'لم يُعثر على مستخدم.',
    tripManagement: 'إدارة الرحلات', tripsRegistered: 'رحلة(رحلات) مسجلة',
    searchTripsPlaceholder: 'البحث عن وجهة، مستخدم...',
    deleteConfirmTitle: 'تأكيد الحذف',
    deleteIrreversible: 'ستُحذف هذه الرحلة نهائياً. هذا الإجراء لا رجعة فيه.',
    deleteMultipleConfirm: 'رحلة(رحلات) محددة. هذا الإجراء لا رجعة فيه.',
    deleteSelection: 'حذف التحديد', cancelSelection: 'إلغاء',
    selectedLabel: 'رحلة(رحلات) محددة', noResultTrip: 'لا توجد نتائج لهذا البحث.',
    noTripFound: 'لم يُعثر على رحلة.', deletingLabel: 'جاري الحذف...',
    notifTotal: 'الإجمالي', notifUnread: 'غير مقروءة', notifRead: 'مقروءة',
    markAllAsRead: 'تحديد الكل كمقروء', noNotifSystem: 'لا توجد إشعارات في النظام',
    newBadge: 'جديد', userLabel: 'المستخدم',
    statsTitle: 'الإحصائيات', statsDesc: 'عرض مفصّل لنشاط المنصة',
    tripAnalysis: 'تحليل الرحلات', avgBudgetPerTrip: 'متوسط الميزانية / رحلة',
    avgDuration: 'المدة المتوسطة', popularType: 'النوع الأكثر شيوعاً', favTransport: 'وسيلة النقل المفضلة',
    typeRepartition: 'التوزيع حسب نوع الرحلة', cumulativeBudget: 'الميزانية التراكمية — جميع الرحلات',
    allTripsLabel: 'جميع الرحلات', daysUnit: 'أيام', manageLink: 'إدارة ←',
    registeredUsers: 'مستخدمون مسجلون', tripsCreated: 'رحلات مُنشأة',
    plannedActivities: 'أنشطة مخططة', sentNotifications: 'إشعارات مُرسلة',
    generatedReco: 'توصيات مُولَّدة',
    // Login
    loginWelcome: 'مرحباً بعودتك!', loginSubtitle: 'أدخل بياناتك لمتابعة رحلتك',
    loginBtn: 'تسجيل الدخول', loginPasswordLabel: 'كلمة المرور',
    loginEmailPlaceholder: 'you@example.com', loginError: 'خطأ في تسجيل الدخول',
    noAccount: 'ليس لديك حساب؟', register: 'إنشاء حساب',
    tripsPlannedStat: 'رحلات مخططة', destinationsStat: 'وجهات',
    satisfactionStat: 'رضا المستخدمين', ratingsStat: 'تقييم التطبيق',
    // Register
    registerTitle: 'إنشاء حساب', registerSubtitle: 'ابدأ تخطيط رحلات أحلامك اليوم',
    registerDesc: 'ابدأ تخطيط رحلات أحلامك اليوم مع توصيات الذكاء الاصطناعي.',
    createAccountBtn: 'إنشاء حساب', fullNameLabel: 'الاسم الكامل',
    phoneLabel: 'الهاتف', passwordLabel: 'كلمة المرور',
    confirmPasswordLabel: 'تأكيد كلمة المرور',
    alreadyAccount: 'لديك حساب بالفعل؟', signIn: 'تسجيل الدخول',
    passwordMismatch: 'كلمات المرور غير متطابقة',
    registerError: 'خطأ أثناء التسجيل', createAccountHero: 'أنشئ حسابك',
    // Landing
    landingTitle: 'خطط لرحلتك', landingTitleAccent: 'المثالية بالذكاء الاصطناعي',
    landingDesc: 'أدخل وجهتك وميزانيتك وتفضيلاتك. يقوم الذكاء الاصطناعي بإنشاء مسار مخصص يومياً مع الفنادق والأنشطة والمعالم.',
    getStarted: 'ابدأ الآن', signInBtn: 'تسجيل الدخول',
    landingConnect: 'تسجيل الدخول', landingRegister: 'إنشاء حساب',
    featureAI: 'مسارات بالذكاء الاصطناعي', featureAIDesc: 'خطط مخصصة تُولَّد بالذكاء الاصطناعي وفق تفضيلاتك',
    featureMap: 'خرائط تفاعلية', featureMapDesc: 'تصفح جميع وجهاتك على خريطة تفاعلية',
    featureManage: 'إدارة وحفظ', featureManageDesc: 'احتفظ بجميع رحلاتك في مكان واحد',
    navFeatures: 'الميزات',
    navDestinations: 'الوجهات',
    navPricing: 'الأسعار',
    popularDestinations: 'الوجهات الشهيرة',
    popularDestinationsDesc: 'استكشف أجمل وجهات العالم',
    everythingYouNeed: 'كل ما تحتاجه',
    everythingYouNeedDesc: 'منصة متكاملة لتخطيط وإدارة وعيش رحلاتك.',
    readyToExplore: 'هل أنت مستعد لاستكشاف العالم؟',
    readyToExploreDesc: 'انضم إليناو ثق في ODYSIA.',
    startFree: 'ابدأ مجاناً',
    footerCopyright: '© 2025 ODYSIA — مخطط السفر بالذكاء الاصطناعي. جميع الحقوق محفوظة.',
    statsAvgRating: '4.9★',
    statsAvgRatingLabel: 'متوسط التقييم',
    statsSatisfaction: '98%',
    statsSatisfactionLabel: 'رضا المستخدمين',
    statsDestinations: '+150',
    statsDestinationsLabel: 'وجهة',
    statsTripsPlanned: '+2M',
    statsTripsPlannedLabel: 'رحلة مخططة',
    featureAITitle: 'ذكاء اصطناعي ذكي',
    featureMapsTitle: 'خرائط تفاعلية',
    featureMapsDesc: 'تصوّر رحلتك على خرائط ديناميكية مع جميع خطواتك.',
    featurePlanningTitle: 'تخطيط كامل',
    featurePlanningDesc: 'إدارة الميزانيات والأنشطة والفنادق والرحلات الجوية في مكان واحد.',
    featureRecommendationsTitle: 'توصيات الذكاء الاصطناعي',
    featureRecommendationsDesc: 'اقتراحات مخصصة بناءً على رحلاتك السابقة.',
    featureSecurityTitle: 'الأمان والثقة',
    featureSecurityDesc: 'بياناتك تسافر بأمان مع تشفير شامل.',
    featureWorldwideTitle: 'وجهات عالمية',
    featureWorldwideDesc: 'استكشف أكثر من 150 وجهة مع توصيات محلية حصرية.',
    // VoyageForm
    back: 'رجوع', stepOf: 'من', stepInfo: 'معلومات', stepTransport: 'النقل',
    stepAccom: 'الإقامة', stepStyle: 'الأسلوب', stepPrefs: 'التفضيلات',
    editTrip: 'تعديل الرحلة', newTripTitle: 'رحلة جديدة',
    from: 'من (المنطلق)', to: 'إلى (الوجهة)',
    startDate: 'تاريخ البدء', endDate: 'تاريخ الانتهاء',
    adultsLabel: 'البالغون', childrenLabel: 'الأطفال', totalBudget2: 'الميزانية الإجمالية ($)',
    transportPlane: 'طائرة', transportPlaneDesc: 'الأسرع، مثالي للمسافات الطويلة',
    transportTrain: 'قطار', transportTrainDesc: 'اقتصادي ومناظر طبيعية رائعة',
    transportCar: 'سيارة شخصية', transportCarDesc: 'مركبتك الخاصة، مرونة كاملة',
    transportCarNote: '🚗 مركبتك الخاصة',
    trainMoroccoTitle: 'حجز القطار في المغرب',
    trainMoroccoDesc: 'إدارة تذاكر القطار غير مدمجة في TRIPIZA. احجز مباشرة على الموقع الرسمي لـ ONCF:',
    trainOtherDesc: 'حجز تذاكر القطار غير مدمج في TRIPIZA. تذكر حجز تذاكرك عبر الموقع الرسمي لشركة السكك الحديدية في وجهتك.',
    selectTransportErr: 'يرجى اختيار وسيلة نقل للمتابعة.',
    selectAccomErr: 'يرجى اختيار نوع إقامة للمتابعة.',
    selectStyleErr: 'يرجى اختيار أسلوب ونوع الرحلة للمتابعة.',
    selectPrefErr: 'اختر تفضيلاً واحداً على الأقل للمتابعة.',
    accomHotel: 'فندق', accomHotelDesc: 'راحة مع خدمات',
    accomHomestay: 'إقامة منزلية', accomHomestayDesc: 'تجربة محلية أصيلة',
    accomHostel: 'نزل', accomHostelDesc: 'اجتماعي واقتصادي',
    accomCamping: 'تخييم', accomCampingDesc: 'طبيعة ومغامرة',
    styleLuxury: 'فاخر', styleLuxuryDesc: 'بريميوم',
    styleComfort: 'مريح', styleComfortDesc: 'عالي الجودة',
    styleModerate: 'معتدل', styleModerateDesc: 'متوازن',
    styleBudget: 'اقتصادي', styleBudgetDesc: 'موفر',
    typeRomantic: 'رومانسي', typeRomanticDesc: 'عشاء بالشموع، مناظر رائعة',
    typeAdventure: 'مغامرة', typeAdventureDesc: 'تسلق، رياضة، طبيعة',
    typeFamily: 'عائلي', typeFamilyDesc: 'أنشطة للأطفال، آمن',
    typeRelaxed: 'استرخاء', typeRelaxedDesc: 'سبا، شواطئ، هدوء',
    travelStyleLabel: 'أسلوب السفر', tripTypeLabel: 'نوع الرحلة',
    prefsLabel: 'التفضيلات', prefsNote: '(اختر واحداً على الأقل)',
    previous: 'السابق', next: 'التالي',
    createTrip: 'إنشاء الرحلة', saveChangesBtn: 'حفظ التغييرات',
    loadTripError: 'تعذّر تحميل الرحلة.',
    createError: 'خطأ أثناء إنشاء الرحلة', editError: 'خطأ أثناء تعديل الرحلة',
    // Hotels
    hotelsTitle: 'البحث عن فنادق', hotelsDesc: 'ابحث عن أفضل أماكن الإقامة لرحلتك',
    cityLabel: 'المدينة', arrivalLabel: 'تاريخ الوصول', departLabel: 'تاريخ المغادرة',
    searchBtn: 'بحث', noHotelFound: 'لم يُعثر على فنادق',
    noHotelDesc: 'جرب تواريخ أو مدناً مختلفة',
    viewDetails: 'عرض التفاصيل', perPerson: 'للشخص الواحد',
    // Flights
    flightsTitle: 'البحث عن رحلات جوية', flightsDesc: 'ابحث عن أفضل رحلة جوية لوجهتك',
    originLabel: 'المنشأ', destLabel: 'الوجهة',
    departureDateLabel: 'تاريخ المغادرة', returnDateLabel: 'تاريخ العودة (اختياري)',
    noFlightFound: 'لم يُعثر على رحلات جوية', noFlightDesc: 'جرب تواريخ أو وجهات مختلفة',
    direct: 'مباشر', stops: 'توقف(ات)', mealsIncluded: 'الوجبات مشمولة',
    // FeedbackPage
    feedbacksTitle: 'آراء المستخدمين', feedbacksDesc: 'استعرض وحلّل تعليقات مستخدميك',
    backToDashboardBtn: 'لوحة القيادة',
    // MesFeedbacks
    myFeedbacksTitle: 'آرائي', myFeedbacksDesc: 'تابع تعليقاتك وردود الفريق',
    replied: 'تم الرد', pending: 'قيد الانتظار',
    noFeedbackYet: 'لم تُرسل أي تعليقات بعد.',
    backToDashboard2: 'العودة إلى لوحة القيادة',
    responseLabel: 'رد الإدارة', hideResponse: 'إخفاء', showResponse: 'عرض الرد',
    // VoyageDetail
    tabOverview: 'نظرة عامة', tabPlanning: 'التخطيط', tabWeather: 'الطقس', tabPacking: 'حقيبة السفر',
    tabItinerary: 'خط السير', tabFlights: 'الرحلات الجوية', tabHotels: 'الفنادق', tabExpenses: 'المصروفات',
    budgetUsed: 'الميزانية المستخدمة', tripNotFound: 'الرحلة غير موجودة', tripNotFoundDesc: 'هذه الرحلة غير موجودة أو تم حذفها',
    durationLabel: 'المدة', travelersLabel: 'المسافرون', budgetLabel: 'الميزانية', transportLabel: 'النقل',
    tripDetailsTitle: 'تفاصيل الرحلة', departureLabel: 'المنطلق', destinationLabel: 'الوجهة',
    accommodationLabel: 'الإقامة', styleLabel: 'الأسلوب', typeLabel: 'النوع',
    activitiesSummary: 'ملخص الأنشطة', noActivityPlanned: 'لا توجد أنشطة مخططة', more: 'أخرى',
    dailyPlanning: 'التخطيط اليومي', noPlanningDesc: 'أنشئ مساراً بالذكاء الاصطناعي لإنشاء التخطيط تلقائياً', noPlanning: 'لا يوجد تخطيط',
    allDays: 'جميع الأيام', day: 'اليوم', mapTitle: 'خريطة المسار', activities: 'نشاط(أنشطة)',
    weatherRefresh: 'تحديث', noWeatherDesc: 'أنشئ توقعات الطقس لوجهتك', noWeather: 'لا توجد بيانات طقس', generateWeather: 'توليد الطقس', advice: 'نصيحة',
    packingList: 'قائمة الأمتعة', noPackingDesc: 'أنشئ قائمة أمتعتك الذكية بالذكاء الاصطناعي', noPacking: 'القائمة فارغة', generatePacking: 'توليد بالذكاء', generateIA: 'توليد بالذكاء',
    aiItinerary: 'مسار الذكاء الاصطناعي', noItineraryDesc: 'أنشئ مساراً مخصصاً بذكائنا الاصطناعي', noItinerary: 'لا يوجد مسار',
    generating: 'جاري التوليد...', generateBtn: 'توليد', regenerateBtn: 'إعادة توليد',
    prefilledInfo: 'هذه المعلومات مُعبّأة مسبقاً من رحلتك',
    passengersLabel: 'المسافرون:', searchFlights: 'بحث عن رحلات جوية', searchHotels: 'بحث عن فنادق', returnLabel: 'العودة',
    expensesTab: 'متابعة المصروفات', expensesDesc: 'عرض مفصّل للمصروفات حسب الفئة', viewExpenses: 'عرض المصروفات',
    noFlightAlt: 'جرب مع عدد مسافرين مختلف', noHotelAlt: 'جرب مع عدد بالغين مختلف', priceNA: 'السعر غير متوفر',
    modifyBtn: 'تعديل', expensesBtn: 'المصروفات', generatingLabel: 'جاري التوليد...',
    // DepensesPage
    expensesTitle: 'متابعة المصروفات', totalBudgetLabel: 'الميزانية الإجمالية', spentLabel: 'المُنفق', remainingLabel: 'المتبقي',
    budgetUsage: 'استخدام الميزانية', categoryBreakdown: 'التوزيع حسب الفئة', categoryChart: 'مخطط الفئات',
    noExpense: 'لا توجد مصروفات', noData: 'لا توجد بيانات', expensesDetail: 'تفاصيل المصروفات (الأنشطة)', noActivityRecorded: 'لم يتم تسجيل أي نشاط',
    totalLabel: 'الإجمالي', expenseCount: 'مصاريف',
    tableActions: 'إجراءات', tableDates: 'التواريخ', tableType: 'النوع', tableId: 'المعرف',
    fullNameCreate: 'الاسم الكامل', emailCreate: 'البريد الإلكتروني', phoneCreate: 'الهاتف', passwordCreate: 'كلمة المرور', roleCreate: 'الدور',
    addUser: 'إضافة مستخدم', editUser: 'تعديل المستخدم', chooseRole: 'اختر دوراً',
    nameEmailRequired: 'الاسم والبريد الإلكتروني إلزاميان.',
    passwordRequired: 'كلمة المرور إلزامية للمستخدم الجديد.',
    userUpdated: 'تم تعديل المستخدم بنجاح.', userAdded: 'تمت إضافة المستخدم بنجاح.',
    genericError: 'حدث خطأ. يرجى المحاولة مجدداً.',
    modify: 'تعديل', add: 'إضافة',
    // جديد
    feedbackType: 'نوع التعليق', feedbackTypeLabel: 'النوع', feedbackVoyage: 'الرحلة المعنية',
    feedbackVoyageOptional: '(اختياري)', feedbackNote: 'التقييم', feedbackNoteRequired: '* مطلوب',
    feedbackComment: 'التعليق', feedbackCommentRequired: '* مطلوب',
    feedbackPlaceholderBug: 'صِف المشكلة: خطوات إعادة إنتاجها، ما لاحظته...',
    feedbackPlaceholderSuggestion: 'صِف فكرة التطوير...',
    feedbackPlaceholderGeneral: 'شارك تجربتك...',
    feedbackSubmit: 'إرسال تعليقي', feedbackSending: 'جاري الإرسال...',
    feedbackSuccessTitle: 'شكراً لرأيك!', feedbackSuccessMessage: 'تم إرسال تعليقك بنجاح.',
    feedbackErrorGeneric: 'حدث خطأ. حاول مرة أخرى.',
    feedbackBackToDashboard: 'العودة إلى لوحة القيادة', feedbackViewResponse: 'عرض الرد في آرائي',
    feedbackHideResponse: 'إخفاء', feedbackShowResponse: 'عرض الرد',
    feedbackStarVeryBad: 'سيء جداً', feedbackStarBad: 'سيء', feedbackStarAverage: 'متوسط',
    feedbackStarGood: 'جيد', feedbackStarExcellent: 'ممتاز',
    feedbackAll: 'الكل', feedbackApplication: 'التطبيق', feedbackTrip: 'الرحلة',
    feedbackBug: 'خطأ', feedbackSuggestion: 'اقتراح',
    feedbackReplied: 'تم الرد', feedbackPending: 'قيد الانتظار',
    feedbackModifyReply: 'تعديل الرد', feedbackReplyToThis: 'الرد على هذا التعليق',
    feedbackCancel: 'إلغاء', feedbackSend: 'إرسال',
    feedbackNoFeedback: 'لا توجد تعليقات', feedbackYourOpinionCounts: 'رأيك يهمنا',
    feedbackGiveOpinion: 'أعط رأيك', feedbackModalTitle: 'نموذج التعليق',
    activityAdd: 'إضافة نشاط', activityEdit: 'تعديل النشاط',
    activityDeleteConfirm: 'حذف النشاط؟', activityName: 'الاسم', activityType: 'النوع',
    activityPrice: 'السعر (درهم)', activityLocation: 'الموقع', activityTime: 'الوقت',
    activitySave: 'حفظ', activityCancel: 'إلغاء', activityDelete: 'حذف',
    activityNoActivity: 'لا توجد أنشطة لهذا اليوم — أضف واحداً!', activityAddButton: 'أضف نشاطاً',
    routeMapDays: 'أيام', routeMapItinerary: 'المسار', routeMapActivities: 'نشاط(أنشطة)',
    routeMapViewing: 'عرض', routeMapGeocoding: 'تحديد مواقع الأنشطة...',
    routeMapDay: 'اليوم', routeMapAllDays: 'جميع الأيام',
    chatNewConversation: 'محادثة جديدة', chatHistory: 'السجل', chatFavorites: 'المفضلة',
    chatNoConversation: 'لا توجد محادثات', chatSavedMessages: 'الرسائل المحفوظة',
    chatRemoveFavorite: 'إزالة من المفضلة', chatAddFavorite: 'أضف إلى المفضلة',
    chatSave: 'حفظ', chatSaved: 'تم الحفظ', chatInputHint: 'إدخال للإرسال · احفظ الردود بـ 🔖',
    dashboardAiRecommendations: 'توصيات الذكاء الاصطناعي', dashboardPersonalized: 'مخصصة',
    dashboardRefresh: 'تحديث', dashboardGenerating: 'جاري التوليد...',
    dashboardNoRecommendations: 'لا توجد توصيات بعد', dashboardGenerateRecommendations: 'توليد توصياتي',
    settingsPreviewTitle: 'معاينة الإعدادات النشطة', settingsPreviewExample: 'مثال:',
    statsFeedbacks: 'آراء المستخدمين', statsTotalFeedbacks: 'إجمالي الآراء',
    statsAvgAppRating: 'متوسط تقييم التطبيق', statsBugsReported: 'الأخطاء المُبلَّغ عنها',
    statsSuggestions: 'الاقتراحات', statsTypeDistribution: 'التوزيع حسب النوع',
    statsLatestFeedbacks: 'آخر الآراء', statsViewAll: 'عرض الكل',
    statsNoFeedback: 'لا توجد آراء', statsSeeAll: 'الكل',
    notifSeeResponse: 'عرض الرد في آرائي', notifBack: 'رجوع',
    commonBack: 'رجوع', commonRetry: 'إعادة المحاولة',
  },
};

// ── Context ────────────────────────────────────────────────────────────────
interface SettingsContextType {
  language: Language;
  currency: Currency;
  setLanguage: (lang: Language) => Promise<void>;
  setCurrency: (curr: Currency) => void;
  t: (key: TranslationKey) => string;
  formatCurrency: (amountInMAD: number) => string;
  currentLanguage: LanguageInfo;
  currentCurrency: CurrencyInfo;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Clés de stockage isolées par utilisateur
const getLangKey = (userId?: number | string) =>
  userId != null ? `tripiza_language_${userId}` : 'tripiza_language_guest';
const getCurrKey = (userId?: number | string) =>
  userId != null ? `tripiza_currency_${userId}` : 'tripiza_currency_guest';

export const SettingsProvider: React.FC<{ children: React.ReactNode; userId?: number | string }> = ({ children, userId }) => {
  const langKey = getLangKey(userId);
  const currKey = getCurrKey(userId);

  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem(langKey) as Language) || 'fr';
  });

  const [currency, setCurrencyState] = useState<Currency>(() => {
    return (localStorage.getItem(currKey) as Currency) || 'MAD';
  });

  // Recharger les préférences quand l'utilisateur change (login / logout)
  useEffect(() => {
    const savedLang = (localStorage.getItem(langKey) as Language) || 'fr';
    const savedCurr = (localStorage.getItem(currKey) as Currency) || 'MAD';
    setLanguageState(savedLang);
    setCurrencyState(savedCurr);
  }, [langKey, currKey]);

  useEffect(() => {
    const lang = LANGUAGES.find(l => l.code === language);
    document.documentElement.dir = lang?.dir || 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(langKey, lang);
    // Synchronisation backend : persiste la langue sur l'objet Utilisateur
    if (userId != null) {
      try {
        const { authService } = await import('@/services/authService');
        await authService.updateLanguage(Number(userId), lang);
      } catch (e) {
        console.warn('Langue non synchronisée avec le backend', e);
      }
    }
  }, [langKey, userId]);

  const setCurrency = useCallback((curr: Currency) => {
    setCurrencyState(curr);
    localStorage.setItem(currKey, curr);
  }, [currKey]);

  const t = useCallback((key: TranslationKey): string => {
    return translations[language]?.[key] ?? translations['fr'][key] ?? key;
  }, [language]);

  const formatCurrency = useCallback((amountInMAD: number): string => {
    const info = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];
    const converted = amountInMAD * info.rateFromMAD;
    return `${converted.toLocaleString('fr-MA', { maximumFractionDigits: 0 })} ${info.symbol}`;
  }, [currency]);

  const currentLanguage = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  const currentCurrency = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];

  return (
    <SettingsContext.Provider value={{
      language, currency, setLanguage, setCurrency,
      t, formatCurrency, currentLanguage, currentCurrency,
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};