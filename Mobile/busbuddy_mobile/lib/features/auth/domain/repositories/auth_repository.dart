import 'package:dartz/dartz.dart';

import '../../../../core/error/failures.dart';
import '../entities/school.dart';
import '../entities/auth_response.dart';
import '../entities/user.dart';

/// Authentication Repository Interface
abstract class AuthRepository {
  Future<Either<Failure, AuthResponse>> login({
    required String email,
    required String password,
    required int? schoolId,
  });

  Future<Either<Failure, AuthResponse>> register({
    required String fullName,
    required String email,
    required String password,
    required int? schoolId,
  });

  Future<Either<Failure, AuthResponse>> refreshToken(String refreshToken);

  Future<Either<Failure, void>> logout(String refreshToken);

  Future<Either<Failure, User>> getCurrentUser();

  Future<Either<Failure, List<School>>> getSchools();

  Future<bool> isAuthenticated();
}
