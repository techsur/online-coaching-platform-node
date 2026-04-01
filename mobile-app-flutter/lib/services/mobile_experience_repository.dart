import '../models/mobile_app_shell_config.dart';
import '../models/mobile_data_result.dart';
import '../models/mobile_home_feed.dart';
import '../models/mobile_module_feed.dart';
import 'mobile_backend_service.dart';
import 'mobile_bundled_experience_service.dart';
import 'mobile_cache_store.dart';

class MobileExperienceRepository {
  final MobileBackendService backendService;
  final MobileBundledExperienceService bundledExperienceService;
  final MobileCacheStore cacheStore;

  MobileExperienceRepository({
    required this.backendService,
    MobileBundledExperienceService? bundledExperienceService,
    MobileCacheStore? cacheStore,
  })  : bundledExperienceService = bundledExperienceService ?? MobileBundledExperienceService(),
        cacheStore = cacheStore ?? MobileCacheStore();

  Future<MobileDataResult<MobileAppShellConfig>> loadAppShell({String? tenantSlug}) async {
    final resolvedTenantSlug = tenantSlug ?? backendService.runtimeConfig.tenantSlug;
    final cachedJson = await cacheStore.readAppShell(resolvedTenantSlug);
    if (cachedJson != null) {
      return MobileDataResult(
        data: MobileAppShellConfig.fromJson(cachedJson.payload),
        source: MobileDataSource.cache,
        cachedAt: cachedJson.cachedAt,
      );
    }

    final bundledJson = await bundledExperienceService.buildShellJson(tenantSlug: resolvedTenantSlug);
    return MobileDataResult(
      data: MobileAppShellConfig.fromJson(bundledJson),
      source: MobileDataSource.bundled,
    );
  }

  Future<MobileDataResult<MobileAppShellConfig>?> syncAppShell({String? tenantSlug}) async {
    final resolvedTenantSlug = tenantSlug ?? backendService.runtimeConfig.tenantSlug;

    try {
      final syncedAt = DateTime.now();
      final remoteJson = await backendService.fetchAppShellConfigJson(tenantSlug: resolvedTenantSlug);
      await cacheStore.writeAppShell(resolvedTenantSlug, remoteJson, cachedAt: syncedAt);
      return MobileDataResult(
        data: MobileAppShellConfig.fromJson(remoteJson),
        source: MobileDataSource.remote,
        cachedAt: syncedAt,
      );
    } catch (_) {
      return null;
    }
  }

  Future<MobileDataResult<MobileHomeFeed>> loadHomeFeed({
    String? tenantSlug,
    String? goal,
  }) async {
    final resolvedTenantSlug = tenantSlug ?? backendService.runtimeConfig.tenantSlug;
    final cachedJson = await cacheStore.readHomeFeed(resolvedTenantSlug, goal);
    if (cachedJson != null) {
      return MobileDataResult(
        data: MobileHomeFeed.fromJson(cachedJson.payload),
        source: MobileDataSource.cache,
        cachedAt: cachedJson.cachedAt,
      );
    }

    final bundledJson = await bundledExperienceService.buildHomeJson(
      tenantSlug: resolvedTenantSlug,
      goal: goal,
    );
    return MobileDataResult(
      data: MobileHomeFeed.fromJson(bundledJson),
      source: MobileDataSource.bundled,
    );
  }

  Future<MobileDataResult<MobileHomeFeed>?> syncHomeFeed({
    String? tenantSlug,
    String? goal,
  }) async {
    final resolvedTenantSlug = tenantSlug ?? backendService.runtimeConfig.tenantSlug;

    try {
      final syncedAt = DateTime.now();
      final remoteJson = await backendService.fetchHomeFeedJson(
        tenantSlug: resolvedTenantSlug,
        goal: goal,
      );
      await cacheStore.writeHomeFeed(resolvedTenantSlug, goal, remoteJson, cachedAt: syncedAt);
      return MobileDataResult(
        data: MobileHomeFeed.fromJson(remoteJson),
        source: MobileDataSource.remote,
        cachedAt: syncedAt,
      );
    } catch (_) {
      return null;
    }
  }

  Future<MobileDataResult<MobileModuleFeed>> loadModuleFeed({
    required String moduleId,
    String? tenantSlug,
    String? goal,
  }) async {
    final resolvedTenantSlug = tenantSlug ?? backendService.runtimeConfig.tenantSlug;
    final cachedJson = await cacheStore.readModuleFeed(resolvedTenantSlug, moduleId, goal);
    if (cachedJson != null) {
      return MobileDataResult(
        data: MobileModuleFeed.fromJson(cachedJson.payload),
        source: MobileDataSource.cache,
        cachedAt: cachedJson.cachedAt,
      );
    }

    final bundledJson = await bundledExperienceService.buildModuleJson(
      tenantSlug: resolvedTenantSlug,
      moduleId: moduleId,
      goal: goal,
    );
    return MobileDataResult(
      data: MobileModuleFeed.fromJson(bundledJson),
      source: MobileDataSource.bundled,
    );
  }

  Future<MobileDataResult<MobileModuleFeed>?> syncModuleFeed({
    required String moduleId,
    String? tenantSlug,
    String? goal,
  }) async {
    final resolvedTenantSlug = tenantSlug ?? backendService.runtimeConfig.tenantSlug;

    try {
      final syncedAt = DateTime.now();
      final remoteJson = await backendService.fetchModuleFeedJson(
        moduleId: moduleId,
        tenantSlug: resolvedTenantSlug,
        goal: goal,
      );
      await cacheStore.writeModuleFeed(
        resolvedTenantSlug,
        moduleId,
        goal,
        remoteJson,
        cachedAt: syncedAt,
      );
      return MobileDataResult(
        data: MobileModuleFeed.fromJson(remoteJson),
        source: MobileDataSource.remote,
        cachedAt: syncedAt,
      );
    } catch (_) {
      return null;
    }
  }
}
