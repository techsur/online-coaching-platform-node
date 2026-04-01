import 'base_config.dart';

class StageConfig implements BaseConfig {
  @override
  String get apiBaseUrl => 'https://api-stage.primeglobalstudies.com';

  @override
  String get appName => 'PGS Stage';

  @override
  String get appVersion => '1.0.0-stage';

  @override
  bool get isDebug => false;

  @override
  bool get enableLogging => true;

  @override
  int get apiTimeout => 20000;

  @override
  String get termsUrl => 'https://stage.primeglobalstudies.com/terms';

  @override
  String get privacyPolicyUrl => 'https://stage.primeglobalstudies.com/privacy';

  @override
  String get supportEmail => 'support-stage@primeglobalstudies.com';

  @override
  Map<String, String> get headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Env': 'staging',
  };

  @override
  String get googleClientId => 'YOUR_STAGE_GOOGLE_CLIENT_ID';

  @override
  String get facebookAppId => 'YOUR_STAGE_FACEBOOK_APP_ID';
}