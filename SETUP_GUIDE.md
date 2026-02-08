# 🔧 Setup Guide - Delhi Metro Tracker

This guide covers Firebase setup and other configurations needed to run the app.

---

## 📱 Firebase Setup (FREE)

Firebase offers a generous free tier (Spark Plan) which includes:
- **Realtime Database**: 1GB stored, 10GB/month downloaded
- **Cloud Messaging**: Unlimited
- **Analytics**: Unlimited
- **Authentication**: 50K monthly active users

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"**
3. Enter project name: `delhi-metro-tracker`
4. Enable/Disable Google Analytics (optional)
5. Click **"Create Project"**

### Step 2: Add Android App

1. In Firebase Console, click **"Add app"** → **Android**
2. Enter package name: `com.delhimetrotracker`
3. Enter app nickname: `Delhi Metro Tracker`
4. Click **"Register app"**
5. Download `google-services.json`
6. Place it in: `android/app/google-services.json`

### Step 3: Add iOS App

1. In Firebase Console, click **"Add app"** → **iOS**
2. Enter bundle ID: `com.delhimetrotracker`
3. Enter app nickname: `Delhi Metro Tracker`
4. Click **"Register app"**
5. Download `GoogleService-Info.plist`
6. Place it in: `ios/DelhiMetroTracker/GoogleService-Info.plist`

### Step 4: Enable Firebase Services

#### Realtime Database
1. Go to **Build** → **Realtime Database**
2. Click **"Create Database"**
3. Choose location (closest to India: `asia-south1`)
4. Start in **Test Mode** (for development)
5. Click **"Enable"**

#### Cloud Messaging (Push Notifications)
1. Go to **Build** → **Cloud Messaging**
2. It's enabled by default
3. For iOS, you need to upload APNs certificate:
   - Go to [Apple Developer](https://developer.apple.com/)
   - Create APNs Key or Certificate
   - Upload to Firebase Console → Project Settings → Cloud Messaging

#### Analytics
1. Go to **Analytics** → **Dashboard**
2. Analytics is automatically enabled

### Step 5: Update Firebase Config

Edit `src/config/firebase.js` with your Firebase credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",                    // From Firebase Console
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

**Where to find these values:**
1. Go to Firebase Console → Project Settings (gear icon)
2. Scroll to "Your apps" section
3. Click on your app → Config

---

## 🗺️ Maps Setup (FREE - OpenStreetMap)

This app uses **OpenStreetMap** tiles which are **completely FREE** with no API key required!

The map is already configured to use OpenStreetMap. No additional setup needed.

### Alternative Free Map Providers

If you want different map styles, you can change the tile URL in `src/components/MetroMap.js`:

```javascript
// OpenStreetMap (Default - FREE)
const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

// CartoDB Light (FREE)
const CARTO_LIGHT = 'https://cartodb-basemaps-a.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png';

// CartoDB Dark (FREE)
const CARTO_DARK = 'https://cartodb-basemaps-a.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png';

// Stamen Terrain (FREE)
const STAMEN_TERRAIN = 'https://stamen-tiles.a.ssl.fastly.net/terrain/{z}/{x}/{y}.png';
```

### Optional: Enable Google Maps (Paid)

If you want to use Google Maps instead:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable **Maps SDK for Android** and **Maps SDK for iOS**
4. Create API Key
5. Uncomment Google Maps code in:
   - `src/components/MetroMap.js`
   - `android/app/build.gradle`
   - `android/app/src/main/AndroidManifest.xml`
   - `ios/Podfile`
   - `ios/DelhiMetroTracker/AppDelegate.mm`

---

## 🔔 Push Notifications Setup

### Android
Push notifications work automatically after Firebase setup.

### iOS
Additional steps required:

1. **Apple Developer Account** ($99/year)
2. Create APNs Key:
   - Go to [Apple Developer](https://developer.apple.com/) → Certificates, IDs & Profiles
   - Keys → Create new key
   - Enable "Apple Push Notifications service (APNs)"
   - Download the .p8 file

3. Upload to Firebase:
   - Firebase Console → Project Settings → Cloud Messaging
   - iOS app configuration → Upload APNs key
   - Enter Key ID and Team ID

---

## 🎵 Music Player Setup

No additional setup required! The app uses `react-native-track-player` which works out of the box.

**Permissions already configured:**
- Android: `READ_EXTERNAL_STORAGE`, `FOREGROUND_SERVICE`
- iOS: `NSAppleMusicUsageDescription`

---

## 📍 Location Services Setup

No additional setup required! Location permissions are already configured.

**Permissions already configured:**
- Android: `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`
- iOS: `NSLocationWhenInUseUsageDescription`, `NSLocationAlwaysUsageDescription`

---

## 🚀 Running the App

### Prerequisites
```bash
# Install Node.js (v18+)
# Install React Native CLI
npm install -g react-native-cli

# Install CocoaPods (macOS)
sudo gem install cocoapods
```

### Install Dependencies
```bash
cd windsurf-project
npm install
```

### iOS Setup
```bash
cd ios
pod install
cd ..
```

### Run the App
```bash
# iOS
npx react-native run-ios

# Android
npx react-native run-android

# Start Metro bundler (if not auto-started)
npx react-native start
```

---

## 🔧 Troubleshooting

### Firebase Issues
- **"No Firebase App"** - Ensure `google-services.json` / `GoogleService-Info.plist` are in correct locations
- **"Permission denied"** - Check Realtime Database rules in Firebase Console

### Map Issues
- **Blank map** - Check internet connection, OpenStreetMap tiles require internet
- **Tiles not loading** - Try alternative tile provider URLs

### Build Issues
- **iOS build fails** - Run `cd ios && pod install --repo-update`
- **Android build fails** - Run `cd android && ./gradlew clean`

### Notification Issues
- **iOS notifications not working** - Ensure APNs key is uploaded to Firebase
- **Android notifications not showing** - Check notification channel settings

---

## 📋 Project Credentials Checklist

| Item | Location | Required |
|------|----------|----------|
| `google-services.json` | `android/app/` | ✅ Yes |
| `GoogleService-Info.plist` | `ios/DelhiMetroTracker/` | ✅ Yes |
| Firebase Config | `src/config/firebase.js` | ✅ Yes |
| Google Maps API Key | N/A | ❌ No (using OpenStreetMap) |
| APNs Key (iOS notifications) | Firebase Console | ⚠️ For iOS only |

---

## 💰 Cost Summary

| Service | Cost |
|---------|------|
| Firebase (Spark Plan) | **FREE** |
| OpenStreetMap | **FREE** |
| Push Notifications | **FREE** |
| Analytics | **FREE** |
| **Total** | **$0/month** |

The entire app runs on free services! 🎉
