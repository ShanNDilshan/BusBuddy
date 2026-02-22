/// App-wide constants
class AppConstants {
  AppConstants._();

  // API Endpoints
  static const String apiHealth = '/api/health';
  static const String apiRegister = '/api/auth/register';
  static const String apiLogin = '/api/auth/login';
  static const String apiRefresh = '/api/auth/refresh';
  static const String apiLogout = '/api/auth/logout';
  static const String apiSchools = '/api/schools';
  static const String apiSchoolsMap = '/api/schools/map';

  // Secure Storage Keys
  static const String keyAccessToken = 'access_token';
  static const String keyRefreshToken = 'refresh_token';
  static const String keyUserId = 'user_id';
  static const String keyUserRole = 'user_role';
  static const String keyUserEmail = 'user_email';
  static const String keyUserFullName = 'user_full_name';
  static const String keyUserSchoolId = 'user_school_id';

  // Shared Preferences Keys
  static const String keyThemeMode = 'theme_mode';
  static const String keyCachedSchools = 'cached_schools';
  static const String keyLastSchoolsFetch = 'last_schools_fetch';

  // Token Lifecycle
  static const Duration accessTokenDuration = Duration(minutes: 15);
  static const Duration refreshInterval = Duration(minutes: 10);
  static const Duration tokenRefreshBuffer = Duration(minutes: 2);

  // Network
  static const Duration connectTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
  static const Duration sendTimeout = Duration(seconds: 30);

  // Pagination
  static const int defaultPageSize = 20;

  // Map
  static const double defaultZoom = 14.0;
  static const double markerZoom = 16.0;
}

/// User Roles
class UserRole {
  static const String admin = 'ADMIN';
  static const String user = 'USER';
}
