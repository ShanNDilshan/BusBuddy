# BusBuddy Mobile

**School Bus Management & Tracking Platform - Mobile Application**

Flutter-based mobile application for students and parents to track school buses in real-time, built with Clean Architecture and enterprise-level security practices.

---

## Features

### Implemented

- **Authentication System**
  - Login with school selection
  - User registration
  - Secure token lifecycle management
  - Auto-refresh every 10 minutes
  - Role-based access (USER only, rejects ADMIN)
- **Home Dashboard**
  - Welcome screen with user info
  - School statistics cards
  - Quick access navigation

- **Live Map**
  - Google Maps integration
  - School markers with info cards
  - Bus route polylines
  - Interactive marker selection

- **Alerts**
  - Empty state implementation
  - Ready for notifications integration

- **School Lookup/Search**
  - Search schools by name
  - Cached data for offline support
  - Tap to view on map

### Architecture

- **Clean Architecture** (Data → Domain → Presentation)
- **SOLID Principles**
- **Feature-based structure**
- **Riverpod** for state management
- **Dio** for networking with interceptors
- **flutter_secure_storage** for sensitive data
- **Multiple environment flavors** (dev, staging, qa, prod)

---

## Quick Start

### Prerequisites

- Flutter 3.32.8+
- Dart 3.8.1+
- Android Studio / Xcode

### Installation

```bash
cd Mobile/busbuddy_mobile
flutter pub get
flutter pub run build_runner build --delete-conflicting-outputs
```

### Run

```bash
# Development
flutter run --flavor dev --target lib/main_dev.dart

# Production
flutter run --flavor prod --target lib/main_prod.dart
```

**See [SETUP.md](SETUP.md) for detailed instructions**

---

## Project Structure

```
lib/
├── core/                    # Shared utilities
│   ├── constants/           # App constants
│   ├── error/               # Error handling
│   ├── network/             # Dio client
│   ├── storage/             # Secure storage
│   ├── theme/               # Material Design theme
│   └── widgets/             # Reusable widgets
│
├── config/                   # Configuration
│   ├── env/                 # Environment variables
│   └── flavors/             # Flavor setup
│
├── features/                 # Feature modules
│   ├── auth/                # Authentication
│   │   ├── data/           # API & models
│   │   ├── domain/         # Business logic
│   │   └── presentation/   # UI & state
│   ├── home/                # Dashboard
│   ├── map/                 # Google Maps
│   ├── alerts/              # Notifications
│   └── lookups/             # School search
│
└── main_*.dart              # Flavor entry points
```

---

## Security

| Feature          | Implementation               |
| ---------------- | ---------------------------- |
| Password Hashing | bcrypt (server-side)         |
| Token Storage    | flutter_secure_storage       |
| Token Lifecycle  | 15-min access, 7-day refresh |
| Auto-Refresh     | Every 10 minutes             |
| Role Validation  | CLIENT: Rejects ADMIN role   |
| Secure Logout    | Clears all cached data       |

---

## Backend Integration

### API Endpoints Used

| Method | Endpoint             | Purpose                  |
| ------ | -------------------- | ------------------------ |
| POST   | `/api/auth/register` | User registration        |
| POST   | `/api/auth/login`    | Authentication           |
| POST   | `/api/auth/refresh`  | Token rotation           |
| POST   | `/api/auth/logout`   | Session termination      |
| GET    | `/api/schools`       | Fetch all schools        |
| GET    | `/api/schools/map`   | Schools with user counts |

**Backend:** Node.js + Express + Supabase PostgreSQL

---

**Built with love for AIL Technology - February 2026**
