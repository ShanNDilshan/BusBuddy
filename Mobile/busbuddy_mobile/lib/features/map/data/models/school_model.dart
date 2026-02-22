// ignore_for_file: invalid_annotation_target
import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

import '../../domain/entities/school.dart';

part 'school_model.freezed.dart';
part 'school_model.g.dart';

@freezed
class SchoolModel with _$SchoolModel {
  const SchoolModel._();

  const factory SchoolModel({
    required int id,
    required String name,
    required String address,
    required double latitude,
    required double longitude,
    @JsonKey(name: 'student_count') int? studentCount,
    @JsonKey(name: 'bus_count') int? busCount,
  }) = _SchoolModel;

  factory SchoolModel.fromJson(Map<String, dynamic> json) =>
      _$SchoolModelFromJson(json);

  /// Convert to domain entity
  School toEntity() => School(
    id: id,
    name: name,
    address: address,
    latitude: latitude,
    longitude: longitude,
    studentCount: studentCount,
    busCount: busCount,
  );
}

@freezed
class BusRouteModel with _$BusRouteModel {
  const BusRouteModel._();

  const factory BusRouteModel({
    required int id,
    @JsonKey(name: 'school_id') required int schoolId,
    @JsonKey(name: 'school_name') required String schoolName,
    @JsonKey(name: 'route_name') required String routeName,
    required String color,
    required List<CoordinateModel> coordinates,
  }) = _BusRouteModel;

  factory BusRouteModel.fromJson(Map<String, dynamic> json) =>
      _$BusRouteModelFromJson(json);

  /// Convert to domain entity
  BusRoute toEntity() => BusRoute(
    id: id,
    schoolId: schoolId,
    schoolName: schoolName,
    routeName: routeName,
    color: color,
    coordinates: coordinates.map((c) => c.toLatLng()).toList(),
  );
}

@freezed
class CoordinateModel with _$CoordinateModel {
  const CoordinateModel._();

  const factory CoordinateModel({required double lat, required double lng}) =
      _CoordinateModel;

  factory CoordinateModel.fromJson(Map<String, dynamic> json) =>
      _$CoordinateModelFromJson(json);

  LatLng toLatLng() => LatLng(lat, lng);
}
