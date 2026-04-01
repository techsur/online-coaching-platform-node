import 'mobile_action_item.dart';

class MobileBrandingConfig {
  final String appName;
  final String primaryLabel;
  final String secondaryLabel;
  final String tagline;
  final String logoText;
  final String? logoUrl;
  final String? logoAssetPath;
  final String logoBackgroundColor;
  final String logoForegroundColor;
  final String supportEmail;
  final String primaryColor;
  final String accentColor;
  final String termsUrl;
  final String privacyUrl;
  final String shareMessage;
  final String youtubeUrl;
  final String socialLinksUrl;

  const MobileBrandingConfig({
    required this.appName,
    required this.primaryLabel,
    required this.secondaryLabel,
    required this.tagline,
    required this.logoText,
    this.logoUrl,
    this.logoAssetPath,
    required this.logoBackgroundColor,
    required this.logoForegroundColor,
    required this.supportEmail,
    required this.primaryColor,
    required this.accentColor,
    required this.termsUrl,
    required this.privacyUrl,
    required this.shareMessage,
    required this.youtubeUrl,
    required this.socialLinksUrl,
  });

  factory MobileBrandingConfig.fromJson(Map<String, dynamic> json) {
    return MobileBrandingConfig(
      appName: json['appName'] as String,
      primaryLabel: json['primaryLabel'] as String,
      secondaryLabel: json['secondaryLabel'] as String,
      tagline: json['tagline'] as String,
      logoText: json['logoText'] as String,
      logoUrl: json['logoUrl'] as String?,
      logoAssetPath: json['logoAssetPath'] as String?,
      logoBackgroundColor: json['logoBackgroundColor'] as String,
      logoForegroundColor: json['logoForegroundColor'] as String,
      supportEmail: json['supportEmail'] as String,
      primaryColor: json['primaryColor'] as String,
      accentColor: json['accentColor'] as String,
      termsUrl: json['termsUrl'] as String,
      privacyUrl: json['privacyUrl'] as String,
      shareMessage: json['shareMessage'] as String,
      youtubeUrl: json['youtubeUrl'] as String,
      socialLinksUrl: json['socialLinksUrl'] as String,
    );
  }
}

class MobileLoginConfig {
  final String title;
  final String subtitle;
  final String helpText;
  final String rememberMeLabel;
  final String forgotPasswordLabel;
  final String signInLabel;
  final String signUpPrompt;

  const MobileLoginConfig({
    required this.title,
    required this.subtitle,
    required this.helpText,
    required this.rememberMeLabel,
    required this.forgotPasswordLabel,
    required this.signInLabel,
    required this.signUpPrompt,
  });

  factory MobileLoginConfig.fromJson(Map<String, dynamic> json) {
    return MobileLoginConfig(
      title: json['title'] as String,
      subtitle: json['subtitle'] as String,
      helpText: json['helpText'] as String,
      rememberMeLabel: json['rememberMeLabel'] as String,
      forgotPasswordLabel: json['forgotPasswordLabel'] as String,
      signInLabel: json['signInLabel'] as String,
      signUpPrompt: json['signUpPrompt'] as String,
    );
  }
}

class MobileLabelsConfig {
  final String goalSelectorTitle;
  final String quickAccessTitle;
  final String liveClassesTitle;
  final String materialsTitle;
  final String noticeBoardTitle;
  final String searchTapMessage;
  final String profileTapMessage;
  final String joinButtonLabel;

  const MobileLabelsConfig({
    required this.goalSelectorTitle,
    required this.quickAccessTitle,
    required this.liveClassesTitle,
    required this.materialsTitle,
    required this.noticeBoardTitle,
    required this.searchTapMessage,
    required this.profileTapMessage,
    required this.joinButtonLabel,
  });

  factory MobileLabelsConfig.fromJson(Map<String, dynamic> json) {
    return MobileLabelsConfig(
      goalSelectorTitle: json['goalSelectorTitle'] as String,
      quickAccessTitle: json['quickAccessTitle'] as String,
      liveClassesTitle: json['liveClassesTitle'] as String,
      materialsTitle: json['materialsTitle'] as String,
      noticeBoardTitle: json['noticeBoardTitle'] as String,
      searchTapMessage: json['searchTapMessage'] as String,
      profileTapMessage: json['profileTapMessage'] as String,
      joinButtonLabel: json['joinButtonLabel'] as String,
    );
  }
}

class MobileUserProfile {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String? avatarUrl;

  const MobileUserProfile({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    this.avatarUrl,
  });

  String get initials {
    final parts = name.trim().split(RegExp(r'\s+')).where((part) => part.isNotEmpty).toList();
    if (parts.isEmpty) {
      return 'L';
    }

    if (parts.length == 1) {
      return parts.first.substring(0, 1).toUpperCase();
    }

    return '${parts.first.substring(0, 1)}${parts.last.substring(0, 1)}'.toUpperCase();
  }

  factory MobileUserProfile.fromJson(Map<String, dynamic> json) {
    return MobileUserProfile(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String,
      phone: json['phone'] as String,
      avatarUrl: json['avatarUrl'] as String?,
    );
  }
}

class MobileNotificationItem {
  final String id;
  final String title;
  final String message;
  final String createdAt;

  const MobileNotificationItem({
    required this.id,
    required this.title,
    required this.message,
    required this.createdAt,
  });

  factory MobileNotificationItem.fromJson(Map<String, dynamic> json) {
    return MobileNotificationItem(
      id: json['id'] as String,
      title: json['title'] as String,
      message: json['message'] as String,
      createdAt: json['createdAt'] as String,
    );
  }
}

class MobileNoticeItem {
  final String id;
  final String title;
  final String message;
  final String createdAt;

  const MobileNoticeItem({
    required this.id,
    required this.title,
    required this.message,
    required this.createdAt,
  });

  factory MobileNoticeItem.fromJson(Map<String, dynamic> json) {
    return MobileNoticeItem(
      id: json['id'] as String,
      title: json['title'] as String,
      message: json['message'] as String,
      createdAt: json['createdAt'] as String,
    );
  }
}

class MobileAppShellConfig {
  final String tenantSlug;
  final MobileBrandingConfig branding;
  final MobileLoginConfig login;
  final MobileLabelsConfig labels;
  final MobileUserProfile user;
  final List<String> goals;
  final String selectedGoal;
  final List<MobileActionItem> drawerItems;
  final List<MobileActionItem> bottomNavigation;
  final List<MobileActionItem> quickAccess;
  final List<MobileNotificationItem> notifications;
  final List<MobileNoticeItem> notices;

  const MobileAppShellConfig({
    required this.tenantSlug,
    required this.branding,
    required this.login,
    required this.labels,
    required this.user,
    required this.goals,
    required this.selectedGoal,
    required this.drawerItems,
    required this.bottomNavigation,
    required this.quickAccess,
    required this.notifications,
    required this.notices,
  });

  factory MobileAppShellConfig.fromJson(Map<String, dynamic> json) {
    return MobileAppShellConfig(
      tenantSlug: json['tenantSlug'] as String,
      branding: MobileBrandingConfig.fromJson(json['branding'] as Map<String, dynamic>),
      login: MobileLoginConfig.fromJson(json['login'] as Map<String, dynamic>),
      labels: MobileLabelsConfig.fromJson(json['labels'] as Map<String, dynamic>),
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
      notifications: (json['notifications'] as List<dynamic>)
          .map((item) => MobileNotificationItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      notices: (json['notices'] as List<dynamic>)
          .map((item) => MobileNoticeItem.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }
}
