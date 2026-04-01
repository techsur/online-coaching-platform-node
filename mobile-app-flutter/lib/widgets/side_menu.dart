import 'package:flutter/material.dart';

import '../config/mobile_icon_registry.dart';
import '../models/mobile_action_item.dart';
import '../utils/color_parser.dart';

class SideMenu extends StatelessWidget {
  final String userName;
  final String userEmail;
  final String? profileImageUrl;
  final List<MobileActionItem> menuItems;
  final Color? headerStartColor;
  final Color? headerEndColor;
  final VoidCallback? onProfileTap;
  final ValueChanged<MobileActionItem>? onMenuItemTap;

  const SideMenu({
    super.key,
    required this.userName,
    required this.userEmail,
    required this.menuItems,
    this.profileImageUrl,
    this.headerStartColor,
    this.headerEndColor,
    this.onProfileTap,
    this.onMenuItemTap,
  });

  @override
  Widget build(BuildContext context) {
    final startColor = headerStartColor ?? const Color(0xFF2196F3);
    final endColor = headerEndColor ?? const Color(0xFF1976D2);

    return Drawer(
      width: MediaQuery.of(context).size.width * 0.8,
      child: ListView(
        padding: EdgeInsets.zero,
        children: [
          Container(
            height: 200,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [startColor, endColor],
              ),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                GestureDetector(
                  onTap: onProfileTap,
                  child: CircleAvatar(
                    radius: 50,
                    backgroundColor: Colors.white.withValues(alpha: 0.2),
                    backgroundImage: profileImageUrl != null ? NetworkImage(profileImageUrl!) : null,
                    child: profileImageUrl == null
                        ? Text(
                            _initials(userName),
                            style: const TextStyle(
                              fontSize: 28,
                              fontWeight: FontWeight.bold,
                              color: Colors.white,
                            ),
                          )
                        : null,
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  userName,
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  userEmail,
                  style: const TextStyle(
                    fontSize: 14,
                    color: Colors.white70,
                  ),
                ),
              ],
            ),
          ),
          ...menuItems.map(
            (item) => ListTile(
              leading: Icon(
                MobileIconRegistry.resolve(item.iconKey),
                color: ColorParser.fromHex(item.colorHex, fallback: Colors.grey.shade700),
              ),
              title: Text(
                item.title,
                style: TextStyle(
                  color: ColorParser.fromHex(item.colorHex, fallback: Colors.black),
                  fontWeight: FontWeight.w500,
                ),
              ),
              trailing: item.badgeCount > 0
                  ? Container(
                      padding: const EdgeInsets.all(4),
                      decoration: const BoxDecoration(
                        color: Colors.red,
                        shape: BoxShape.circle,
                      ),
                      child: Text(
                        '${item.badgeCount}',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    )
                  : null,
              onTap: () => onMenuItemTap?.call(item),
            ),
          ),
        ],
      ),
    );
  }

  String _initials(String name) {
    final parts = name.trim().split(RegExp(r'\s+')).where((part) => part.isNotEmpty).toList();
    if (parts.isEmpty) {
      return 'U';
    }
    if (parts.length == 1) {
      return parts.first.substring(0, 1).toUpperCase();
    }
    return '${parts.first.substring(0, 1)}${parts.last.substring(0, 1)}'.toUpperCase();
  }
}
