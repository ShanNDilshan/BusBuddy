# BusBuddy Mobile - Setup Guide

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running the App](#running-the-app)
5. [Building for Production](#building-for-production)
6. [Project Structure](#project-structure)
7. [Architecture](#architecture)

---

## Prerequisites

### Required Software

- **Flutter SDK**: 3.32.8 (stable)
- **Dart SDK**: 3.8.1
- **Android Studio** / **Xcode** (for device emulation)
- **VS Code** / **Android Studio** (IDE)
- **Git**

### Verify Installation

```bash
flutter --version
# Flutter 3.32.8 • Dart 3.8.1

dart --version
# Dart SDK version: 3.8.1

flutter doctor
# Should show no critical issues
```

---

## Installation

### 1. Clone & Navigate

```bash
cd F:\alitech-asi\Mobile\busbuddy_mobile
```

### 2. Install Dependencies

```bash
flutter pub get
```

### 3. Generate Code

```bash
# Generate environment config files
flutter pub run build_runner build --delete-conflicting-outputs

# Or watch for changes during development
flutter pub run build_runner watch --delete-conflicting-outputs
```

---

## Configuration

### 1. Environment Files

Copy the example environment file:

```bash
cp .env.example .env.dev
cp .env.example .env.prod
cp .env.example .env.stag
cp .env.example .env.qa
```

Edit each file with appropriate values:

**.env.dev** (Development)

```env
BASE_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=AIzaSyAEVhKyrjd3cmpVNa8jzq6ZuV6AQjB0r08
ENV_NAME=development
```

**.env.prod** (Production)

```env
BASE_URL=https://api.busbuddy.com
GOOGLE_MAPS_API_KEY=YOUR_PRODUCTION_API_KEY
ENV_NAME=production
```

### 2. Android Configuration

**Enable Google Maps (Android)**

Edit `android/app/src/main/AndroidManifest.xml`:

```xml
<application>
    ...
    <meta-data
        android:name="com.google.android.geo.API_KEY"
        android:value="AIzaSyAEVhKyrjd3cmpVNa8jzq6ZuV6AQjB0r08"/>
</application>
```

### 3. iOS Configuration

**Enable Google Maps (iOS)**

Edit `ios/Runner/AppDelegate.swift`:

```swift
import GoogleMaps

@UIApplicationMain
@objc class AppDelegate: FlutterAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    GMSServices.provideAPIKey("AIzaSyAEVhKyrjd3cmpVNa8jzq6ZuV6AQjB0r08")
    GeneratedPluginRegistrant.register(with: self)
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
}
```

Update `ios/Runner/Info.plist`:

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>This app needs location access to show your position on the map</string>
```

---

## Running the App

### Development Flavor

```bash
flutter run --flavor dev --target lib/main_dev.dart
```

### Staging Flavor

```bash
flutter run --flavor staging --target lib/main_stag.dart
```

### QA Flavor

```bash
flutter run --flavor qa --target lib/main_qa.dart
```

### Production Flavor

```bash
flutter run --flavor prod --target lib/main_prod.dart
```

### Run on Specific Device

```bash
# List all devices
flutter devices

# Run on specific device
flutter run --flavor dev -d <device-id> --target lib/main_dev.dart
```

---

## Building for Production

### Android APK

```bash
flutter build apk --flavor prod --target lib/main_prod.dart --release
# Output: build/app/outputs/flutter-apk/app-prod-release.apk
```

### Android App Bundle (recommended for Play Store)

```bash
flutter build appbundle --flavor prod --target lib/main_prod.dart --release
# Output: build/app/outputs/bundle/prodRelease/app-prod-release.aab
```

### iOS

```bash
flutter build ios --flavor prod --target lib/main_prod.dart --release
# Then use Xcode to create archive and upload to App Store
```

---

## Project Structure

```
lib/
├── core/                        # Core utilities & shared code
│   ├── constants/              # App-wide constants
│   ├── error/                  # Error handling (failures, exceptions)
│   ├── network/                # Dio client & interceptors
│   ├── storage/                # Secure storage & preferences
│   ├── theme/                  # App theme configuration
│   ├── utils/                  # Helper functions
│   └── widgets/                # Reusable UI components
│
├── config/                      # App configuration
│   ├── env/                    # Environment variables
│   └── flavors/                # Flavor configuration
│
├── features/                    # Feature modules (Clean Architecture)
│   ├── auth/                   # Authentication
│   │   ├── data/              # Data sources, models, repositories
│   │   ├── domain/            # Entities, use cases, repository contracts
│   │   └── presentation/      # UI, state management (Riverpod)
│   ├── home/                   # Home dashboard
│   ├── map/                    # Google Maps integration
│   ├── alerts/                 # Alerts/Notifications
│   └── lookups/                # School search/lookup
│
├── main_dev.dart               # Development entry point
├── main_stag.dart              # Staging entry point
├── main_qa.dart                # QA entry point
└── main_prod.dart              # Production entry point
```

---

## Architecture

### Clean Architecture Layers

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (UI, Widgets, Riverpod Providers)      │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│          Domain Layer                    │
│  (Entities, UseCases, Repository Contracts) │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│           Data Layer                     │
│ (Models, Remote/Local DataSources,       │
│  Repository Implementations)             │
└───────────────────────────────────────────┘
```

### Key Principles

- SOLID principles
- Single Responsibility
- Dependency Inversion
- Separation of Concerns
- Testability

---

## Security Features

| Feature              | Implementation                              |
| -------------------- | ------------------------------------------- |
| **Token Storage**    | `flutter_secure_storage` for refresh tokens |
| **In-Memory Tokens** | Access tokens kept in Riverpod state only   |
| **Auto-Refresh**     | Silent token refresh every 10 minutes       |
| **Role Validation**  | CLIENT-SIDE: Reject ADMIN logins            |
| **Secure Logout**    | Clear all sensitive data from storage       |

---

## Data Sync Strategy

### Silent Refresh Flow (Every 10 Minutes)

```
Timer (10 min) → Call /api/auth/refresh → Update tokens
              → Re-fetch /api/schools/map → Compare with cache
              → Update Riverpod state if changed
```

### On App Launch

```
Show Loading → Check secure storage for refresh token
            ├─ Token exists?
            │   ├─ YES: Call /api/auth/refresh
            │   │       ├─ Valid & role==USER? → Home Screen
            │   │       └─ Invalid/Admin? → Login Screen
            │   └─ NO: Login Screen
            └─ Show Error: Login Screen
```

---

## Testing

### Unit Tests

```bash
flutter test
```

### Widget Tests

```bash
flutter test test/widget_test.dart
```

### Integration Tests

```bash
flutter test integration_test/
```

---

## Troubleshooting

### Issue: "Gradle build failed"

```bash
cd android
./gradlew clean
cd ..
flutter clean
flutter pub get
```

### Issue: "CocoaPods not found"

```bash
sudo gem install cocoapods
cd ios
pod install
cd ..
```

### Issue: "Google Maps not showing"

- Verify API key is correct
- Enable "Maps SDK for Android/iOS" in Google Cloud Console
- Check billing is enabled for Google Cloud project

### Issue: "Code generation failed"

Make sure all `.env.*` files exist, then run:

```bash
flutter pub run build_runner clean
flutter pub run build_runner build --delete-conflicting-outputs
```

---

## Additional Resources

- [Flutter Documentation](https://docs.flutter.dev/)
- [Riverpod Documentation](https://riverpod.dev/)
- [Google Maps Flutter](https://pub.dev/packages/google_maps_flutter)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

---

## Developed By

**AI Lithuania Technology (AIL Tech) - Technical Assessment Project**

For questions and support, contact your technical lead.
