import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

import '../providers/live_map_providers.dart';
import '../widgets/map_control_buttons.dart';
import '../widgets/map_search_bar.dart';
import '../widgets/map_skeleton_loader.dart';
import '../widgets/route_card_list.dart';

/// Production-ready Live Map Screen.
///
/// Layout (Stack):
///   Google Map (full-screen background)
///   Top search bar overlay
///   Map control buttons (left + right)
///   Bottom route card list
///   Bottom nav bar — handled by MainShellPage (NOT recreated here)
///
/// State management:
///   isMapLoading / isMapError  → [mapLoadStateProvider]
///   selectedRouteId            → [selectedRouteIdProvider]
///   routes list                → [liveRoutesProvider] (local mock data)
///   markers                    → [liveRouteMarkersProvider]
class MapPage extends ConsumerStatefulWidget {
  const MapPage({super.key});

  @override
  ConsumerState<MapPage> createState() => _MapPageState();
}

class _MapPageState extends ConsumerState<MapPage>
    with SingleTickerProviderStateMixin {
  GoogleMapController? _mapController;

  /// Timer used to detect if the map fails to call onMapCreated in time.
  Timer? _mapLoadTimeout;

  /// Animation controller for cards fade-in.
  late final AnimationController _fadeController;
  late final Animation<double> _fadeAnimation;

  /// Default camera: centred on Colombo, Sri Lanka (matches mock data coords).
  static const CameraPosition _initialCamera = CameraPosition(
    target: LatLng(6.9071, 79.8712),
    zoom: 13,
  );

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  @override
  void initState() {
    super.initState();

    _fadeController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 500),
    );
    _fadeAnimation = CurvedAnimation(
      parent: _fadeController,
      curve: Curves.easeIn,
    );

    // Start a safety timeout — if the map hasn't loaded in 8 s, assume error.
    _mapLoadTimeout = Timer(const Duration(seconds: 8), () {
      if (mounted) {
        final state = ref.read(mapLoadStateProvider);
        if (state == MapLoadState.loading) {
          ref.read(mapLoadStateProvider.notifier).onMapError();
        }
      }
    });
  }

  @override
  void dispose() {
    _mapLoadTimeout?.cancel();
    _mapController?.dispose();
    _fadeController.dispose();
    super.dispose();
  }

  // ── Map callbacks ──────────────────────────────────────────────────────────

  void _onMapCreated(GoogleMapController controller) {
    _mapController = controller;
    _mapLoadTimeout?.cancel();

    // Mark map as successfully loaded.
    ref.read(mapLoadStateProvider.notifier).onMapReady();

    // Fade in the overlay cards.
    _fadeController.forward();
  }

  /// Called when a route card or marker is tapped.
  void _selectRoute(int routeId) {
    ref.read(selectedRouteIdProvider.notifier).state = routeId;

    final routes = ref.read(liveRoutesProvider);
    final route = routes.firstWhere((r) => r.id == routeId);

    // Smooth camera animation to marker
    _mapController?.animateCamera(
      CameraUpdate.newCameraPosition(
        CameraPosition(target: route.position, zoom: 16.5),
      ),
    );

    // Show info window for the marker
    _mapController?.showMarkerInfoWindow(MarkerId('route_$routeId'));
  }

  /// Reset camera to default position.
  void _resetCamera() {
    _mapController?.animateCamera(
      CameraUpdate.newCameraPosition(_initialCamera),
    );
  }

  // ── Build ──────────────────────────────────────────────────────────────────

  @override
  Widget build(BuildContext context) {
    final mapState = ref.watch(mapLoadStateProvider);
    final routes = ref.watch(liveRoutesProvider);
    final selectedId = ref.watch(selectedRouteIdProvider);
    final topPadding = MediaQuery.of(context).padding.top;

    // Build markers with tap callback
    final markers = ref.watch(liveRouteMarkersProvider(_selectRoute));

    return Scaffold(
      body: Column(
        children: [
          // ── TOP HALF: Map + overlays ─────────────────────────────────────
          Expanded(
            child: Stack(
              children: [
                // Google Map background (fills top half)
                Positioned.fill(
                  child: GoogleMap(
                    onMapCreated: _onMapCreated,
                    initialCameraPosition: _initialCamera,
                    markers: markers,
                    myLocationEnabled: false,
                    myLocationButtonEnabled: false,
                    compassEnabled: false,
                    mapToolbarEnabled: false,
                    zoomControlsEnabled: false,
                  ),
                ),

                // Skeleton overlay (loading OR error → show forever)
                if (mapState == MapLoadState.loading ||
                    mapState == MapLoadState.error)
                  const Positioned.fill(child: MapSkeletonLoader()),

                // Overlays shown only when map loaded successfully
                if (mapState == MapLoadState.success) ...[
                  // Search bar
                  Positioned(
                    top: topPadding + 12,
                    left: 0,
                    right: 0,
                    child: FadeTransition(
                      opacity: _fadeAnimation,
                      child: const MapSearchBar(),
                    ),
                  ),

                  // Map control buttons
                  MapControlButtons(
                    onExpand: _resetCamera,
                    onCompass: () {
                      _mapController?.animateCamera(
                        CameraUpdate.newCameraPosition(
                          CameraPosition(
                            target: _initialCamera.target,
                            zoom: _initialCamera.zoom,
                            bearing: 0,
                            tilt: 0,
                          ),
                        ),
                      );
                    },
                    onMyLocation: _resetCamera,
                  ),
                ],
              ],
            ),
          ),

          // ── BOTTOM HALF: White panel with scrollable cards ───────────────
          Expanded(
            child: FadeTransition(
              opacity: _fadeAnimation,
              child: Container(
                width: double.infinity,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: const BorderRadius.only(
                    topLeft: Radius.circular(20),
                    topRight: Radius.circular(20),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.08),
                      blurRadius: 12,
                      offset: const Offset(0, -3),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    // Drag handle indicator
                    Container(
                      margin: const EdgeInsets.only(top: 10, bottom: 6),
                      width: 40,
                      height: 4,
                      decoration: BoxDecoration(
                        color: const Color(0xFFD0D0D0),
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                    // Section title
                    Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 20,
                        vertical: 8,
                      ),
                      child: Row(
                        children: [
                          const Text(
                            'Active Trips',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF1A1A1A),
                            ),
                          ),
                          const Spacer(),
                          Text(
                            '${routes.length} vehicles',
                            style: TextStyle(
                              fontSize: 13,
                              color: Colors.grey.shade500,
                            ),
                          ),
                        ],
                      ),
                    ),
                    // Scrollable card list
                    Expanded(
                      child: ListView.separated(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 4,
                        ),
                        physics: const BouncingScrollPhysics(),
                        itemCount: routes.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 10),
                        itemBuilder: (context, index) {
                          final route = routes[index];
                          return RouteCard(
                            route: route,
                            isSelected: route.id == selectedId,
                            onTap: () => _selectRoute(route.id),
                          );
                        },
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
