import 'package:flutter_test/flutter_test.dart';
import 'package:learner_mobile_app/config/mobile_runtime_config.dart';

void main() {
  test('runtime config exposes a tenant slug and API base URL', () {
    final config = MobileRuntimeConfig.fromEnvironment();

    expect(config.tenantSlug.isNotEmpty, isTrue);
    expect(config.apiBaseUrl.isNotEmpty, isTrue);
  });
}
