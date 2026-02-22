import 'package:google_maps_flutter/google_maps_flutter.dart';

/// School entity for domain layer
class School {
  final int id;
  final String name;
  final String address;
  final double latitude;
  final double longitude;
  final int? studentCount;
  final int? busCount;

  const School({
    required this.id,
    required this.name,
    required this.address,
    required this.latitude,
    required this.longitude,
    this.studentCount,
    this.busCount,
  });

  LatLng get location => LatLng(latitude, longitude);
}

/// Bus Route entity
class BusRoute {
  final int id;
  final int schoolId;
  final String schoolName;
  final String routeName;
  final String color;
  final List<LatLng> coordinates;

  const BusRoute({
    required this.id,
    required this.schoolId,
    required this.schoolName,
    required this.routeName,
    required this.color,
    required this.coordinates,
  });
}
