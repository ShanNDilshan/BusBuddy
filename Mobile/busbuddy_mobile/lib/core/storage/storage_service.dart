import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Secure Storage Service - for sensitive data (tokens, credentials)
class SecureStorageService {
  final FlutterSecureStorage _secureStorage;

  SecureStorageService(this._secureStorage);

  // Token Management
  Future<void> saveAccessToken(String token) async {
    await _secureStorage.write(key: 'access_token', value: token);
  }

  Future<String?> getAccessToken() async {
    return await _secureStorage.read(key: 'access_token');
  }

  Future<void> saveRefreshToken(String token) async {
    await _secureStorage.write(key: 'refresh_token', value: token);
  }

  Future<String?> getRefreshToken() async {
    return await _secureStorage.read(key: 'refresh_token');
  }

  // User Data
  Future<void> saveUserId(String id) async {
    await _secureStorage.write(key: 'user_id', value: id);
  }

  Future<String?> getUserId() async {
    return await _secureStorage.read(key: 'user_id');
  }

  Future<void> saveUserRole(String role) async {
    await _secureStorage.write(key: 'user_role', value: role);
  }

  Future<String?> getUserRole() async {
    return await _secureStorage.read(key: 'user_role');
  }

  Future<void> saveUserEmail(String email) async {
    await _secureStorage.write(key: 'user_email', value: email);
  }

  Future<String?> getUserEmail() async {
    return await _secureStorage.read(key: 'user_email');
  }

  Future<void> saveUserFullName(String name) async {
    await _secureStorage.write(key: 'user_full_name', value: name);
  }

  Future<String?> getUserFullName() async {
    return await _secureStorage.read(key: 'user_full_name');
  }

  Future<void> saveUserSchoolId(String schoolId) async {
    await _secureStorage.write(key: 'user_school_id', value: schoolId);
  }

  Future<String?> getUserSchoolId() async {
    return await _secureStorage.read(key: 'user_school_id');
  }

  // Clear all secure data
  Future<void> clearAll() async {
    await _secureStorage.deleteAll();
  }

  // Clear specific keys
  Future<void> deleteKey(String key) async {
    await _secureStorage.delete(key: key);
  }
}

/// Preferences Service - for non-sensitive settings
class PreferencesService {
  final SharedPreferences _prefs;

  PreferencesService(this._prefs);

  // Theme
  Future<bool> saveThemeMode(String mode) async {
    return await _prefs.setString('theme_mode', mode);
  }

  String? getThemeMode() {
    return _prefs.getString('theme_mode');
  }

  // Cached Data
  Future<bool> saveCachedSchools(String json) async {
    return await _prefs.setString('cached_schools', json);
  }

  String? getCachedSchools() {
    return _prefs.getString('cached_schools');
  }

  Future<bool> saveLastSchoolsFetch(int timestamp) async {
    return await _prefs.setInt('last_schools_fetch', timestamp);
  }

  int? getLastSchoolsFetch() {
    return _prefs.getInt('last_schools_fetch');
  }

  // Clear all preferences
  Future<bool> clearAll() async {
    return await _prefs.clear();
  }
}

/// Storage Service - Unified interface for storage operations
class StorageService {
  static SecureStorageService? _secure;
  static PreferencesService? _preferences;

  static SecureStorageService get secure {
    assert(
      _secure != null,
      'StorageService not initialized. Call init() first.',
    );
    return _secure!;
  }

  static PreferencesService get preferences {
    assert(
      _preferences != null,
      'StorageService not initialized. Call init() first.',
    );
    return _preferences!;
  }

  /// Initialize storage services
  static Future<void> init() async {
    const secureStorage = FlutterSecureStorage(
      aOptions: AndroidOptions(encryptedSharedPreferences: true),
    );
    final prefs = await SharedPreferences.getInstance();

    _secure = SecureStorageService(secureStorage);
    _preferences = PreferencesService(prefs);
  }

  /// Clear all storage
  static Future<void> clearAll() async {
    await _secure?.clearAll();
    await _preferences?.clearAll();
  }
}
