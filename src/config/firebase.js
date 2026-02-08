// Firebase Web SDK (Expo Compatible)
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, push, get, set } from 'firebase/database';
import { getAnalytics, logEvent, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyBabxDxS5lDG9NxHGvxDwRZlkrKCunuZx0",
  authDomain: "delhi-metro-tracker.firebaseapp.com",
  databaseURL: "https://delhi-metro-tracker-default-rtdb.firebaseio.com",
  projectId: "metrotracking-872ee",
  storageBucket: "delhi-metro-tracker.appspot.com",
  messagingSenderId: "194334278285",
  appId: "1:194334278285:android:b9251c4170aada4950d8c4",
  measurementId: "523631721"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getDatabase(app);

// Analytics (only on web)
let analyticsInstance = null;
isSupported().then((supported) => {
  if (supported) {
    analyticsInstance = getAnalytics(app);
  }
});

export const saveUserRoute = async (userId, routeData) => {
  try {
    const routeRef = ref(db, `users/${userId}/routes`);
    await push(routeRef, routeData);
    return true;
  } catch (error) {
    console.error('Error saving route:', error);
    return false;
  }
};

export const getUserRoutes = async (userId) => {
  try {
    const routeRef = ref(db, `users/${userId}/routes`);
    const snapshot = await get(routeRef);
    return snapshot.val() || {};
  } catch (error) {
    console.error('Error fetching routes:', error);
    return {};
  }
};

export const saveFavoriteStation = async (userId, stationId) => {
  try {
    const favRef = ref(db, `users/${userId}/favorites/${stationId}`);
    await set(favRef, true);
    return true;
  } catch (error) {
    console.error('Error saving favorite:', error);
    return false;
  }
};

export const getMetroAlerts = async () => {
  try {
    const alertsRef = ref(db, 'alerts');
    const snapshot = await get(alertsRef);
    return snapshot.val() || [];
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return [];
  }
};

export const subscribeToMetroLine = async (lineId) => {
  // Note: Push notifications with topics require native setup
  // For Expo, use expo-notifications instead
  console.log(`Subscribed to metro_line_${lineId}`);
  return true;
};

export const logAnalyticsEvent = async (eventName, params) => {
  try {
    if (analyticsInstance) {
      logEvent(analyticsInstance, eventName, params);
    }
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export default app;
