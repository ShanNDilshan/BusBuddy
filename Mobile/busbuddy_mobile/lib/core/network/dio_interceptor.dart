import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../storage/storage_service.dart';

/// Dio interceptor for adding auth token and handling 401 responses
class AuthInterceptor extends Interceptor {
  final Ref ref;

  AuthInterceptor(this.ref);

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    // Skip auth header for public endpoints
    if (_isPublicEndpoint(options.path)) {
      return handler.next(options);
    }

    final secureStorage = ref.read(secureStorageServiceProvider);
    final accessToken = await secureStorage.getAccessToken();

    if (accessToken != null) {
      options.headers['Authorization'] = 'Bearer $accessToken';
    }

    return handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    // Handle 401 - token expired, trigger refresh
    if (err.response?.statusCode == 401) {
      // Let the auth provider handle this via failed request
      // Don't auto-refresh here to avoid circular dependencies
    }

    return handler.next(err);
  }

  bool _isPublicEndpoint(String path) {
    const publicPaths = [
      '/api/health',
      '/api/auth/login',
      '/api/auth/register',
      '/api/auth/refresh',
      '/api/auth/logout',
      '/api/schools',
      '/api/schools/map',
    ];

    return publicPaths.any((p) => path.contains(p));
  }
}

// Provider for secure storage service
final secureStorageServiceProvider = Provider<SecureStorageService>((ref) {
  throw UnimplementedError('secureStorageServiceProvider not initialized');
});
