// Push Notification Service using Firebase Cloud Messaging and Notifee
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Request notification permissions
export const requestNotificationPermission = async () => {
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('Notification permission granted');
      await getFCMToken();
    }
    
    return enabled;
  } catch (error) {
    console.error('Permission request error:', error);
    return false;
  }
};

// Get FCM token for push notifications
export const getFCMToken = async () => {
  try {
    let token = await AsyncStorage.getItem('fcmToken');
    
    if (!token) {
      token = await messaging().getToken();
      if (token) {
        await AsyncStorage.setItem('fcmToken', token);
      }
    }
    
    return token;
  } catch (error) {
    console.error('Error getting FCM token:', error);
    return null;
  }
};

// Create notification channel for Android
export const createNotificationChannel = async () => {
  await notifee.createChannel({
    id: 'metro_alerts',
    name: 'Metro Alerts',
    importance: AndroidImportance.HIGH,
    vibration: true,
    sound: 'default',
  });

  await notifee.createChannel({
    id: 'journey_updates',
    name: 'Journey Updates',
    importance: AndroidImportance.HIGH,
    vibration: true,
    sound: 'default',
  });

  await notifee.createChannel({
    id: 'station_alerts',
    name: 'Station Approaching',
    importance: AndroidImportance.HIGH,
    vibration: true,
    sound: 'default',
  });
};

// Display local notification
export const showLocalNotification = async (title, body, channelId = 'metro_alerts', data = {}) => {
  try {
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId,
        smallIcon: 'ic_notification',
        pressAction: {
          id: 'default',
        },
        ...data,
      },
      ios: {
        sound: 'default',
      },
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

// Subscribe to metro line alerts
export const subscribeToLineAlerts = async (lineId) => {
  try {
    await messaging().subscribeToTopic(`metro_line_${lineId}`);
    const subscriptions = JSON.parse(await AsyncStorage.getItem('lineSubscriptions') || '[]');
    if (!subscriptions.includes(lineId)) {
      subscriptions.push(lineId);
      await AsyncStorage.setItem('lineSubscriptions', JSON.stringify(subscriptions));
    }
    return true;
  } catch (error) {
    console.error('Error subscribing to line:', error);
    return false;
  }
};

// Unsubscribe from metro line alerts
export const unsubscribeFromLineAlerts = async (lineId) => {
  try {
    await messaging().unsubscribeFromTopic(`metro_line_${lineId}`);
    const subscriptions = JSON.parse(await AsyncStorage.getItem('lineSubscriptions') || '[]');
    const index = subscriptions.indexOf(lineId);
    if (index > -1) {
      subscriptions.splice(index, 1);
      await AsyncStorage.setItem('lineSubscriptions', JSON.stringify(subscriptions));
    }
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

// Handle background messages
export const setupBackgroundMessageHandler = () => {
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('Background message:', remoteMessage);
    
    if (remoteMessage.notification) {
      await showLocalNotification(
        remoteMessage.notification.title || 'Metro Alert',
        remoteMessage.notification.body || '',
        'metro_alerts'
      );
    }
  });
};

// Handle foreground messages
export const setupForegroundMessageHandler = (callback) => {
  return messaging().onMessage(async (remoteMessage) => {
    console.log('Foreground message:', remoteMessage);
    
    if (remoteMessage.notification) {
      await showLocalNotification(
        remoteMessage.notification.title || 'Metro Alert',
        remoteMessage.notification.body || '',
        'metro_alerts'
      );
    }
    
    if (callback) {
      callback(remoteMessage);
    }
  });
};

// Handle notification press events
export const setupNotificationPressHandler = (callback) => {
  return notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS) {
      if (callback) {
        callback(detail.notification);
      }
    }
  });
};

// Schedule reminder notification
export const scheduleJourneyReminder = async (journeyTime, fromStation, toStation) => {
  const trigger = {
    type: 'timestamp',
    timestamp: journeyTime - 15 * 60 * 1000, // 15 minutes before
  };

  await notifee.createTriggerNotification(
    {
      title: '⏰ Journey Reminder',
      body: `Your journey from ${fromStation} to ${toStation} starts in 15 minutes!`,
      android: {
        channelId: 'journey_updates',
      },
    },
    trigger
  );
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
