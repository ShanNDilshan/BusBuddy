import 'package:flutter/material.dart';

import '../../data/repositories/mock_route_repository.dart';

/// Scrollable bottom card list showing live route info.
/// Tapping a card fires [onCardTap] with the route id.
class RouteCardList extends StatelessWidget {
  final List<LiveRoute> routes;
  final int? selectedRouteId;
  final void Function(int routeId) onCardTap;

  const RouteCardList({
    super.key,
    required this.routes,
    required this.selectedRouteId,
    required this.onCardTap,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      // Max height so it doesn't push above half screen
      height: routes.length <= 2 ? null : 260,
      child: routes.length <= 2
          ? Column(
              mainAxisSize: MainAxisSize.min,
              children: routes
                  .map(
                    (r) => Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: RouteCard(
                        route: r,
                        isSelected: r.id == selectedRouteId,
                        onTap: () => onCardTap(r.id),
                      ),
                    ),
                  )
                  .toList(),
            )
          : ListView.separated(
              padding: EdgeInsets.zero,
              physics: const BouncingScrollPhysics(),
              shrinkWrap: true,
              itemCount: routes.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final route = routes[index];
                return RouteCard(
                  route: route,
                  isSelected: route.id == selectedRouteId,
                  onTap: () => onCardTap(route.id),
                );
              },
            ),
    );
  }
}

/// Single route info card.
class RouteCard extends StatelessWidget {
  final LiveRoute route;
  final bool isSelected;
  final VoidCallback onTap;

  const RouteCard({
    super.key,
    required this.route,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    // Status badge colors
    final bool isRunning = route.isRunning;
    final Color badgeBg = isRunning
        ? const Color(0xFFE8F5E9)
        : const Color(0xFFE3F2FD);
    final Color badgeText = isRunning
        ? const Color(0xFF2E7D32)
        : const Color(0xFF1565C0);

    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 250),
        curve: Curves.easeInOut,
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: isSelected
              ? Border.all(color: const Color(0xFF4A90E2), width: 1.5)
              : null,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.06),
              blurRadius: 10,
              offset: const Offset(0, 3),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Row 1 — Route name + status badge
            Row(
              children: [
                Expanded(
                  child: Text(
                    route.routeName,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: Color(0xFF1A1A1A),
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: badgeBg,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    route.status,
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: badgeText,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),

            // Row 2 — Driver
            Row(
              children: [
                Icon(
                  Icons.person_outline,
                  size: 15,
                  color: Colors.grey.shade500,
                ),
                const SizedBox(width: 6),
                Expanded(
                  child: Text(
                    route.driver,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                      color: Colors.grey.shade700,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),

            // Row 3 — Next stop + passengers
            Row(
              children: [
                Icon(
                  Icons.location_on_outlined,
                  size: 14,
                  color: Colors.grey.shade400,
                ),
                const SizedBox(width: 4),
                Expanded(
                  child: Text(
                    route.nextStop,
                    style: TextStyle(fontSize: 12, color: Colors.grey.shade500),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                Icon(
                  Icons.people_outline,
                  size: 14,
                  color: Colors.grey.shade400,
                ),
                const SizedBox(width: 4),
                Text(
                  route.passengers,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                    color: Colors.grey.shade600,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
