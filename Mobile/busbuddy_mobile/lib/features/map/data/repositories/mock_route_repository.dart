import 'package:google_maps_flutter/google_maps_flutter.dart';

/// Local mock route data model for the Live Map screen.
/// All data is stored in-app — no API calls needed.
class LiveRoute {
  final int id;
  final String routeName;
  final String driver;
  final String status; // "Running" or "Stopped"
  final double lat;
  final double lng;
  final String nextStop;
  final String passengers;

  const LiveRoute({
    required this.id,
    required this.routeName,
    required this.driver,
    required this.status,
    required this.lat,
    required this.lng,
    required this.nextStop,
    required this.passengers,
  });

  LatLng get position => LatLng(lat, lng);

  bool get isRunning => status == 'Running';
}

/// Mock repository that provides locally stored route data.
/// This data never comes from a network call.
class MockRouteRepository {
  /// Returns a fixed set of mock routes with Sri Lankan locations.
  List<LiveRoute> getRoutes() {
    return const [
      LiveRoute(
        id: 1,
        routeName: 'Colombo Fort Route',
        driver: 'DJ - Kamal Perera',
        status: 'Running',
        lat: 6.9344,
        lng: 79.8428,
        nextStop: 'Fort Railway Station',
        passengers: '15/18 onboard',
      ),
      LiveRoute(
        id: 2,
        routeName: 'Nugegoda Route',
        driver: 'DJ - Nimal Silva',
        status: 'Stopped',
        lat: 6.8722,
        lng: 79.8889,
        nextStop: 'Nugegoda Junction',
        passengers: '12/20 onboard',
      ),
      LiveRoute(
        id: 3,
        routeName: 'Bambalapitiya Route',
        driver: 'DJ - Ruwan Fernando',
        status: 'Running',
        lat: 6.8935,
        lng: 79.8556,
        nextStop: 'Bambalapitiya Flats',
        passengers: '8/15 onboard',
      ),
      LiveRoute(
        id: 4,
        routeName: 'Rajagiriya Route',
        driver: 'DJ - Saman Kumara',
        status: 'Running',
        lat: 6.9074,
        lng: 79.8960,
        nextStop: 'Parliament Roundabout',
        passengers: '18/22 onboard',
      ),
      LiveRoute(
        id: 5,
        routeName: 'Dehiwala Route',
        driver: 'DJ - Priyantha Bandara',
        status: 'Stopped',
        lat: 6.8559,
        lng: 79.8650,
        nextStop: 'Dehiwala Zoo Rd',
        passengers: '5/16 onboard',
      ),
      LiveRoute(
        id: 6,
        routeName: 'Borella Express',
        driver: 'DJ - Chaminda Jayasinghe',
        status: 'Running',
        lat: 6.9174,
        lng: 79.8774,
        nextStop: 'Borella Junction',
        passengers: '20/24 onboard',
      ),
    ];
  }
}
