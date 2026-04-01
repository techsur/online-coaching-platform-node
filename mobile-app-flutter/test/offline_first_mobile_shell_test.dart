import 'package:flutter_test/flutter_test.dart';
import 'package:learner_mobile_app/config/mobile_runtime_config.dart';
import 'package:learner_mobile_app/models/mobile_data_result.dart';
import 'package:learner_mobile_app/services/mobile_backend_service.dart';
import 'package:learner_mobile_app/services/mobile_bundled_experience_service.dart';
import 'package:learner_mobile_app/services/mobile_cache_store.dart';
import 'package:learner_mobile_app/services/mobile_experience_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('bundled experience provides offline shell with placeholder home and module data', () async {
    final bundledExperienceService = MobileBundledExperienceService();

    final shell = await bundledExperienceService.buildShellJson(tenantSlug: 'demo');
    final home = await bundledExperienceService.buildHomeJson(tenantSlug: 'demo');
    final module = await bundledExperienceService.buildModuleJson(
      tenantSlug: 'demo',
      moduleId: 'live-classes',
    );

    expect(shell['tenantSlug'], 'demo');
    expect((shell['quickAccess'] as List<dynamic>).isNotEmpty, isTrue);
    expect(home['selectedGoal'], isNotEmpty);
    expect(((home['sections'] as Map<String, dynamic>)['liveClasses'] as List<dynamic>).isEmpty, isTrue);
    expect(module['moduleId'], 'live-classes');
    expect((module['items'] as List<dynamic>).isEmpty, isTrue);
  });

  test('repository prefers real cached home data over bundled placeholders', () async {
    SharedPreferences.setMockInitialValues({});

    final bundledExperienceService = MobileBundledExperienceService();
    final cacheStore = MobileCacheStore();
    const runtimeConfig = MobileRuntimeConfig(
      apiBaseUrl: 'http://localhost:8094',
      tenantSlug: 'demo',
      defaultGoal: 'NEET/JEE',
      enableAuthInterface: false,
      skipLoginScreen: true,
      enableDebugLogs: false,
      requestTimeout: Duration(seconds: 12),
    );
    final repository = MobileExperienceRepository(
      backendService: MobileBackendService(runtimeConfig: runtimeConfig),
      bundledExperienceService: bundledExperienceService,
      cacheStore: cacheStore,
    );

    final cachedHomeJson = await bundledExperienceService.buildHomeJson(tenantSlug: 'demo');
    cachedHomeJson['notifications'] = [
      {
        'id': 'notification-1',
        'title': 'Live notice',
        'message': 'Cached backend data',
        'createdAt': '2026-04-01T10:00:00.000Z',
      },
    ];
    (cachedHomeJson['sections'] as Map<String, dynamic>)['liveClasses'] = [
      {
        'id': 'live-1',
        'title': 'Physics Marathon',
        'faculty': 'Prime Faculty',
        'startsAt': '2026-04-01T12:00:00.000Z',
        'joinUrl': 'https://example.com/live-1',
      },
    ];

    await cacheStore.writeHomeFeed(
      'demo',
      'NEET/JEE',
      cachedHomeJson,
      cachedAt: DateTime.parse('2026-04-01T10:30:00.000Z'),
    );

    final result = await repository.loadHomeFeed(
      tenantSlug: 'demo',
      goal: 'NEET/JEE',
    );

    expect(result.source, MobileDataSource.cache);
    expect(result.cachedAt, isNotNull);
    expect(result.data.notifications, isNotEmpty);
    expect(result.data.sections.liveClasses, isNotEmpty);
  });
}
