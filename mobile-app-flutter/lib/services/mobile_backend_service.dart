import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/api_endpoints.dart';
import '../config/mobile_runtime_config.dart';
import '../models/mobile_app_shell_config.dart';
import '../models/mobile_home_feed.dart';
import '../models/mobile_module_feed.dart';
import '../models/mobile_session.dart';

class MobileBackendService {
  final MobileRuntimeConfig runtimeConfig;
  String? _authToken;

  MobileBackendService({MobileRuntimeConfig? runtimeConfig})
      : runtimeConfig = runtimeConfig ?? MobileRuntimeConfig.fromEnvironment();

  Map<String, String> _headers({String? tenantSlug}) {
    return {
      'Content-Type': 'application/json',
      'x-tenant-slug': tenantSlug ?? runtimeConfig.tenantSlug,
      if (_authToken != null && _authToken!.isNotEmpty) 'Authorization': 'Bearer $_authToken',
    };
  }

  Future<Map<String, dynamic>> _requestJson(
    String endpoint, {
    String method = 'GET',
    Map<String, dynamic>? body,
    Map<String, String>? queryParameters,
    String? tenantSlug,
  }) async {
    final baseUri = Uri.parse(ApiEndpoints.buildUrl(runtimeConfig.apiBaseUrl, endpoint));
    final uri = queryParameters == null || queryParameters.isEmpty
        ? baseUri
        : baseUri.replace(queryParameters: queryParameters);

    late http.Response response;
    if (method == 'POST') {
      response = await http
          .post(uri, headers: _headers(tenantSlug: tenantSlug), body: body != null ? jsonEncode(body) : null)
          .timeout(runtimeConfig.requestTimeout);
    } else if (method == 'PATCH') {
      response = await http
          .patch(uri, headers: _headers(tenantSlug: tenantSlug), body: body != null ? jsonEncode(body) : null)
          .timeout(runtimeConfig.requestTimeout);
    } else {
      response = await http.get(uri, headers: _headers(tenantSlug: tenantSlug)).timeout(runtimeConfig.requestTimeout);
    }

    final payload = response.body.isEmpty
        ? <String, dynamic>{}
        : jsonDecode(response.body) as Map<String, dynamic>;

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception(payload['message'] ?? 'Request failed with HTTP ${response.statusCode}');
    }

    return payload;
  }

  Future<MobileAppShellConfig> fetchAppShellConfig({String? tenantSlug}) async {
    final json = await fetchAppShellConfigJson(tenantSlug: tenantSlug);
    return MobileAppShellConfig.fromJson(json);
  }

  Future<Map<String, dynamic>> fetchAppShellConfigJson({String? tenantSlug}) {
    return _requestJson(ApiEndpoints.mobileConfig, tenantSlug: tenantSlug);
  }

  Future<MobileSession> login({
    required String identifier,
    required String password,
    required String loginMethod,
    String? tenantSlug,
  }) async {
    final json = await _requestJson(
      ApiEndpoints.login,
      method: 'POST',
      tenantSlug: tenantSlug,
      body: {
        'identifier': identifier,
        'password': password,
        'loginMethod': loginMethod,
        'tenantSlug': tenantSlug ?? runtimeConfig.tenantSlug,
      },
    );

    final session = MobileSession.fromJson(json);
    _authToken = session.token;
    return session;
  }

  Future<MobileHomeFeed> fetchHomeFeed({String? tenantSlug, String? goal}) async {
    final json = await fetchHomeFeedJson(tenantSlug: tenantSlug, goal: goal);
    return MobileHomeFeed.fromJson(json);
  }

  Future<Map<String, dynamic>> fetchHomeFeedJson({String? tenantSlug, String? goal}) {
    final queryParameters = <String, String>{};
    if (goal != null && goal.isNotEmpty) {
      queryParameters['goal'] = goal;
    }

    return _requestJson(
      ApiEndpoints.mobileHome,
      tenantSlug: tenantSlug,
      queryParameters: queryParameters.isEmpty ? null : queryParameters,
    );
  }

  Future<List<MobileNotificationItem>> fetchNotifications({String? tenantSlug}) async {
    final json = await _requestJson(ApiEndpoints.notifications, tenantSlug: tenantSlug);
    return (json['items'] as List<dynamic>)
        .map((item) => MobileNotificationItem.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<MobileModuleFeed> fetchModuleFeed({
    required String moduleId,
    String? tenantSlug,
    String? goal,
  }) async {
    final json = await fetchModuleFeedJson(
      moduleId: moduleId,
      tenantSlug: tenantSlug,
      goal: goal,
    );

    return MobileModuleFeed.fromJson(json);
  }

  Future<Map<String, dynamic>> fetchModuleFeedJson({
    required String moduleId,
    String? tenantSlug,
    String? goal,
  }) {
    final queryParameters = <String, String>{};
    if (goal != null && goal.isNotEmpty) {
      queryParameters['goal'] = goal;
    }

    return _requestJson(
      ApiEndpoints.moduleFeed(moduleId),
      tenantSlug: tenantSlug,
      queryParameters: queryParameters.isEmpty ? null : queryParameters,
    );
  }

  void clearSession() {
    _authToken = null;
  }
}
