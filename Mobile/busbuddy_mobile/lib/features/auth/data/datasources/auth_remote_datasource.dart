import 'package:dio/dio.dart';

import '../../../../core/error/exceptions.dart';
import '../models/auth_response_model.dart';
import '../models/school_model.dart';
import '../models/user_model.dart';

/// Remote data source for authentication operations
class AuthRemoteDataSource {
  final Dio dio;

  AuthRemoteDataSource(this.dio);

  /// Login user
  Future<AuthResponseModel> login({
    required String email,
    required String password,
    int? schoolId,
  }) async {
    try {
      final response = await dio.post(
        '/api/auth/login',
        data: {
          'email': email,
          'password': password,
          if (schoolId != null) 'school_id': schoolId,
        },
      );

      if (response.data['success'] == true) {
        return AuthResponseModel.fromJson(response.data['data']);
      } else {
        throw ServerException(response.data['message'] ?? 'Login failed');
      }
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        throw AuthException('Invalid email or password');
      }
      throw ServerException(e.message ?? 'Network error');
    } catch (e) {
      throw ServerException(e.toString());
    }
  }

  /// Register new user
  Future<UserModel> register({
    required String fullName,
    required String email,
    required String password,
    int? schoolId,
  }) async {
    try {
      final response = await dio.post(
        '/api/auth/register',
        data: {
          'full_name': fullName,
          'email': email,
          'password': password,
          if (schoolId != null) 'school_id': schoolId,
        },
      );

      if (response.data['success'] == true) {
        return UserModel.fromJson(response.data['data']);
      } else {
        throw ServerException(
          response.data['message'] ?? 'Registration failed',
        );
      }
    } on DioException catch (e) {
      if (e.response?.statusCode == 409) {
        throw AuthException('Email already exists');
      }
      throw ServerException(e.message ?? 'Network error');
    } catch (e) {
      throw ServerException(e.toString());
    }
  }

  /// Refresh access token
  Future<AuthResponseModel> refreshToken(String refreshToken) async {
    try {
      final response = await dio.post(
        '/api/auth/refresh',
        data: {'refreshToken': refreshToken},
      );

      if (response.data['success'] == true) {
        return AuthResponseModel.fromJson(response.data['data']);
      } else {
        throw AuthException('Token refresh failed');
      }
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        throw AuthException('Invalid refresh token');
      }
      throw ServerException(e.message ?? 'Network error');
    } catch (e) {
      throw ServerException(e.toString());
    }
  }

  /// Logout user
  Future<void> logout(String refreshToken) async {
    try {
      final response = await dio.post(
        '/api/auth/logout',
        data: {'refreshToken': refreshToken},
      );

      if (response.data['success'] != true) {
        throw ServerException('Logout failed');
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Network error');
    } catch (e) {
      throw ServerException(e.toString());
    }
  }

  /// Get current user info
  Future<UserModel> getCurrentUser() async {
    try {
      final response = await dio.get('/api/auth/me');

      if (response.data['success'] == true) {
        return UserModel.fromJson(response.data['data']);
      } else {
        throw ServerException('Failed to get user info');
      }
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        throw AuthException('Unauthorized');
      }
      throw ServerException(e.message ?? 'Network error');
    } catch (e) {
      throw ServerException(e.toString());
    }
  }

  /// Get list of schools
  Future<List<SchoolModel>> getSchools() async {
    try {
      final response = await dio.get('/api/schools');

      if (response.data['success'] == true) {
        final List<dynamic> data = response.data['data'];
        return data.map((json) => SchoolModel.fromJson(json)).toList();
      } else {
        throw ServerException(
          response.data['message'] ?? 'Failed to get schools',
        );
      }
    } on DioException catch (e) {
      throw ServerException(e.message ?? 'Network error');
    } catch (e) {
      throw ServerException(e.toString());
    }
  }
}
