import 'config/mobile_runtime_config.dart';
import 'services/mobile_backend_service.dart';

class ServiceLocator {
  static final MobileRuntimeConfig runtimeConfig = MobileRuntimeConfig.fromEnvironment();
  static final MobileBackendService mobileBackendService = MobileBackendService(runtimeConfig: runtimeConfig);

  static Future<void> setup() async {
    // Services are simple singletons for this white-label mobile client.
  }
}
