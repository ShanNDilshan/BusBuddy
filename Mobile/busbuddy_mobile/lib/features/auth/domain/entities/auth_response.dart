import 'package:equatable/equatable.dart';

import 'user.dart';

/// Auth Response Entity
class AuthResponse extends Equatable {
  final User user;
  final String accessToken;
  final String refreshToken;

  const AuthResponse({
    required this.user,
    required this.accessToken,
    required this.refreshToken,
  });

  @override
  List<Object> get props => [user, accessToken, refreshToken];
}
