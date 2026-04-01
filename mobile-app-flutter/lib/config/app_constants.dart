import 'package:flutter/material.dart';

class AppConstants {
  // Storage Keys
  static const String authTokenKey = 'auth_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userIdKey = 'user_id';
  static const String userEmailKey = 'user_email';
  static const String userNameKey = 'user_name';
  static const String userProfileKey = 'user_profile';
  static const String selectedGoalKey = 'selected_goal';
  static const String appThemeKey = 'app_theme';
  static const String languageKey = 'app_language';
  static const String notificationEnabledKey = 'notifications_enabled';

  // Shared Preferences Keys
  static const String prefFirstLaunch = 'first_launch';
  static const String prefLoggedIn = 'is_logged_in';
  static const String prefRememberMe = 'remember_me';
  static const String prefMobileNumber = 'mobile_number';
  static const String prefEmail = 'email';

  // Goals
  static const List<Map<String, dynamic>> goals = [
    {
      'id': 'neet_jee',
      'name': 'NEET/JEE',
      'icon': 'assets/icons/neet_jee.png',
      'color': '#FF5252',
    },
    {
      'id': 'upsc',
      'name': 'UPSC Foundation',
      'icon': 'assets/icons/upsc.png',
      'color': '#2196F3',
    },
    {
      'id': 'ssc',
      'name': 'SSC',
      'icon': 'assets/icons/ssc.png',
      'color': '#4CAF50',
    },
    {
      'id': 'banking',
      'name': 'Banking',
      'icon': 'assets/icons/banking.png',
      'color': '#FF9800',
    },
    {
      'id': 'state_psc',
      'name': 'State PSC',
      'icon': 'assets/icons/state_psc.png',
      'color': '#9C27B0',
    },
  ];

  // Quick Access Items
  static const List<Map<String, dynamic>> quickAccessItems = [
    {
      'id': 'all_courses',
      'title': 'All Courses',
      'icon': Icons.library_books,
      'route': '/courses',
    },
    {
      'id': 'live_classes',
      'title': 'Live Classes',
      'icon': Icons.live_tv,
      'route': '/live-classes',
    },
    {
      'id': 'recorded_classes',
      'title': 'Recorded Classes',
      'icon': Icons.video_library,
      'route': '/recorded-classes',
    },
    {
      'id': 'test_series',
      'title': 'Test Series',
      'icon': Icons.assignment,
      'route': '/test-series',
    },
    {
      'id': 'daily_quiz',
      'title': 'Daily Quiz',
      'icon': Icons.quiz,
      'route': '/daily-quiz',
    },
    {
      'id': 'free_classes',
      'title': 'Free Classes',
      'icon': Icons.school,
      'route': '/free-classes',
    },
    {
      'id': 'notes',
      'title': 'Notes',
      'icon': Icons.note,
      'route': '/notes',
    },
    {
      'id': 'downloads',
      'title': 'Downloads',
      'icon': Icons.download,
      'route': '/downloads',
    },
    {
      'id': 'store',
      'title': 'Store',
      'icon': Icons.store,
      'route': '/store',
    },
    {
      'id': 'ask_doubts',
      'title': 'Ask Doubts',
      'icon': Icons.help,
      'route': '/ask-doubts',
    },
    {
      'id': 'social_links',
      'title': 'Social Links',
      'icon': Icons.share,
      'route': '/social-links',
    },
    {
      'id': 'pgs_youtube',
      'title': 'PGS Youtube',
      'icon': Icons.youtube_searched_for,
      'route': '/youtube',
    },
  ];

  // Menu Items for Side Menu
  static const List<Map<String, dynamic>> menuItems = [
    {
      'id': 'home',
      'title': 'Home',
      'icon': Icons.home,
      'route': '/home',
    },
    {
      'id': 'purchases',
      'title': 'Purchases',
      'icon': Icons.shopping_bag,
      'route': '/purchases',
    },
    {
      'id': 'settings',
      'title': 'Settings',
      'icon': Icons.settings,
      'route': '/settings',
    },
    {
      'id': 'chat',
      'title': 'Chat',
      'icon': Icons.chat,
      'route': '/chat',
    },
    {
      'id': 'rate',
      'title': 'Rate',
      'icon': Icons.star,
      'action': 'rate_app',
    },
    {
      'id': 'share_refer',
      'title': 'Share/Refer',
      'icon': Icons.share,
      'action': 'share_app',
    },
    {
      'id': 'terms',
      'title': 'Terms & Conditions',
      'icon': Icons.description,
      'action': 'open_terms',
    },
    {
      'id': 'logout',
      'title': 'Logout',
      'icon': Icons.logout,
      'action': 'logout',
    },
  ];

  // App Colors
  static const Map<String, Color> colors = {
    'primary': Color(0xFF2196F3),
    'secondary': Color(0xFFFF9800),
    'accent': Color(0xFF4CAF50),
    'background': Color(0xFFF5F5F5),
    'surface': Color(0xFFFFFFFF),
    'error': Color(0xFFF44336),
    'textPrimary': Color(0xFF212121),
    'textSecondary': Color(0xFF757575),
    'border': Color(0xFFE0E0E0),
  };

  // Animation Durations
  static const Duration animationDuration = Duration(milliseconds: 300);
  static const Duration snackbarDuration = Duration(seconds: 3);
  static const Duration apiTimeout = Duration(seconds: 30);

  // Pagination
  static const int itemsPerPage = 10;
  static const int coursesPerPage = 12;
  static const int notificationsPerPage = 20;

  // Validation Rules
  static const int minPasswordLength = 8;
  static const int maxMobileLength = 10;
  static const int otpLength = 6;

  // File Sizes (in MB)
  static const double maxProfileImageSize = 5.0;
  static const double maxNoteFileSize = 10.0;
  static const double maxVideoSize = 500.0;
}