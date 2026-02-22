import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../domain/entities/school.dart';
import 'auth_providers.dart';

/// Provider for the list of schools
final schoolListProvider = FutureProvider<List<School>>((ref) async {
  final authRepository = ref.watch(authRepositoryProvider);
  final result = await authRepository.getSchools();

  return result.fold((failure) => throw failure.message, (schools) => schools);
});

/// Provider for the auth repository implementation
