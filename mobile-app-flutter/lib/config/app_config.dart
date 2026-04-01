import 'mobile_runtime_config.dart';

class AppConfig {
  static final MobileRuntimeConfig config = MobileRuntimeConfig.fromEnvironment();

  static Future<void> initialize({String? environment}) async {
    // Configuration comes from dart-defines and the runtime config file.
  }
}
