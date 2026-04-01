import 'mobile_action_item.dart';
import 'mobile_app_shell_config.dart';

class MobilePromotionBanner {
  final String id;
  final String title;
  final String subtitle;
  final String imageUrl;
  final String? tag;
  final String? originalPrice;
  final String? discountedPrice;
  final String? buttonText;
  final String? backgroundColor;
  final String? textColor;

  const MobilePromotionBanner({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.imageUrl,
    this.tag,
    this.originalPrice,
    this.discountedPrice,
    this.buttonText,
    this.backgroundColor,
    this.textColor,
  });

  factory MobilePromotionBanner.fromJson(Map<String, dynamic> json) {
    return MobilePromotionBanner(
      id: json['id'] as String,
      title: json['title'] as String,
      subtitle: json['subtitle'] as String,
      imageUrl: json['imageUrl'] as String,
      tag: json['tag'] as String?,
      originalPrice: json['originalPrice'] as String?,
      discountedPrice: json['discountedPrice'] as String?,
      buttonText: json['buttonText'] as String?,
      backgroundColor: json['backgroundColor'] as String?,
      textColor: json['textColor'] as String?,
    );
  }
}

class MobileLiveClassItem {
  final String id;
  final String title;
  final String faculty;
  final String startsAt;
  final String joinUrl;
  final String? provider;

  const MobileLiveClassItem({
    required this.id,
    required this.title,
    required this.faculty,
    required this.startsAt,
    required this.joinUrl,
    this.provider,
  });

  factory MobileLiveClassItem.fromJson(Map<String, dynamic> json) {
    return MobileLiveClassItem(
      id: json['id'] as String,
      title: json['title'] as String,
      faculty: json['faculty'] as String? ?? 'Faculty',
      startsAt: json['startsAt'] as String,
      joinUrl: json['joinUrl'] as String,
      provider: json['provider'] as String?,
    );
  }
}

class MobileMaterialItem {
  final String id;
  final String title;
  final String materialType;
  final String courseName;
  final String? visibility;
  final String? assetUrl;
  final bool isDownloadable;

  const MobileMaterialItem({
    required this.id,
    required this.title,
    required this.materialType,
    required this.courseName,
    this.visibility,
    this.assetUrl,
    this.isDownloadable = false,
  });

  factory MobileMaterialItem.fromJson(Map<String, dynamic> json) {
    return MobileMaterialItem(
      id: json['id'] as String,
      title: json['title'] as String,
      materialType: json['materialType'] as String,
      courseName: json['courseName'] as String,
      visibility: json['visibility'] as String?,
      assetUrl: json['assetUrl'] as String?,
      isDownloadable: json['isDownloadable'] as bool? ?? false,
    );
  }
}

class MobileHomeSections {
  final List<String> featuredModules;
  final List<MobileLiveClassItem> liveClasses;
  final List<MobileMaterialItem> materials;

  const MobileHomeSections({
    required this.featuredModules,
    required this.liveClasses,
    required this.materials,
  });

  factory MobileHomeSections.fromJson(Map<String, dynamic> json) {
    return MobileHomeSections(
      featuredModules: List<String>.from(json['featuredModules'] as List<dynamic>),
      liveClasses: (json['liveClasses'] as List<dynamic>)
          .map((item) => MobileLiveClassItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      materials: (json['materials'] as List<dynamic>)
          .map((item) => MobileMaterialItem.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }
}

class MobileHomeFeed {
  final String tenantSlug;
  final MobileBrandingConfig branding;
  final MobileUserProfile user;
  final List<String> goals;
  final String selectedGoal;
  final List<MobileActionItem> drawerItems;
  final List<MobileActionItem> bottomNavigation;
  final List<MobileActionItem> quickAccess;
  final List<MobilePromotionBanner> banners;
  final List<MobileNotificationItem> notifications;
  final List<MobileNoticeItem> notices;
  final MobileHomeSections sections;

  const MobileHomeFeed({
    required this.tenantSlug,
    required this.branding,
    required this.user,
    required this.goals,
    required this.selectedGoal,
    required this.drawerItems,
    required this.bottomNavigation,
    required this.quickAccess,
    required this.banners,
    required this.notifications,
    required this.notices,
    required this.sections,
  });

  factory MobileHomeFeed.fromJson(Map<String, dynamic> json) {
    return MobileHomeFeed(
      tenantSlug: json['tenantSlug'] as String,
      branding: MobileBrandingConfig.fromJson(json['branding'] as Map<String, dynamic>),
      user: MobileUserProfile.fromJson(json['user'] as Map<String, dynamic>),
      goals: List<String>.from(json['goals'] as List<dynamic>),
      selectedGoal: json['selectedGoal'] as String,
      drawerItems: (json['drawerItems'] as List<dynamic>)
          .map((item) => MobileActionItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      bottomNavigation: (json['bottomNavigation'] as List<dynamic>)
          .map((item) => MobileActionItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      quickAccess: (json['quickAccess'] as List<dynamic>)
          .map((item) => MobileActionItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      banners: (json['banners'] as List<dynamic>)
          .map((item) => MobilePromotionBanner.fromJson(item as Map<String, dynamic>))
          .toList(),
      notifications: (json['notifications'] as List<dynamic>)
          .map((item) => MobileNotificationItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      notices: (json['notices'] as List<dynamic>)
          .map((item) => MobileNoticeItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      sections: MobileHomeSections.fromJson(json['sections'] as Map<String, dynamic>),
    );
  }
}
