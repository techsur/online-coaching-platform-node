import 'mobile_app_shell_config.dart';

class MobileSession {
  final String token;
  final String refreshToken;
  final String tenantSlug;
  final MobileUserProfile user;
  final MobileBrandingConfig branding;
  final String issuedAt;

  const MobileSession({
    required this.token,
    required this.refreshToken,
    required this.tenantSlug,
    required this.user,
    required this.branding,
    required this.issuedAt,
  });

  factory MobileSession.fromJson(Map<String, dynamic> json) {
    return MobileSession(
      token: json['token'] as String,
      refreshToken: json['refreshToken'] as String,
      tenantSlug: json['tenantSlug'] as String,
      user: MobileUserProfile.fromJson(json['user'] as Map<String, dynamic>),
      branding: MobileBrandingConfig.fromJson(json['branding'] as Map<String, dynamic>),
      issuedAt: json['issuedAt'] as String,
    );
  }
}
