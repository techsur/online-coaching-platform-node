class ApiEndpoints {
  static const String mobileConfig = '/api/v1/config';
  static const String login = '/api/v1/auth/login';
  static const String userProfile = '/api/v1/user/profile';
  static const String mobileHome = '/api/v1/mobile/home';
  static const String liveClasses = '/api/v1/live-classes';
  static const String notes = '/api/v1/notes';
  static const String notifications = '/api/v1/notifications';
  static String moduleFeed(String moduleId) => '/api/v1/modules/$moduleId';

  static String buildUrl(String baseUrl, String endpoint) {
    return '$baseUrl$endpoint';
  }
}
