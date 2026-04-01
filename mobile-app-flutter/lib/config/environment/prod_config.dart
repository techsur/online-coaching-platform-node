import 'base_config.dart';

class ProdConfig implements BaseConfig {
  @override
  String get apiBaseUrl => 'https://api.primeglobalstudies.com';

  @override
  String get appName => 'Prime Global Studies';

  @override
  String get appVersion => '1.0.0';

  @override
  bool get isDebug => false;

  @override
  bool get enableLogging => false;

  @override
  int get apiTimeout => 15000;

  @override
  String get termsUrl => 'https://primeglobalstudies.com/terms';

  @override
  String get privacyPolicyUrl => 'https://primeglobalstudies.com/privacy';

  @override
  String get supportEmail => 'support@primeglobalstudies.com';

  @override
  Map<String, String> get headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Env': 'production',
  };

  @override
  String get googleClientId => 'YOUR_PROD_GOOGLE_CLIENT_ID';

  @override
  String get facebookAppId => 'YOUR_PROD_FACEBOOK_APP_ID';
}