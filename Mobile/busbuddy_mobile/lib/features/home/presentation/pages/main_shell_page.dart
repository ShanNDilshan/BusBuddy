import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../alerts/presentation/pages/alerts_page.dart';
import '../../../map/presentation/pages/map_page.dart';
import '../../../school_lookup/presentation/pages/school_lookup_page.dart';
import 'home_page.dart';

/// Provider to allow child pages to switch the active tab
final selectedTabProvider = StateProvider<int>((ref) => 0);

class MainShellPage extends ConsumerStatefulWidget {
  const MainShellPage({super.key});

  @override
  ConsumerState<MainShellPage> createState() => _MainShellPageState();
}

class _MainShellPageState extends ConsumerState<MainShellPage> {
  static const Color _activeColor = Color(0xFF4A90E2);
  static const Color _inactiveColor = Color(0xFF9E9E9E);

  // Track which pages have been visited (lazy loading)
  final Set<int> _loadedPages = {0};

  Widget _buildPage(int index) {
    switch (index) {
      case 0:
        return const HomePage();
      case 1:
        return const MapPage();
      case 2:
        return const AlertsPage();
      case 3:
        return const SchoolLookupPage();
      default:
        return const HomePage();
    }
  }

  @override
  Widget build(BuildContext context) {
    final selectedIndex = ref.watch(selectedTabProvider);

    // Mark selected page as loaded
    _loadedPages.add(selectedIndex);

    return Scaffold(
      body: IndexedStack(
        index: selectedIndex,
        children: List.generate(4, (index) {
          if (_loadedPages.contains(index)) {
            return _buildPage(index);
          }
          return const SizedBox.shrink();
        }),
      ),
      bottomNavigationBar: Container(
        height: 60,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: const BorderRadius.only(
            topLeft: Radius.circular(12),
            topRight: Radius.circular(12),
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 6,
              offset: const Offset(0, -2),
            ),
          ],
          border: const Border(
            top: BorderSide(color: Color(0xFFE0E0E0), width: 0.5),
          ),
        ),
        child: SafeArea(
          top: false,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: [
              _buildNavItem(
                icon: Icons.home_outlined,
                activeIcon: Icons.home,
                label: 'Home',
                index: 0,
              ),
              _buildNavItem(
                icon: Icons.map_outlined,
                activeIcon: Icons.map,
                label: 'Live Map',
                index: 1,
              ),
              _buildNavItem(
                icon: Icons.notifications_none,
                activeIcon: Icons.notifications,
                label: 'Alerts',
                index: 2,
              ),
              _buildNavItem(
                icon: Icons.search_outlined,
                activeIcon: Icons.search,
                label: 'Lookups',
                index: 3,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem({
    required IconData icon,
    required IconData activeIcon,
    required String label,
    required int index,
  }) {
    final selectedIndex = ref.watch(selectedTabProvider);
    final bool isActive = selectedIndex == index;
    final Color color = isActive ? _activeColor : _inactiveColor;

    return GestureDetector(
      onTap: () => ref.read(selectedTabProvider.notifier).state = index,
      behavior: HitTestBehavior.opaque,
      child: SizedBox(
        width: MediaQuery.of(context).size.width / 4,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(isActive ? activeIcon : icon, size: 20, color: color),
            const SizedBox(height: 2),
            Text(
              label,
              style: TextStyle(
                color: color,
                fontSize: 9,
                fontWeight: isActive ? FontWeight.w600 : FontWeight.w400,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
