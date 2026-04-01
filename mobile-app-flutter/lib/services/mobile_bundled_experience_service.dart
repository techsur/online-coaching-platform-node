import 'dart:convert';

import 'package:flutter/services.dart';

class MobileBundledExperienceService {
  static const String _assetPath = 'assets/config/learner-mobile-white-label.json';

  Future<Map<String, dynamic>>? _configFuture;

  Future<Map<String, dynamic>> buildShellJson({required String tenantSlug}) async {
    final experience = await _resolveTenantExperience(tenantSlug);

    return {
      'tenantSlug': tenantSlug,
      'branding': experience['branding'],
      'login': experience['login'],
      'labels': experience['labels'],
      'user': experience['user'],
      'goals': experience['goals'],
      'selectedGoal': experience['selectedGoal'],
      'drawerItems': experience['drawerItems'],
      'bottomNavigation': experience['bottomNavigation'],
      'quickAccess': experience['quickAccess'],
      'notifications': experience['notifications'],
      'notices': experience['notices'],
    };
  }

  Future<Map<String, dynamic>> buildHomeJson({
    required String tenantSlug,
    String? goal,
  }) async {
    final experience = await _resolveTenantExperience(tenantSlug);
    final selectedGoal = _resolveSelectedGoal(experience, goal);

    return {
      'tenantSlug': tenantSlug,
      'branding': experience['branding'],
      'user': experience['user'],
      'goals': experience['goals'],
      'selectedGoal': selectedGoal,
      'drawerItems': experience['drawerItems'],
      'bottomNavigation': experience['bottomNavigation'],
      'quickAccess': experience['quickAccess'],
      'banners': _pickBannersForGoal(experience, selectedGoal),
      'notifications': const <dynamic>[],
      'notices': const <dynamic>[],
      'sections': {
        'featuredModules': const <dynamic>[],
        'liveClasses': const <dynamic>[],
        'materials': const <dynamic>[],
      },
    };
  }

  Future<Map<String, dynamic>> buildModuleJson({
    required String tenantSlug,
    required String moduleId,
    String? goal,
  }) async {
    final experience = await _resolveTenantExperience(tenantSlug);
    final selectedGoal = _resolveSelectedGoal(experience, goal);
    return {
      'moduleId': moduleId,
      'title': _offlineModuleTitle(moduleId),
      'subtitle': 'Connect to the internet to load ${_offlineModuleTitle(moduleId).toLowerCase()} for $selectedGoal.',
      'emptyState': 'Offline mode: connect to the backend to load this module.',
      'items': const <dynamic>[],
    };
  }

  Future<Map<String, dynamic>> _loadConfig() {
    _configFuture ??= _readConfig();
    return _configFuture!;
  }

