import 'package:flutter/foundation.dart';

class MobileRuntimeConfig {
  final String apiBaseUrl;
  final String tenantSlug;
  final String defaultGoal;
  final bool enableAuthInterface;
  final bool skipLoginScreen;
  final bool enableDebugLogs;
  final Duration requestTimeout;

  const MobileRuntimeConfig({
    required this.apiBaseUrl,
    required this.tenantSlug,
    required this.defaultGoal,
    required this.enableAuthInterface,
    required this.skipLoginScreen,
    required this.enableDebugLogs,
    required this.requestTimeout,
  });

  factory MobileRuntimeConfig.fromEnvironment() {
    const explicitBaseUrl = String.fromEnvironment('MOBILE_API_BASE_URL', defaultValue: '');
    // Local defaults stay platform-aware so the same codebase can run on
    // browser, desktop, and Android emulator without source changes.
    final resolvedBaseUrl = explicitBaseUrl.isNotEmpty
        ? explicitBaseUrl
        : (kIsWeb
            ? 'http://localhost:8094'
            : defaultTargetPlatform == TargetPlatform.android
                ? 'http://10.0.2.2:8094'
                : 'http://localhost:8094');

    return MobileRuntimeConfig(
      apiBaseUrl: resolvedBaseUrl.replaceAll(RegExp(r'/+$'), ''),
      tenantSlug: const String.fromEnvironment('MOBILE_TENANT_SLUG', defaultValue: 'demo'),
      defaultGoal: const String.fromEnvironment('MOBILE_DEFAULT_GOAL', defaultValue: 'NEET/JEE'),
      enableAuthInterface: const bool.fromEnvironment('MOBILE_ENABLE_AUTH_INTERFACE', defaultValue: false),
      skipLoginScreen: const bool.fromEnvironment('MOBILE_SKIP_LOGIN', defaultValue: false),
      enableDebugLogs: const bool.fromEnvironment('MOBILE_DEBUG_LOGS', defaultValue: true),
      requestTimeout: const Duration(
        milliseconds: int.fromEnvironment('MOBILE_REQUEST_TIMEOUT_MS', defaultValue: 12000),
      ),
    );
  }
}
