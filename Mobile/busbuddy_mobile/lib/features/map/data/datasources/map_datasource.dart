import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/services.dart';

import '../models/school_model.dart';

class MapRemoteDataSource {
  final Dio dio;

  MapRemoteDataSource(this.dio);

  /// Fetch all schools with map data
  Future<List<SchoolModel>> getSchoolsForMap() async {
    try {
      final response = await dio.get('/api/schools/map');

      if (response.data['success'] == true) {
        final List<dynamic> data = response.data['data'] ?? [];
        return data.map((json) => SchoolModel.fromJson(json)).toList();
      } else {
        throw Exception('Failed to load schools');
      }
    } catch (e) {
      throw Exception('Error fetching schools: $e');
    }
  }

  /// Load bus routes from local JSON file
  Future<List<BusRouteModel>> getBusRoutes() async {
    try {
      final String jsonString = await rootBundle.loadString(
        'assets/data/bus_routes.json',
      );
      final Map<String, dynamic> data = json.decode(jsonString);
      final List<dynamic> routes = data['routes'] ?? [];
      return routes.map((json) => BusRouteModel.fromJson(json)).toList();
    } catch (e) {
      throw Exception('Error loading bus routes: $e');
    }
  }
}
