import '../models/mobile_session.dart';
import 'mobile_backend_service.dart';

class AuthService {
  final MobileBackendService _backendService;

  AuthService({MobileBackendService? backendService})
      : _backendService = backendService ?? MobileBackendService();

  Future<MobileSession> loginWithEmail(String email, String password) {
    return _backendService.login(identifier: email, password: password, loginMethod: 'email');
  }

  Future<MobileSession> loginWithPhone(String phone, String password) {
    return _backendService.login(identifier: phone, password: password, loginMethod: 'phone');
  }

  Future<void> logout() async {
    _backendService.clearSession();
  }
}
