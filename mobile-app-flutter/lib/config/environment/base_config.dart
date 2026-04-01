abstract class BaseConfig {
  String get apiBaseUrl;
  String get appName;
  String get appVersion;
  bool get isDebug;
  bool get enableLogging;
  int get apiTimeout;
  String get termsUrl;
  String get privacyPolicyUrl;
  String get supportEmail;
  Map<String, String> get headers;
  String get googleClientId;
  String get facebookAppId;
}