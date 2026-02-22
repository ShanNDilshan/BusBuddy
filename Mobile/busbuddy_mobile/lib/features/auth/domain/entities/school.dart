class School {
  final int id;
  final String name;
  final String? address;
  final double? latitude;
  final double? longitude;

  const School({
    required this.id,
    required this.name,
    this.address,
    this.latitude,
    this.longitude,
  });
}
