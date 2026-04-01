class NavigationPaths {
  // Auth Routes
  static const String splash = '/';
  static const String login = '/login';
  static const String register = '/register';
  static const String forgotPassword = '/forgot-password';
  static const String otpVerification = '/otp-verification';

  // Main Routes
  static const String home = '/home';
  static const String goalSelection = '/goal-selection';

  // Course Routes
  static const String courses = '/courses';
  static const String courseDetails = '/course-details';
  static const String myCourses = '/my-courses';
  static const String coursePlayer = '/course-player';

  // Live Classes Routes
  static const String liveClasses = '/live-classes';
  static const String liveClassRoom = '/live-class-room';

  // Test Routes
  static const String testSeries = '/test-series';
  static const String myTests = '/my-tests';
  static const String testInstructions = '/test-instructions';
  static const String testScreen = '/test-screen';
  static const String testResults = '/test-results';

  // Notes & Materials Routes
  static const String notes = '/notes';
  static const String downloads = '/downloads';
  static const String dailyQuiz = '/daily-quiz';
  static const String quizResults = '/quiz-results';

  // Store Routes
  static const String store = '/store';
  static const String productDetails = '/product-details';
  static const String cart = '/cart';
  static const String checkout = '/checkout';
  static const String paymentSuccess = '/payment-success';

  // Chat & Support Routes
  static const String chat = '/chat';
  static const String chatDetails = '/chat-details';
  static const String askDoubts = '/ask-doubts';
  static const String doubtDetails = '/doubt-details';

  // Profile Routes
  static const String profile = '/profile';
  static const String editProfile = '/edit-profile';
  static const String settings = '/settings';
  static const String notifications = '/notifications';
  static const String purchaseHistory = '/purchase-history';
  static const String referral = '/referral';

  // Static Content Routes
  static const String aboutUs = '/about-us';
  static const String terms = '/terms';
  static const String privacy = '/privacy';
  static const String faq = '/faq';
  static const String contactUs = '/contact-us';

  // Helper methods
  static String courseDetailsWithId(String courseId) {
    return '$courseDetails/$courseId';
  }

  static String testInstructionsWithId(String testId) {
    return '$testInstructions/$testId';
  }

  static String testScreenWithId(String testId) {
    return '$testScreen/$testId';
  }

  static String chatDetailsWithId(String chatId) {
    return '$chatDetails/$chatId';
  }
}