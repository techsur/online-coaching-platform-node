import 'base_config.dart';

class DevConfig implements BaseConfig {
  @override
  String get apiBaseUrl => 'https://api-dev.primeglobalstudies.com';

  @override
  String get appName => 'PGS Dev';

  @override
  String get appVersion => '1.0.0-dev';

  @override
  bool get isDebug => true;

  @override
  bool get enableLogging => true;

  @override
  int get apiTimeout => 30000;

  @override
  String get termsUrl => 'https://dev.primeglobalstudies.com/terms';

  @override
  String get privacyPolicyUrl => 'https://dev.primeglobalstudies.com/privacy';

  @override
  String get supportEmail => 'support-dev@primeglobalstudies.com';

  @override
  Map<String, String> get headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Env': 'development',
  };

  @override
  String get googleClientId => 'YOUR_DEV_GOOGLE_CLIENT_ID';

  @override
  String get facebookAppId => 'YOUR_DEV_FACEBOOK_APP_ID';
}