// ignore_for_file: invalid_annotation_target
import 'package:freezed_annotation/freezed_annotation.dart';

import '../../domain/entities/user.dart';

part 'user_model.freezed.dart';
part 'user_model.g.dart';

@freezed
class UserModel with _$UserModel {
  const UserModel._();

  const factory UserModel({
    required int id,
    @JsonKey(name: 'full_name') required String fullName,
    required String email,
    required String role,
    @JsonKey(name: 'school_id') int? schoolId,
  }) = _UserModel;

  factory UserModel.fromJson(Map<String, dynamic> json) =>
      _$UserModelFromJson(json);

  /// Convert to domain entity
  User toEntity() => User(
    id: id,
    fullName: fullName,
    email: email,
    role: role,
    schoolId: schoolId,
  );

  /// Convert from domain entity
  factory UserModel.fromEntity(User user) => UserModel(
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    schoolId: user.schoolId,
  );
}
