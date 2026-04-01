import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

class MobileCachedPayload {
  final Map<String, dynamic> payload;
  final DateTime? cachedAt;

  const MobileCachedPayload({
    required this.payload,
    this.cachedAt,
  });
}

class MobileCacheStore {
  static const String _appShellPrefix = 'mobile_cache.app_shell';
  static const String _homeFeedPrefix = 'mobile_cache.home_feed';
  static const String _moduleFeedPrefix = 'mobile_cache.module_feed';

  Future<SharedPreferences> _prefs() {
    return SharedPreferences.getInstance();
  }

  Future<MobileCachedPayload?> readAppShell(String tenantSlug) {
    return _readJson(_appShellKey(tenantSlug));
  }

  Future<void> writeAppShell(String tenantSlug, Map<String, dynamic> payload, {DateTime? cachedAt}) {
    return _writeJson(_appShellKey(tenantSlug), payload, cachedAt: cachedAt);
  }

  Future<MobileCachedPayload?> readHomeFeed(String tenantSlug, String? goal) {
    return _readJson(_homeFeedKey(tenantSlug, goal));
  }

  Future<void> writeHomeFeed(String tenantSlug, String? goal, Map<String, dynamic> payload, {DateTime? cachedAt}) {
    return _writeJson(_homeFeedKey(tenantSlug, goal), payload, cachedAt: cachedAt);
  }

  Future<MobileCachedPayload?> readModuleFeed(String tenantSlug, String moduleId, String? goal) {
    return _readJson(_moduleFeedKey(tenantSlug, moduleId, goal));
  }

  Future<void> writeModuleFeed(
    String tenantSlug,
    String moduleId,
    String? goal,
    Map<String, dynamic> payload,
    {DateTime? cachedAt,}
  ) {
    return _writeJson(_moduleFeedKey(tenantSlug, moduleId, goal), payload, cachedAt: cachedAt);
  }

  Future<MobileCachedPayload?> _readJson(String key) async {
    final prefs = await _prefs();
    final value = prefs.getString(key);
    if (value == null || value.isEmpty) {
      return null;
    }

    try {
      final decoded = jsonDecode(value);
      if (decoded is! Map<String, dynamic>) {
        return null;
      }

      final payload = decoded['payload'];
      if (payload is Map<String, dynamic>) {
        final cachedAtValue = decoded['cachedAt'] as String?;
        return MobileCachedPayload(
          payload: payload,
          cachedAt: cachedAtValue == null ? null : DateTime.tryParse(cachedAtValue),
        );
      }

      return MobileCachedPayload(payload: decoded);
    } catch (_) {
      return null;
    }
  }

  Future<void> _writeJson(String key, Map<String, dynamic> payload, {DateTime? cachedAt}) async {
    final prefs = await _prefs();
    await prefs.setString(
      key,
      jsonEncode({
        'cachedAt': (cachedAt ?? DateTime.now()).toIso8601String(),
        'payload': payload,
      }),
    );
  }

  String _appShellKey(String tenantSlug) => '$_appShellPrefix::$tenantSlug';

  String _homeFeedKey(String tenantSlug, String? goal) =>
      '$_homeFeedPrefix::$tenantSlug::${_goalKey(goal)}';

  String _moduleFeedKey(String tenantSlug, String moduleId, String? goal) =>
      '$_moduleFeedPrefix::$tenantSlug::$moduleId::${_goalKey(goal)}';

  String _goalKey(String? goal) {
    final normalized = goal?.trim();
    return (normalized == null || normalized.isEmpty) ? '__default__' : normalized;
  }
}
