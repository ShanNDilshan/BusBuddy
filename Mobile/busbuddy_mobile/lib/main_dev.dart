import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'app.dart';
import 'config/env/env.dart';
import 'config/flavors/flavor_config.dart';
import 'core/storage/storage_service.dart';

/// Development Flavor Entry Point
void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize flavor configuration
  FlavorConfig.initialize(
    flavor: Flavor.dev,
    baseUrl: Env.baseUrl,
    name: Env.envName,
  );

  // Initialize storage service
  await StorageService.init();

  // Run app with Riverpod
  runApp(const ProviderScope(child: BusBuddyApp()));
}
