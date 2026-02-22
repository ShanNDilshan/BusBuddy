import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

import '../../../../core/network/dio_client.dart';
import '../../data/datasources/map_datasource.dart';
import '../../domain/entities/school.dart';

// Data source provider
final mapDataSourceProvider = Provider<MapRemoteDataSource>((ref) {
  return MapRemoteDataSource(ref.read(dioProvider));
});

// Schools provider
final schoolsProvider = FutureProvider<List<School>>((ref) async {
  final dataSource = ref.read(mapDataSourceProvider);
  final models = await dataSource.getSchoolsForMap();
  return models.map((m) => m.toEntity()).toList();
});

// Bus routes provider
final busRoutesProvider = FutureProvider<List<BusRoute>>((ref) async {
  final dataSource = ref.read(mapDataSourceProvider);
  final models = await dataSource.getBusRoutes();
  return models.map((m) => m.toEntity()).toList();
});

// Markers provider
final schoolMarkersProvider = Provider<Set<Marker>>((ref) {
  final schoolsAsync = ref.watch(schoolsProvider);

  return schoolsAsync.when(
    data: (schools) {
      return schools.map((school) {
        return Marker(
          markerId: MarkerId('school_${school.id}'),
          position: school.location,
          infoWindow: InfoWindow(title: school.name, snippet: school.address),
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueRed),
        );
      }).toSet();
    },
    loading: () => {},
    error: (_, __) => {},
  );
});

// Polylines provider
final routePolylinesProvider = Provider<Set<Polyline>>((ref) {
  final routesAsync = ref.watch(busRoutesProvider);

  return routesAsync.when(
    data: (routes) {
      return routes.map((route) {
        return Polyline(
          polylineId: PolylineId('route_${route.id}'),
          points: route.coordinates,
          color: _parseColor(route.color),
          width: 4,
          patterns: [PatternItem.dash(20), PatternItem.gap(10)],
        );
      }).toSet();
    },
    loading: () => {},
    error: (_, __) => {},
  );
});

// Helper function to parse hex color
Color _parseColor(String hexColor) {
  hexColor = hexColor.replaceAll('#', '');
  if (hexColor.length == 6) {
    hexColor = 'FF$hexColor';
  }
  return Color(int.parse(hexColor, radix: 16));
}
