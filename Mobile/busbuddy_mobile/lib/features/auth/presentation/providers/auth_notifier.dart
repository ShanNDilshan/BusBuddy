import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/constants/app_constants.dart';
import '../../../../core/storage/storage_service.dart';
import '../../domain/entities/user.dart';
import 'auth_providers.dart';

/// Authentication State
class AuthState {
  final User? user;
  final bool isLoading;
  final String? error;
  final bool isAuthenticated;

  const AuthState({
    this.user,
    this.isLoading = false,
    this.error,
    this.isAuthenticated = false,
  });

  AuthState copyWith({
    User? user,
    bool? isLoading,
    String? error,
    bool? isAuthenticated,
  }) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error: error,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
    );
  }
}

/// Auth Notifier - Manages authentication state
class AuthNotifier extends StateNotifier<AuthState> {
  final Ref ref;
  Timer? _refreshTimer;

  AuthNotifier(this.ref) : super(const AuthState()) {
    _initAuth();
  }

  /// Initialize authentication on app start
  Future<void> _initAuth() async {
    state = state.copyWith(isLoading: true);

    try {
      final isAuth = await ref.read(authRepositoryProvider).isAuthenticated();
      if (isAuth) {
        final userData = await _loadUserFromStorage();
        if (userData != null) {
          state = AuthState(
            user: userData,
            isAuthenticated: true,
            isLoading: false,
          );
          _startSilentRefreshTimer();
        } else {
          state = const AuthState(isLoading: false);
        }
      } else {
        state = const AuthState(isLoading: false);
      }
    } catch (e) {
      state = const AuthState(isLoading: false);
    }
  }

  /// Load user data from secure storage
  Future<User?> _loadUserFromStorage() async {
    try {
      final storage = StorageService.secure;
      final userId = await storage.getUserId();
      final userEmail = await storage.getUserEmail();
      final userFullName = await storage.getUserFullName();
      final userRole = await storage.getUserRole();
      final userSchoolId = await storage.getUserSchoolId();

      if (userId != null &&
          userEmail != null &&
          userFullName != null &&
          userRole != null) {
        return User(
          id: int.parse(userId),
          email: userEmail,
          fullName: userFullName,
          role: userRole,
          schoolId: userSchoolId != null ? int.parse(userSchoolId) : null,
        );
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  /// Login user
  Future<void> login({
    required String email,
    required String password,
    int? schoolId,
  }) async {
    state = state.copyWith(isLoading: true, error: null);

    final loginUseCase = ref.read(loginUseCaseProvider);
    final result = await loginUseCase(
      email: email,
      password: password,
      schoolId: schoolId,
    );

    result.fold(
      (failure) {
        state = AuthState(isLoading: false, error: failure.message);
      },
      (authResponse) {
        state = AuthState(
          user: authResponse.user,
          isAuthenticated: true,
          isLoading: false,
        );
        _startSilentRefreshTimer();
      },
    );
  }

  /// Register new user
  Future<void> register({
    required String fullName,
    required String email,
    required String password,
    int? schoolId,
  }) async {
    state = state.copyWith(isLoading: true, error: null);

    final registerUseCase = ref.read(registerUseCaseProvider);
    final result = await registerUseCase(
      fullName: fullName,
      email: email,
      password: password,
      schoolId: schoolId,
    );

    result.fold(
      (failure) {
        state = AuthState(isLoading: false, error: failure.message);
      },
      (authResponse) {
        state = AuthState(
          user: authResponse.user,
          isAuthenticated: true,
          isLoading: false,
        );
        _startSilentRefreshTimer();
      },
    );
  }

  /// Silent token refresh
  Future<void> silentRefresh() async {
    try {
      final refreshToken = await StorageService.secure.getRefreshToken();
      if (refreshToken == null) {
        await logout();
        return;
      }

      final refreshUseCase = ref.read(refreshTokenUseCaseProvider);
      final result = await refreshUseCase(refreshToken);

      result.fold(
        (failure) async {
          // Refresh failed, logout user
          await logout();
        },
        (authResponse) {
          // Update user if needed
          state = state.copyWith(user: authResponse.user);
        },
      );
    } catch (e) {
      await logout();
    }
  }

  /// Start silent refresh timer (every 10 minutes)
  void _startSilentRefreshTimer() {
    _refreshTimer?.cancel();
    _refreshTimer = Timer.periodic(
      AppConstants.refreshInterval,
      (_) => silentRefresh(),
    );
  }

  /// Logout user
  Future<void> logout() async {
    _refreshTimer?.cancel();

    try {
      final refreshToken = await StorageService.secure.getRefreshToken();
      if (refreshToken != null) {
        final logoutUseCase = ref.read(logoutUseCaseProvider);
        await logoutUseCase(refreshToken);
      }
    } catch (e) {
      // Ignore logout errors, clear local data anyway
    }

    // Clear all local storage
    await StorageService.clearAll();

    state = const AuthState(isAuthenticated: false);
  }

  @override
  void dispose() {
    _refreshTimer?.cancel();
    super.dispose();
  }
}

/// Auth Notifier Provider
final authNotifierProvider = StateNotifierProvider<AuthNotifier, AuthState>((
  ref,
) {
  return AuthNotifier(ref);
});

/// Convenience providers
final currentUserProvider = Provider<User?>((ref) {
  return ref.watch(authNotifierProvider).user;
});

final isAuthenticatedProvider = Provider<bool>((ref) {
  return ref.watch(authNotifierProvider).isAuthenticated;
});

final authErrorProvider = Provider<String?>((ref) {
  return ref.watch(authNotifierProvider).error;
});

final isAuthLoadingProvider = Provider<bool>((ref) {
  return ref.watch(authNotifierProvider).isLoading;
});
