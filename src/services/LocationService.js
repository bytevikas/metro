// Location Tracking Service (Expo compatible - works on iOS, Android, and Web)
import * as Location from 'expo-location';
import { Platform } from 'react-native';

let locationSubscription = null;

// Request location permission
export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (err) {
    console.error('Permission error:', err);
    return false;
  }
};

// Get current location (one-time)
export const getCurrentLocation = async () => {
  try {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      throw new Error('Location permission not granted');
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      speed: position.coords.speed,
      heading: position.coords.heading,
      timestamp: position.timestamp,
    };
  } catch (error) {
    console.error('Location error:', error);
    throw error;
  }
};

// Start watching location (continuous tracking)
export const startLocationTracking = async (callback, options = {}) => {
  try {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      console.error('Location permission not granted');
      return null;
    }

    stopLocationTracking(); // Clear any existing watch

    locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: options.distanceFilter || 10,
        timeInterval: options.interval || 5000,
      },
      (position) => {
        const locationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          speed: position.coords.speed,
          heading: position.coords.heading,
          timestamp: position.timestamp,
        };

        if (callback) {
          callback(locationData);
        }
      }
    );

    return locationSubscription;
  } catch (error) {
    console.error('Watch location error:', error);
    return null;
  }
};

// Stop location tracking
export const stopLocationTracking = () => {
  if (locationSubscription !== null) {
    locationSubscription.remove();
    locationSubscription = null;
  }
};

// Get nearest station to current location
export const getNearestStation = async () => {
  try {
    const location = await getCurrentLocation();
    const nearbyStations = findNearbyStations(location.latitude, location.longitude, 2);
    return nearbyStations.length > 0 ? nearbyStations[0] : null;
  } catch (error) {
    console.error('Error getting nearest station:', error);
    return null;
  }
};

// Calculate distance between two coordinates
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg) => deg * (Math.PI / 180);

// Check if user is near a specific station
export const isNearStation = (userLocation, stationCoords, thresholdMeters = 200) => {
  const distance = calculateDistance(
    userLocation.latitude,
    userLocation.longitude,
    stationCoords.lat,
    stationCoords.lng
  );
  return distance * 1000 <= thresholdMeters;
};

// Track journey progress
export class JourneyTracker {
  constructor(route, onStationApproach, onStationPass, onJourneyComplete) {
    this.route = route;
    this.currentStationIndex = 0;
    this.onStationApproach = onStationApproach;
    this.onStationPass = onStationPass;
    this.onJourneyComplete = onJourneyComplete;
    this.passedStations = new Set();
  }

  updateLocation(location) {
    const currentStation = this.route.path[this.currentStationIndex]?.station;
    const nextStation = this.route.path[this.currentStationIndex + 1]?.station;

    if (!currentStation) {
      this.onJourneyComplete?.();
      return;
    }

    // Check if approaching next station
    if (nextStation && isNearStation(location, nextStation, 500)) {
      this.onStationApproach?.(nextStation, this.currentStationIndex + 1);
    }

    // Check if passed current station
    if (isNearStation(location, currentStation, 100) && !this.passedStations.has(currentStation.id)) {
      this.passedStations.add(currentStation.id);
      this.onStationPass?.(currentStation, this.currentStationIndex);
      this.currentStationIndex++;

      // Check if journey complete
      if (this.currentStationIndex >= this.route.path.length) {
        this.onJourneyComplete?.();
      }
    }
  }

  getProgress() {
    return {
      currentIndex: this.currentStationIndex,
      totalStations: this.route.path.length,
      percentage: Math.round((this.currentStationIndex / this.route.path.length) * 100),
      passedStations: Array.from(this.passedStations),
    };
  }

  reset() {
    this.currentStationIndex = 0;
    this.passedStations.clear();
  }
}

// Simulate metro movement for demo/testing
export class MetroSimulator {
  constructor(route, speed = 1) {
    this.route = route;
    this.speed = speed; // 1 = normal, 2 = 2x speed
    this.currentPosition = 0;
    this.isRunning = false;
    this.intervalId = null;
  }

  start(onUpdate) {
    if (this.isRunning) return;
    
    this.isRunning = true;
    const stations = this.route.path;
    
    this.intervalId = setInterval(() => {
      if (this.currentPosition >= stations.length - 1) {
        this.stop();
        onUpdate?.({
          type: 'complete',
          station: stations[stations.length - 1].station,
        });
        return;
      }

      const currentStation = stations[this.currentPosition].station;
      const nextStation = stations[this.currentPosition + 1].station;
      
      // Calculate interpolated position
      const progress = (Date.now() % 3000) / 3000; // 3 seconds between stations
      const lat = currentStation.lat + (nextStation.lat - currentStation.lat) * progress;
      const lng = currentStation.lng + (nextStation.lng - currentStation.lng) * progress;

      onUpdate?.({
        type: 'moving',
        position: { latitude: lat, longitude: lng },
        currentStation,
        nextStation,
        stationIndex: this.currentPosition,
        progress,
      });

      if (progress > 0.95) {
        this.currentPosition++;
      }
    }, 100 / this.speed);
  }

  stop() {
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  reset() {
    this.stop();
    this.currentPosition = 0;
  }
}

export default {
  requestLocationPermission,
  getCurrentLocation,
  startLocationTracking,
  stopLocationTracking,
  getNearestStation,
  calculateDistance,
  isNearStation,
  JourneyTracker,
  MetroSimulator,
};
