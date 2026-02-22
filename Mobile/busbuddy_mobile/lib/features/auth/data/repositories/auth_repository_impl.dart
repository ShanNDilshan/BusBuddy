import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';

import '../../../../core/error/exceptions.dart';
import '../../../../core/error/failures.dart';
import '../../../../core/storage/storage_service.dart';
import '../../domain/entities/auth_response.dart';
import '../../domain/entities/user.dart';
import '../../domain/entities/school.dart';
import '../../domain/repositories/auth_repository.dart';
import '../datasources/auth_remote_datasource.dart';

class AuthRepositoryImpl implements AuthRepository {
  final AuthRemoteDataSource remoteDataSource;
  final SecureStorageService secureStorage;

  AuthRepositoryImpl({
    required this.remoteDataSource,
    required this.secureStorage,
  });

  @override
  Future<Either<Failure, AuthResponse>> login({
    required String email,
    required String password,
    required int? schoolId,
  }) async {
    try {
      final authResponseModel = await remoteDataSource.login(
        email: email,
        password: password,
        schoolId: schoolId,
      );

      final authResponse = authResponseModel.toEntity();

      // CLIENT-SIDE: Reject ADMIN role
      if (authResponse.user.role == 'ADMIN') {
        return const Left(
          AuthFailure('Admin accounts cannot use the mobile app'),
        );
      }

      // Store tokens and user data securely
      await secureStorage.saveAccessToken(authResponse.accessToken);
      await secureStorage.saveRefreshToken(authResponse.refreshToken);
      await secureStorage.saveUserId(authResponse.user.id.toString());
      await secureStorage.saveUserRole(authResponse.user.role);
      await secureStorage.saveUserEmail(authResponse.user.email);
      await secureStorage.saveUserFullName(authResponse.user.fullName);
      if (authResponse.user.schoolId != null) {
        await secureStorage.saveUserSchoolId(
          authResponse.user.schoolId.toString(),
        );
      }

      return Right(authResponse);
    } on AuthException catch (e) {
      return Left(AuthFailure(e.message));
    } on ServerException catch (e) {
      return Left(ServerFailure(e.message));
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return const Left(AuthFailure('Invalid email or password'));
      }
      return Left(ServerFailure(e.message ?? 'Network error'));
    } catch (e) {
      return Left(UnexpectedFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, AuthResponse>> register({
    required String fullName,
    required String email,
    required String password,
    required int? schoolId,
  }) async {
    try {
      await remoteDataSource.register(
        fullName: fullName,
        email: email,
        password: password,
        schoolId: schoolId,
      );

      // Auto-login after registration
      return await login(email: email, password: password, schoolId: schoolId);
    } on AuthException catch (e) {
      return Left(AuthFailure(e.message));
    } on ServerException catch (e) {
      return Left(ServerFailure(e.message));
    } on DioException catch (e) {
      if (e.response?.statusCode == 409) {
        return const Left(AuthFailure('Email already exists'));
      }
      return Left(ServerFailure(e.message ?? 'Network error'));
    } catch (e) {
      return Left(UnexpectedFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, AuthResponse>> refreshToken(
    String refreshToken,
  ) async {
    try {
      final authResponseModel = await remoteDataSource.refreshToken(
        refreshToken,
      );
      final authResponse = authResponseModel.toEntity();

      // Update stored tokens
      await secureStorage.saveAccessToken(authResponse.accessToken);
      await secureStorage.saveRefreshToken(authResponse.refreshToken);

      return Right(authResponse);
    } on AuthException catch (e) {
      // Clear invalid tokens
      await secureStorage.clearAll();
      return Left(AuthFailure(e.message));
    } on ServerException catch (e) {
      return Left(ServerFailure(e.message));
    } catch (e) {
      return Left(UnexpectedFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> logout(String refreshToken) async {
    try {
      await remoteDataSource.logout(refreshToken);
      await secureStorage.clearAll();
      return const Right(null);
    } on ServerException catch (e) {
      // Even if server logout fails, clear local storage
      await secureStorage.clearAll();
      return Left(ServerFailure(e.message));
    } catch (e) {
      await secureStorage.clearAll();
      return Left(UnexpectedFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, User>> getCurrentUser() async {
    try {
      final userModel = await remoteDataSource.getCurrentUser();
      return Right(userModel.toEntity());
    } on AuthException catch (e) {
      return Left(AuthFailure(e.message));
    } on ServerException catch (e) {
      return Left(ServerFailure(e.message));
    } catch (e) {
      return Left(UnexpectedFailure(e.toString()));
    }
  }

  @override
  Future<bool> isAuthenticated() async {
    try {
      final accessToken = await secureStorage.getAccessToken();
      final refreshToken = await secureStorage.getRefreshToken();
      return accessToken != null && refreshToken != null;
    } catch (e) {
      return false;
    }
  }

  @override
  Future<Either<Failure, List<School>>> getSchools() async {
    try {
      final schoolModels = await remoteDataSource.getSchools();
      return Right(schoolModels.map((model) => model.toEntity()).toList());
    } on ServerException catch (e) {
      return Left(ServerFailure(e.message));
    } on DioException catch (e) {
      return Left(ServerFailure(e.message ?? 'Network error'));
    } catch (e) {
      return Left(UnexpectedFailure(e.toString()));
    }
  }
}
