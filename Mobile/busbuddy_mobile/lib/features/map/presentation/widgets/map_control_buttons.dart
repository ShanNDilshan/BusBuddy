import 'package:flutter/material.dart';

/// Floating map control buttons:
///  - Left side: Expand arrows
///  - Right side: Navigation arrow + Target/locate icon
class MapControlButtons extends StatelessWidget {
  final VoidCallback onExpand;
  final VoidCallback onCompass;
  final VoidCallback onMyLocation;

  const MapControlButtons({
    super.key,
    required this.onExpand,
    required this.onCompass,
    required this.onMyLocation,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        // Left side — expand button, positioned near bottom of map area
        Positioned(
          left: 16,
          bottom: 20,
          child: _CircleButton(
            icon: Icons.open_in_full_rounded,
            onTap: onExpand,
          ),
        ),

        // Right side — two vertically stacked buttons
        Positioned(
          right: 16,
          bottom: 20,
          child: Column(
            children: [
              _CircleButton(icon: Icons.navigation_rounded, onTap: onCompass),
              const SizedBox(height: 12),
              _CircleButton(
                icon: Icons.my_location_rounded,
                onTap: onMyLocation,
              ),
            ],
          ),
        ),
      ],
    );
  }
}

/// Reusable circular white button with shadow.
class _CircleButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback onTap;

  const _CircleButton({required this.icon, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 44,
        height: 44,
        decoration: BoxDecoration(
          color: Colors.white,
          shape: BoxShape.circle,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.10),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Icon(icon, size: 20, color: Colors.grey.shade800),
      ),
    );
  }
}
