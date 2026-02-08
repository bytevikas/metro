// Local Database Service using AsyncStorage + Firebase Realtime Database
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, saveUserRoute, getUserRoutes } from '../config/firebase';

const KEYS = {
  RECENT_SEARCHES: 'recent_searches',
  FAVORITE_STATIONS: 'favorite_stations',
  SAVED_ROUTES: 'saved_routes',
  USER_PREFERENCES: 'user_preferences',
  JOURNEY_HISTORY: 'journey_history',
  OFFLINE_DATA: 'offline_metro_data',
};

// Recent Searches
export const saveRecentSearch = async (fromStation, toStation) => {
  try {
    const searches = await getRecentSearches();
    const newSearch = {
      id: Date.now().toString(),
      from: fromStation,
      to: toStation,
      timestamp: new Date().toISOString(),
    };
    
    // Remove duplicate if exists
    const filtered = searches.filter(
      s => !(s.from.id === fromStation.id && s.to.id === toStation.id)
    );
    
    // Keep only last 10 searches
    const updated = [newSearch, ...filtered].slice(0, 10);
    await AsyncStorage.setItem(KEYS.RECENT_SEARCHES, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Error saving recent search:', error);
    return false;
  }
};

export const getRecentSearches = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.RECENT_SEARCHES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting recent searches:', error);
    return [];
  }
};

export const clearRecentSearches = async () => {
  try {
    await AsyncStorage.removeItem(KEYS.RECENT_SEARCHES);
    return true;
  } catch (error) {
    console.error('Error clearing recent searches:', error);
    return false;
  }
};

// Favorite Stations
export const addFavoriteStation = async (station) => {
  try {
    const favorites = await getFavoriteStations();
    if (!favorites.find(s => s.id === station.id)) {
      favorites.push({
        ...station,
        addedAt: new Date().toISOString(),
      });
      await AsyncStorage.setItem(KEYS.FAVORITE_STATIONS, JSON.stringify(favorites));
    }
    return true;
  } catch (error) {
    console.error('Error adding favorite:', error);
    return false;
  }
};

export const removeFavoriteStation = async (stationId) => {
  try {
    const favorites = await getFavoriteStations();
    const updated = favorites.filter(s => s.id !== stationId);
    await AsyncStorage.setItem(KEYS.FAVORITE_STATIONS, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Error removing favorite:', error);
    return false;
  }
};

export const getFavoriteStations = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.FAVORITE_STATIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
};

export const isFavoriteStation = async (stationId) => {
  const favorites = await getFavoriteStations();
  return favorites.some(s => s.id === stationId);
};

// Saved Routes
export const saveRoute = async (route, name) => {
  try {
    const routes = await getSavedRoutes();
    const newRoute = {
      id: Date.now().toString(),
      name: name || `${route.path[0].station.name} to ${route.path[route.path.length - 1].station.name}`,
      route,
      savedAt: new Date().toISOString(),
    };
    routes.push(newRoute);
    await AsyncStorage.setItem(KEYS.SAVED_ROUTES, JSON.stringify(routes));
    
    // Also sync to Firebase if user is logged in
    const userId = await AsyncStorage.getItem('userId');
    if (userId) {
      await saveUserRoute(userId, newRoute);
    }
    
    return true;
  } catch (error) {
    console.error('Error saving route:', error);
    return false;
  }
};

export const getSavedRoutes = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.SAVED_ROUTES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting saved routes:', error);
    return [];
  }
};

export const deleteSavedRoute = async (routeId) => {
  try {
    const routes = await getSavedRoutes();
    const updated = routes.filter(r => r.id !== routeId);
    await AsyncStorage.setItem(KEYS.SAVED_ROUTES, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Error deleting route:', error);
    return false;
  }
};

// User Preferences
export const saveUserPreferences = async (preferences) => {
  try {
    const current = await getUserPreferences();
    const updated = { ...current, ...preferences };
    await AsyncStorage.setItem(KEYS.USER_PREFERENCES, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Error saving preferences:', error);
    return false;
  }
};

export const getUserPreferences = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER_PREFERENCES);
    return data ? JSON.parse(data) : {
      useSmartCard: true,
      notifications: true,
      darkMode: false,
      language: 'en',
      mapStyle: 'standard',
      autoPlayMusic: false,
    };
  } catch (error) {
    console.error('Error getting preferences:', error);
    return {};
  }
};

// Journey History
export const saveJourneyHistory = async (journey) => {
  try {
    const history = await getJourneyHistory();
    const newJourney = {
      id: Date.now().toString(),
      ...journey,
      completedAt: new Date().toISOString(),
    };
    history.unshift(newJourney);
    // Keep only last 50 journeys
    const trimmed = history.slice(0, 50);
    await AsyncStorage.setItem(KEYS.JOURNEY_HISTORY, JSON.stringify(trimmed));
    return true;
  } catch (error) {
    console.error('Error saving journey history:', error);
    return false;
  }
};

export const getJourneyHistory = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.JOURNEY_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting journey history:', error);
    return [];
  }
};

export const clearJourneyHistory = async () => {
  try {
    await AsyncStorage.removeItem(KEYS.JOURNEY_HISTORY);
    return true;
  } catch (error) {
    console.error('Error clearing journey history:', error);
    return false;
  }
};

// Sync with Firebase
export const syncWithFirebase = async () => {
  try {
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) return false;
    
    // Get data from Firebase
    const firebaseRoutes = await getUserRoutes(userId);
    
    // Merge with local data
    const localRoutes = await getSavedRoutes();
    const mergedRoutes = [...localRoutes];
    
    Object.values(firebaseRoutes).forEach(fbRoute => {
      if (!mergedRoutes.find(lr => lr.id === fbRoute.id)) {
        mergedRoutes.push(fbRoute);
      }
    });
    
    await AsyncStorage.setItem(KEYS.SAVED_ROUTES, JSON.stringify(mergedRoutes));
    return true;
  } catch (error) {
    console.error('Error syncing with Firebase:', error);
    return false;
  }
};

// Offline Data Cache
export const cacheOfflineData = async (data) => {
  try {
    await AsyncStorage.setItem(KEYS.OFFLINE_DATA, JSON.stringify({
      ...data,
      cachedAt: new Date().toISOString(),
    }));
    return true;
  } catch (error) {
    console.error('Error caching offline data:', error);
    return false;
  }
};

export const getOfflineData = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.OFFLINE_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting offline data:', error);
    return null;
  }
};

export default {
  saveRecentSearch,
  getRecentSearches,
  clearRecentSearches,
  addFavoriteStation,
  removeFavoriteStation,
  getFavoriteStations,
  isFavoriteStation,
  saveRoute,
  getSavedRoutes,
  deleteSavedRoute,
  saveUserPreferences,
  getUserPreferences,
  saveJourneyHistory,
  getJourneyHistory,
  clearJourneyHistory,
  syncWithFirebase,
  cacheOfflineData,
  getOfflineData,
};
