import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

import '../../data/repositories/mock_route_repository.dart';

// ─── Repository provider ─────────────────────────────────────────────────────
final mockRouteRepositoryProvider = Provider<MockRouteRepository>((ref) {
  return MockRouteRepository();
});

// ─── Routes list provider (local data, never fails) ─────────────────────────
final liveRoutesProvider = Provider<List<LiveRoute>>((ref) {
  return ref.read(mockRouteRepositoryProvider).getRoutes();
});

// ─── Selected route state ────────────────────────────────────────────────────
final selectedRouteIdProvider = StateProvider<int?>((ref) => null);

// ─── Map loading / error state ───────────────────────────────────────────────
/// Tracks whether the Google Map widget has finished loading.
enum MapLoadState { loading, success, error }

class MapLoadNotifier extends StateNotifier<MapLoadState> {
  MapLoadNotifier() : super(MapLoadState.loading);

  void onMapReady() => state = MapLoadState.success;
  void onMapError() => state = MapLoadState.error;
}

final mapLoadStateProvider =
    StateNotifierProvider<MapLoadNotifier, MapLoadState>((ref) {
      return MapLoadNotifier();
    });

// ─── Markers built from mock data ────────────────────────────────────────────
/// Build a set of markers. The onTap callback for each marker is handled
/// in the widget because it needs to call `animateCamera` and update state.
final liveRouteMarkersProvider =
    Provider.family<Set<Marker>, void Function(int)>((ref, onMarkerTap) {
      final routes = ref.watch(liveRoutesProvider);
      final selectedId = ref.watch(selectedRouteIdProvider);

      return routes.map((route) {
        final isSelected = route.id == selectedId;
        return Marker(
          markerId: MarkerId('route_${route.id}'),
          position: route.position,
          icon: BitmapDescriptor.defaultMarkerWithHue(
            isSelected ? BitmapDescriptor.hueOrange : BitmapDescriptor.hueRed,
          ),
          zIndex: isSelected ? 2 : 1,
          infoWindow: InfoWindow(
            title: route.routeName,
            snippet: '${route.driver}  •  ${route.status}',
          ),
          onTap: () => onMarkerTap(route.id),
        );
      }).toSet();
    });
