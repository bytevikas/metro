# Delhi Metro Tracker 🚇

A comprehensive React Native app for Delhi Metro with live tracking, route planning, notifications, and entertainment features.

## Features

### 🗺️ Route Planning
- Find the best route between any two stations
- Multiple route options (fastest, minimum interchanges)
- Detailed route breakdown with line changes
- Real-time fare calculation with Smart Card discount

### 📍 Live Tracking
- Real-time metro position tracking
- Station approaching notifications
- Interchange alerts
- Journey progress visualization

### 🎵 Music Player
- Play music from device storage
- Background playback support
- Mini player during journey
- Queue management and shuffle

### 🔔 Notifications
- Push notifications via Firebase Cloud Messaging
- Station approaching alerts
- Metro service updates
- Line-specific alert subscriptions

### 🗄️ Data & Storage
- Firebase Realtime Database integration
- Offline data caching
- Recent searches history
- Favorite stations
- Journey history

## Metro Lines Covered

- 🔴 **Red Line** - Rithala to Shaheed Sthal
- 🟡 **Yellow Line** - Samaypur Badli to HUDA City Centre
- 🔵 **Blue Line** - Dwarka Sector 21 to Noida Electronic City / Vaishali
- 🟢 **Green Line** - Inderlok to Brigadier Hoshiar Singh
- 🟣 **Violet Line** - Kashmere Gate to Raja Nahar Singh
- 🩷 **Pink Line** - Majlis Park to Shiv Vihar
- 🔴 **Magenta Line** - Janakpuri West to Botanical Garden
- ⚪ **Grey Line** - Dwarka to Najafgarh
- 🟠 **Airport Express** - New Delhi to Dwarka Sector 21
- 🔵 **Aqua Line** - Noida Sector 51 to Greater Noida

## Installation

### Prerequisites
- Node.js >= 18
- React Native CLI
- Xcode (for iOS)
- Android Studio (for Android)
- CocoaPods (for iOS)

### Setup

1. Clone the repository
```bash
git clone <repository-url>
cd delhi-metro-tracker
```

2. Install dependencies
```bash
npm install
```

3. iOS Setup
```bash
cd ios && pod install && cd ..
```

4. Configure Firebase
- Create a Firebase project at https://console.firebase.google.com
- Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
- Place them in the respective platform folders
- Update `src/config/firebase.js` with your Firebase config

5. Run the app
```bash
# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── MetroMap.js     # Interactive map component
│   ├── MiniPlayer.js   # Mini music player
│   ├── RouteCard.js    # Route display card
│   └── StationSearch.js # Station search with autocomplete
├── config/
│   └── firebase.js     # Firebase configuration
├── data/
│   ├── metroLines.js   # Metro line definitions
│   └── stations/       # Station data for each line
├── screens/            # App screens
│   ├── HomeScreen.js
│   ├── LiveTrackingScreen.js
│   ├── MetroMapScreen.js
│   ├── MusicPlayerScreen.js
│   ├── RoutePlannerScreen.js
│   └── SettingsScreen.js
├── services/           # Business logic services
│   ├── DatabaseService.js
│   ├── FareService.js
│   ├── LocationService.js
│   ├── MusicService.js
│   ├── NotificationService.js
│   └── RouteService.js
└── App.js             # Main app component
```

## Key Technologies

- **React Native** - Cross-platform mobile development
- **React Navigation** - Navigation and routing
- **Firebase** - Backend services (Database, Messaging, Analytics)
- **react-native-maps** - Interactive maps
- **react-native-track-player** - Audio playback
- **Notifee** - Local notifications
- **AsyncStorage** - Local data persistence

## Fare Calculation

Based on actual DMRC fare structure:
- 0-2 stations: ₹10
- 3-5 stations: ₹20
- 6-12 stations: ₹30
- 13-21 stations: ₹40
- 22-32 stations: ₹50
- 32+ stations: ₹60

Smart Card users get 10% discount.

## Route Finding Algorithm

Uses Dijkstra's algorithm with interchange penalties to find:
1. **Fastest Route** - Minimum travel time
2. **Minimum Interchange Route** - Fewest line changes

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Disclaimer

This app is not officially affiliated with Delhi Metro Rail Corporation (DMRC). Station data and fare information are provided for reference only and may not reflect real-time updates.



lsof -ti:8081 | xargs kill -9 2>/dev/null; sleep 2; npx expo start --clear
