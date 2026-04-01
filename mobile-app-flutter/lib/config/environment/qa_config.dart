import 'base_config.dart';

class QaConfig implements BaseConfig {
  @override
  String get apiBaseUrl => 'https://api-qa.primeglobalstudies.com';

  @override
  String get appName => 'PGS QA';

  @override
  String get appVersion => '1.0.0-qa';

  @override
  bool get isDebug => true;

  @override
  bool get enableLogging => true;

  @override
  int get apiTimeout => 25000;

  @override
  String get termsUrl => 'https://qa.primeglobalstudies.com/terms';

  @override
  String get privacyPolicyUrl => 'https://qa.primeglobalstudies.com/privacy';

  @override
  String get supportEmail => 'support-qa@primeglobalstudies.com';

  @override
  Map<String, String> get headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Env': 'qa',
  };

  @override
  String get googleClientId => 'YOUR_QA_GOOGLE_CLIENT_ID';

  @override
  String get facebookAppId => 'YOUR_QA_FACEBOOK_APP_ID';
}