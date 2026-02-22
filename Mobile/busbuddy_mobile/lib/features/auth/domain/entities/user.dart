import 'package:equatable/equatable.dart';

/// User Entity - Domain layer
class User extends Equatable {
  final int id;
  final String fullName;
  final String email;
  final String role;
  final int? schoolId;

  const User({
    required this.id,
    required this.fullName,
    required this.email,
    required this.role,
    this.schoolId,
  });

  bool get isAdmin => role == 'ADMIN';
  bool get isUser => role == 'USER';

  @override
  List<Object?> get props => [id, fullName, email, role, schoolId];
}
