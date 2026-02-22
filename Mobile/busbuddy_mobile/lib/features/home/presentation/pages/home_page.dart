import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../auth/presentation/providers/auth_notifier.dart';
import 'main_shell_page.dart';

class HomePage extends ConsumerWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(currentUserProvider);
    final userName = user?.fullName ?? 'User';

    // Determine greeting based on time of day
    final hour = DateTime.now().hour;
    String greeting;
    if (hour < 12) {
      greeting = 'Good Morning';
    } else if (hour < 17) {
      greeting = 'Good Afternoon';
    } else {
      greeting = 'Good Evening';
    }

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        scrolledUnderElevation: 0,
        automaticallyImplyLeading: false,
        titleSpacing: 16,
        title: Row(
          children: [
            // Human avatar icon (gray silhouette in a small gray circle)
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: Colors.grey.shade200,
                shape: BoxShape.circle,
              ),
              child: Icon(Icons.person, color: Colors.grey.shade500, size: 24),
            ),
            const SizedBox(width: 5),
            // Greeting + user name
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  greeting,
                  style: const TextStyle(
                    color: Colors.black,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(
                  userName,
                  style: const TextStyle(
                    color: Colors.black,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ],
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16),
            child: Center(
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: Colors.orange,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: const Text(
                  'Top Achiever',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 10,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // --- Top fixed section (scrollable if needed) ---
          SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 15),

                // Go To Live Map button
                Center(
                  child: SizedBox(
                    width: MediaQuery.of(context).size.width * 0.90,
                    height: MediaQuery.of(context).size.height * 0.07,
                    child: ElevatedButton(
                      onPressed: () {
                        ref.read(selectedTabProvider.notifier).state = 1;
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.black,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 20,
                          vertical: 0,
                        ),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                        ),
                        elevation: 0,
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.map_outlined,
                            color: Colors.white,
                            size: 14,
                          ),
                          SizedBox(width: 5),
                          Text(
                            'Go To Live Map',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 11,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),

                const SizedBox(height: 10),

                // 3 stat cards in a row
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      // Card 1: Fleet OTP
                      _buildStatSquareCard(
                        topText: 'Fleet OTP',
                        bottomText: '94%',
                        bottomColor: Colors.green.shade400,
                        bottomFontSize: 28,
                      ),
                      const SizedBox(width: 12),
                      // Card 2: Active Trips
                      _buildStatSquareCard(
                        topText: 'Active Trips',
                        bottomText: '3',
                        bottomColor: Colors.green.shade400,
                        bottomFontSize: 28,
                      ),
                      const SizedBox(width: 12),
                      // Card 3: Trip Count
                      _buildStatSquareCard(
                        topText: 'Trip Count',
                        bottomText: '10',
                        bottomColor: Colors.green.shade400,
                        bottomFontSize: 28,
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 15),

                // Log Incident & Contact Support buttons
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    SizedBox(
                      width: MediaQuery.of(context).size.width * 0.40,
                      height: MediaQuery.of(context).size.height * 0.06,
                      child: ElevatedButton(
                        onPressed: () {},
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.green.shade400,
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(10),
                          ),
                          elevation: 0,
                        ),
                        child: const Text(
                          'Log Incident',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    SizedBox(
                      width: MediaQuery.of(context).size.width * 0.40,
                      height: MediaQuery.of(context).size.height * 0.06,
                      child: ElevatedButton(
                        onPressed: () {},
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.green.shade400,
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(10),
                          ),
                          elevation: 0,
                        ),
                        child: const Text(
                          'Contact Support',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 10),

                // Active Trips header
                const Padding(
                  padding: EdgeInsets.only(left: 16),
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      'Active Trips',
                      style: TextStyle(
                        color: Colors.black,
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),

                const SizedBox(height: 10),
              ],
            ),
          ),

          // --- Scrollable trip cards section ---
          Expanded(
            child: ListView(
              padding: const EdgeInsets.only(bottom: 16),
              children: [
                // Trip card 1
                _buildTripCard(
                  context,
                  routeName: 'North Route A',
                  driverInfo: '01 - John Doe - BUS8373',
                  timeStatus: 'Late (07:30AM)',
                  isLate: true,
                  nextStop: 'Next: Maple Ave & Sch',
                  onboardCount: '16/18 onboard',
                  tagText: 'SOS',
                  tagColor: Colors.red,
                ),

                const SizedBox(height: 6),

                // Trip card 2
                _buildTripCard(
                  context,
                  routeName: 'North Route A',
                  driverInfo: '01 - John Doe',
                  timeStatus: 'On Time',
                  isLate: false,
                  nextStop: 'Next: Maple Ave & Sch',
                  onboardCount: '15/18 onboard',
                  tagText: 'Running',
                  tagColor: Colors.amber,
                ),

                const SizedBox(height: 6),

                // Trip card 3
                _buildTripCard(
                  context,
                  routeName: 'South Route B',
                  driverInfo: '02 - Jane Smith - BUS4521',
                  timeStatus: 'On Time',
                  isLate: false,
                  nextStop: 'Next: Oak St & Main',
                  onboardCount: '12/18 onboard',
                  tagText: 'Running',
                  tagColor: Colors.amber,
                ),

                const SizedBox(height: 6),

                // Trip card 4
                _buildTripCard(
                  context,
                  routeName: 'East Route C',
                  driverInfo: '03 - Mike Davis',
                  timeStatus: 'Late (08:15AM)',
                  isLate: true,
                  nextStop: 'Next: Pine Rd & 5th',
                  onboardCount: '10/18 onboard',
                  tagText: 'SOS',
                  tagColor: Colors.red,
                ),

                const SizedBox(height: 6),

                // Trip card 5
                _buildTripCard(
                  context,
                  routeName: 'West Route D',
                  driverInfo: '04 - Sarah Wilson - BUS7712',
                  timeStatus: 'On Time',
                  isLate: false,
                  nextStop: 'Next: Elm Ave & Park',
                  onboardCount: '17/18 onboard',
                  tagText: 'Running',
                  tagColor: Colors.amber,
                ),

                const SizedBox(height: 6),

                // Trip card 6
                _buildTripCard(
                  context,
                  routeName: 'North Route E',
                  driverInfo: '05 - Tom Brown',
                  timeStatus: 'Late (07:45AM)',
                  isLate: true,
                  nextStop: 'Next: Cedar Ln & 2nd',
                  onboardCount: '8/18 onboard',
                  tagText: 'SOS',
                  tagColor: Colors.red,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  /// Reusable trip card component
  Widget _buildTripCard(
    BuildContext context, {
    required String routeName,
    required String driverInfo,
    required String timeStatus,
    required bool isLate,
    required String nextStop,
    required String onboardCount,
    String? tagText,
    Color? tagColor,
  }) {
    return Center(
      child: Container(
        width: MediaQuery.of(context).size.width * 0.90,
        constraints: BoxConstraints(
          minHeight: MediaQuery.of(context).size.height * 0.22,
        ),
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 21),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(10),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.06),
              blurRadius: 4,
              spreadRadius: 1,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Top row: Route name + SOS tag
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  routeName,
                  style: const TextStyle(
                    color: Colors.black,
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                if (tagText != null)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color: tagColor ?? Colors.red,
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      tagText,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
              ],
            ),

            const SizedBox(height: 4),

            // Driver info
            Text(
              driverInfo,
              style: TextStyle(
                color: Colors.grey.shade500,
                fontSize: 13,
                fontWeight: FontWeight.w400,
              ),
            ),

            const SizedBox(height: 12),

            // Time status with clock icon
            Row(
              children: [
                Icon(
                  Icons.access_time,
                  size: 16,
                  color: isLate ? Colors.red : Colors.green.shade400,
                ),
                const SizedBox(width: 6),
                Text(
                  timeStatus,
                  style: TextStyle(
                    color: isLate ? Colors.red : Colors.green.shade400,
                    fontSize: 13,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 10),

            // Next stop with location icon
            Row(
              children: [
                Icon(
                  Icons.location_on_outlined,
                  size: 16,
                  color: Colors.grey.shade600,
                ),
                const SizedBox(width: 6),
                Text(
                  nextStop,
                  style: TextStyle(
                    color: Colors.grey.shade600,
                    fontSize: 13,
                    fontWeight: FontWeight.w400,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 10),

            // Onboard count with people icon
            Row(
              children: [
                Icon(
                  Icons.people_outline,
                  size: 16,
                  color: Colors.grey.shade600,
                ),
                const SizedBox(width: 6),
                Text(
                  onboardCount,
                  style: TextStyle(
                    color: Colors.grey.shade600,
                    fontSize: 13,
                    fontWeight: FontWeight.w400,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatSquareCard({
    required String topText,
    required String bottomText,
    required Color bottomColor,
    required double bottomFontSize,
  }) {
    // Twice the height of the Go To Live Map button (7% ~= 56px, so 112px)
    const double cardSize = 112;
    return Container(
      width: cardSize,
      height: cardSize,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(10),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.08),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            topText,
            style: TextStyle(
              color: bottomColor,
              fontSize: 12,
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            bottomText,
            style: TextStyle(
              color: bottomColor,
              fontSize: bottomFontSize,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }
}
