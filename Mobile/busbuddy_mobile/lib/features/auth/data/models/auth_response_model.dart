// ignore_for_file: invalid_annotation_target
import 'package:freezed_annotation/freezed_annotation.dart';

import '../../domain/entities/auth_response.dart';
import 'user_model.dart';

part 'auth_response_model.freezed.dart';
part 'auth_response_model.g.dart';

@freezed
class AuthResponseModel with _$AuthResponseModel {
  const AuthResponseModel._();

  const factory AuthResponseModel({
    required UserModel user,
    @JsonKey(name: 'accessToken') required String accessToken,
    @JsonKey(name: 'refreshToken') required String refreshToken,
  }) = _AuthResponseModel;

  factory AuthResponseModel.fromJson(Map<String, dynamic> json) =>
      _$AuthResponseModelFromJson(json);

  /// Convert to domain entity
  AuthResponse toEntity() => AuthResponse(
    user: user.toEntity(),
    accessToken: accessToken,
    refreshToken: refreshToken,
  );

  /// Convert from domain entity
  factory AuthResponseModel.fromEntity(AuthResponse authResponse) =>
      AuthResponseModel(
        user: UserModel.fromEntity(authResponse.user),
        accessToken: authResponse.accessToken,
        refreshToken: authResponse.refreshToken,
      );
}
