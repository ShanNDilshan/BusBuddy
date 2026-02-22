import '../../domain/entities/school.dart';

class SchoolModel extends School {
  const SchoolModel({
    required super.id,
    required super.name,
    super.address,
    super.latitude,
    super.longitude,
  });

  factory SchoolModel.fromJson(Map<String, dynamic> json) {
    return SchoolModel(
      id: json['id'] as int,
      name: json['name'] as String,
      address: json['address'] as String?,
      latitude: json['latitude'] != null
          ? (json['latitude'] as num).toDouble()
          : null,
      longitude: json['longitude'] != null
          ? (json['longitude'] as num).toDouble()
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'address': address,
      'latitude': latitude,
      'longitude': longitude,
    };
  }

  School toEntity() => School(
    id: id,
    name: name,
    address: address,
    latitude: latitude,
    longitude: longitude,
  );
}
