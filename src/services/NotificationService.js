// Push Notification Service using Expo Notifications (Expo compatible)
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Request notification permissions
export const requestNotificationPermission = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus === 'granted') {
      console.log('Notification permission granted');
      await getExpoPushToken();
    }
    
    return finalStatus === 'granted';
  } catch (error) {
    console.error('Permission request error:', error);
    return false;
  }
};

// Get Expo Push Token
export const getExpoPushToken = async () => {
  try {
    let token = await AsyncStorage.getItem('expoPushToken');
    
    if (!token) {
      const tokenData = await Notifications.getExpoPushTokenAsync();
      token = tokenData.data;
      if (token) {
        await AsyncStorage.setItem('expoPushToken', token);
      }
    }
    
    return token;
  } catch (error) {
    console.error('Error getting push token:', error);
    return null;
  }
};

// Alias for compatibility
export const getFCMToken = getExpoPushToken;

// Create notification channel for Android (Expo handles this automatically)
export const createNotificationChannel = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('metro_alerts', {
      name: 'Metro Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('journey_updates', {
      name: 'Journey Updates',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('station_alerts', {
      name: 'Station Approaching',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default',
    });
  }
};

// Display local notification
export const showLocalNotification = async (title, body, channelId = 'metro_alerts', data = {}) => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data,
      },
      trigger: null, // Show immediately
    });
  } catch (error) {
    console.error('Error showing notification:', error);
  }
};

// Show station approaching notification
export const showStationApproachingNotification = async (stationName, timeToArrival) => {
  await showLocalNotification(
    '🚇 Station Approaching',
    `${stationName} is coming up in ${timeToArrival} minute(s). Get ready!`,
    'station_alerts',
    {
      style: {
        type: 'bigText',
        text: `${stationName} is coming up in ${timeToArrival} minute(s). Get ready to alight if this is your stop.`,
      },
    }
  );
};

// Show interchange notification
export const showInterchangeNotification = async (currentLine, newLine, stationName) => {
  await showLocalNotification(
    '🔄 Interchange Alert',
    `Change from ${currentLine} to ${newLine} at ${stationName}`,
    'journey_updates',
    {
      style: {
        type: 'bigText',
        text: `You need to change trains at ${stationName}. Exit ${currentLine} and board ${newLine} line.`,
      },
    }
  );
};

// Show destination reached notification
export const showDestinationReachedNotification = async (stationName) => {
  await showLocalNotification(
    '🎉 Destination Reached',
    `You have arrived at ${stationName}. Have a great day!`,
    'journey_updates'
  );
};

// Show service alert notification
export const showServiceAlertNotification = async (alertTitle, alertMessage, lineId) => {
  await showLocalNotification(
    `⚠️ ${alertTitle}`,
    alertMessage,
    'metro_alerts',
    {
      style: {
        type: 'bigText',
        text: alertMessage,
      },
    }
  );
};

// Subscribe to metro line alerts (stored locally for Expo)
export const subscribeToLineAlerts = async (lineId) => {
  try {
    const subscriptions = JSON.parse(await AsyncStorage.getItem('lineSubscriptions') || '[]');
    if (!subscriptions.includes(lineId)) {
      subscriptions.push(lineId);
      await AsyncStorage.setItem('lineSubscriptions', JSON.stringify(subscriptions));
    }
    console.log(`Subscribed to metro_line_${lineId}`);
    return true;
  } catch (error) {
    console.error('Error subscribing to line:', error);
    return false;
  }
};

// Unsubscribe from metro line alerts
export const unsubscribeFromLineAlerts = async (lineId) => {
  try {
    const subscriptions = JSON.parse(await AsyncStorage.getItem('lineSubscriptions') || '[]');
    const index = subscriptions.indexOf(lineId);
    if (index > -1) {
      subscriptions.splice(index, 1);
      await AsyncStorage.setItem('lineSubscriptions', JSON.stringify(subscriptions));
    }
    console.log(`Unsubscribed from metro_line_${lineId}`);
    return true;
  } catch (error) {
    console.error('Error unsubscribing from line:', error);
    return false;
  }
};

// Get subscribed lines
export const getSubscribedLines = async () => {
  try {
    const subscriptions = await AsyncStorage.getItem('lineSubscriptions');
    return JSON.parse(subscriptions || '[]');
  } catch (error) {
    return [];
  }
};

// Handle background notifications (Expo)
export const setupBackgroundMessageHandler = () => {
  Notifications.addNotificationResponseReceivedListener((response) => {
    console.log('Background notification response:', response);
  });
};

// Handle foreground notifications (Expo)
export const setupForegroundMessageHandler = (callback) => {
  return Notifications.addNotificationReceivedListener((notification) => {
    console.log('Foreground notification:', notification);
    if (callback) {
      callback(notification);
    }
  });
};

// Handle notification press events (Expo)
export const setupNotificationPressHandler = (callback) => {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    if (callback) {
      callback(response.notification);
    }
  });
};

// Schedule reminder notification
export const scheduleJourneyReminder = async (journeyTime, fromStation, toStation) => {
  const triggerDate = new Date(journeyTime - 15 * 60 * 1000); // 15 minutes before

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⏰ Journey Reminder',
      body: `Your journey from ${fromStation} to ${toStation} starts in 15 minutes!`,
      sound: 'default',
    },
    trigger: {
      date: triggerDate,
    },
  });
};

// Initialize notification service
export const initializeNotifications = async () => {
  await createNotificationChannel();
  await requestNotificationPermission();
  setupBackgroundMessageHandler();
};

export default {
  initializeNotifications,
  requestNotificationPermission,
  showLocalNotification,
  showStationApproachingNotification,
  showInterchangeNotification,
  showDestinationReachedNotification,
  showServiceAlertNotification,
  subscribeToLineAlerts,
  unsubscribeFromLineAlerts,
  getSubscribedLines,
  setupForegroundMessageHandler,
  setupNotificationPressHandler,
  scheduleJourneyReminder,
};
