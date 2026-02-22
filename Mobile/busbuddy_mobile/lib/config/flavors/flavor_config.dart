enum Flavor {
  dev,
  staging,
  qa,
  prod;

  bool get isDev => this == Flavor.dev;
  bool get isStaging => this == Flavor.staging;
  bool get isQa => this == Flavor.qa;
  bool get isProd => this == Flavor.prod;
}

class FlavorConfig {
  final Flavor flavor;
  final String baseUrl;
  final String name;

  const FlavorConfig({
    required this.flavor,
    required this.baseUrl,
    required this.name,
  });

  static FlavorConfig? _instance;

  static FlavorConfig get instance {
    assert(_instance != null, 'FlavorConfig not initialized!');
    return _instance!;
  }

  static void initialize({
    required Flavor flavor,
    required String baseUrl,
    required String name,
  }) {
    _instance = FlavorConfig(flavor: flavor, baseUrl: baseUrl, name: name);
  }
}
