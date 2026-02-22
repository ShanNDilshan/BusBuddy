import 'package:dartz/dartz.dart';

import '../../../../core/error/failures.dart';
import '../entities/auth_response.dart';
import '../repositories/auth_repository.dart';

/// Register UseCase
class RegisterUseCase {
  final AuthRepository repository;

  RegisterUseCase(this.repository);

  Future<Either<Failure, AuthResponse>> call({
    required String fullName,
    required String email,
    required String password,
    required int? schoolId,
  }) async {
    return await repository.register(
      fullName: fullName,
      email: email,
      password: password,
      schoolId: schoolId,
    );
  }
}