  Future<Map<String, dynamic>> _readConfig() async {
    final raw = await rootBundle.loadString(_assetPath);
    return jsonDecode(raw) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> _resolveTenantExperience(String tenantSlug) async {
    final config = await _loadConfig();
    final defaults = _cloneMap(Map<String, dynamic>.from(config['defaults'] as Map));
    final tenantOverrides = (config['tenants'] as Map<String, dynamic>?)?[tenantSlug];
    final overrideMap = tenantOverrides == null ? null : _cloneMap(Map<String, dynamic>.from(tenantOverrides as Map));
    final merged = _mergeExperience(defaults, overrideMap);

    merged['drawerItems'] = _resolveActionTargets(merged['drawerItems'] as List<dynamic>, merged['branding'] as Map<String, dynamic>);
    merged['bottomNavigation'] = _resolveActionTargets(
      merged['bottomNavigation'] as List<dynamic>,
      merged['branding'] as Map<String, dynamic>,
    );
    merged['quickAccess'] = _resolveActionTargets(
      merged['quickAccess'] as List<dynamic>,
      merged['branding'] as Map<String, dynamic>,
    );

    return merged;
  }

  Map<String, dynamic> _mergeExperience(
    Map<String, dynamic> defaults,
    Map<String, dynamic>? override,
  ) {
    if (override == null) {
      return defaults;
    }

    return {
      ...defaults,
      ...override,
      'branding': {
        ...(defaults['branding'] as Map<String, dynamic>? ?? const {}),
        ...(override['branding'] as Map<String, dynamic>? ?? const {}),
      },
      'login': {
        ...(defaults['login'] as Map<String, dynamic>? ?? const {}),
        ...(override['login'] as Map<String, dynamic>? ?? const {}),
      },
      'labels': {
        ...(defaults['labels'] as Map<String, dynamic>? ?? const {}),
        ...(override['labels'] as Map<String, dynamic>? ?? const {}),
      },
      'user': {
        ...(defaults['user'] as Map<String, dynamic>? ?? const {}),
        ...(override['user'] as Map<String, dynamic>? ?? const {}),
      },
      'contentFallback': {
        ...(defaults['contentFallback'] as Map<String, dynamic>? ?? const {}),
        ...(override['contentFallback'] as Map<String, dynamic>? ?? const {}),
        'featuredModules': (override['contentFallback'] as Map<String, dynamic>?)?['featuredModules']
            ?? (defaults['contentFallback'] as Map<String, dynamic>? ?? const {})['featuredModules']
            ?? const <dynamic>[],
        'liveClasses': (override['contentFallback'] as Map<String, dynamic>?)?['liveClasses']
            ?? (defaults['contentFallback'] as Map<String, dynamic>? ?? const {})['liveClasses']
            ?? const <dynamic>[],
        'materials': (override['contentFallback'] as Map<String, dynamic>?)?['materials']
            ?? (defaults['contentFallback'] as Map<String, dynamic>? ?? const {})['materials']
            ?? const <dynamic>[],
      },
      'goals': override['goals'] ?? defaults['goals'] ?? const <dynamic>[],
      'selectedGoal': override['selectedGoal'] ?? defaults['selectedGoal'],
      'drawerItems': override['drawerItems'] ?? defaults['drawerItems'] ?? const <dynamic>[],
      'bottomNavigation': override['bottomNavigation'] ?? defaults['bottomNavigation'] ?? const <dynamic>[],
      'quickAccess': override['quickAccess'] ?? defaults['quickAccess'] ?? const <dynamic>[],
      'banners': override['banners'] ?? defaults['banners'] ?? const <dynamic>[],
      'notifications': override['notifications'] ?? defaults['notifications'] ?? const <dynamic>[],
      'notices': override['notices'] ?? defaults['notices'] ?? const <dynamic>[],
    };
  }

  List<Map<String, dynamic>> _resolveActionTargets(
    List<dynamic> items,
    Map<String, dynamic> branding,
  ) {
    return items
        .map((item) => Map<String, dynamic>.from(item as Map))
        .map((item) {
          final target = item['target'] as String?;
          if (target == null || target.isEmpty) {
            return item;
          }

          item['target'] = target
              .replaceAll('{{branding.termsUrl}}', branding['termsUrl'] as String? ?? '')
              .replaceAll('{{branding.privacyUrl}}', branding['privacyUrl'] as String? ?? '')
              .replaceAll('{{branding.youtubeUrl}}', branding['youtubeUrl'] as String? ?? '')
              .replaceAll('{{branding.socialLinksUrl}}', branding['socialLinksUrl'] as String? ?? '');
          return item;
        })
        .toList();
  }

  List<Map<String, dynamic>> _pickBannersForGoal(Map<String, dynamic> experience, String selectedGoal) {
    final banners = (experience['banners'] as List<dynamic>? ?? const [])
        .map((item) => Map<String, dynamic>.from(item as Map))
        .toList();

    final filtered = banners.where((banner) {
      final goal = banner['goal'] as String?;
      return goal == null || goal == selectedGoal;
    }).toList();

    return filtered.isNotEmpty ? filtered : banners;
  }

  String _resolveSelectedGoal(Map<String, dynamic> experience, String? requestedGoal) {
    final goals = (experience['goals'] as List<dynamic>? ?? const []).map((item) => '$item').toList();
    final configuredGoal = '${experience['selectedGoal'] ?? ''}';

    if (requestedGoal != null && requestedGoal.isNotEmpty && goals.contains(requestedGoal)) {
      return requestedGoal;
    }

    if (configuredGoal.isNotEmpty && goals.contains(configuredGoal)) {
      return configuredGoal;
    }

    return goals.isNotEmpty ? goals.first : 'General';
  }

  String _offlineModuleTitle(String moduleId) {
    switch (moduleId) {
      case 'all-courses':
        return 'All Courses';
      case 'my-courses':
        return 'My Courses';
      case 'purchases':
        return 'Purchases';
      case 'recorded-classes':
        return 'Recorded Classes';
      case 'free-classes':
        return 'Free Classes';
      case 'store':
        return 'Store';
      case 'test-series':
        return 'Test Series';
      case 'daily-quiz':
        return 'Daily Quiz';
      case 'my-tests':
        return 'My Tests';
      case 'live-classes':
        return 'Live Classes';
      case 'notes':
        return 'Notes';
      case 'downloads':
        return 'Downloads';
      case 'notice':
        return 'Notice Board';
      case 'chat':
        return 'Chat';
      case 'ask-doubts':
        return 'Ask Doubts';
      case 'settings':
        return 'Settings';
      case 'rate':
        return 'Rate & Review';
      default:
        return 'Offline Module';
    }
  }

  Map<String, dynamic> _cloneMap(Map<String, dynamic> value) {
    return jsonDecode(jsonEncode(value)) as Map<String, dynamic>;
  }
}
