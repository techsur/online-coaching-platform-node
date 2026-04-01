import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';

import '../config/mobile_runtime_config.dart';
import '../models/mobile_app_shell_config.dart';
import '../models/mobile_session.dart';
import '../screens/auth/login_screen.dart';
import '../screens/home_screen.dart';
import '../services/mobile_backend_service.dart';
import '../services/mobile_experience_repository.dart';
import '../utils/color_parser.dart';

class LearnerMobileApp extends StatefulWidget {
  const LearnerMobileApp({super.key});

  @override
  State<LearnerMobileApp> createState() => _LearnerMobileAppState();
}

class _LearnerMobileAppState extends State<LearnerMobileApp> {
  late final MobileRuntimeConfig _runtimeConfig;
  late final MobileBackendService _backendService;
  late final MobileExperienceRepository _experienceRepository;

  MobileAppShellConfig? _shellConfig;
  MobileSession? _session;
  bool _isBootstrapping = true;
  String? _bootstrapError;

  @override
  void initState() {
    super.initState();
    _runtimeConfig = MobileRuntimeConfig.fromEnvironment();
    _backendService = MobileBackendService(runtimeConfig: _runtimeConfig);
    _experienceRepository = MobileExperienceRepository(backendService: _backendService);
    _bootstrapLocalShell();
  }

  Future<void> _bootstrapLocalShell() async {
    try {
      final localShell = await _experienceRepository.loadAppShell(
        tenantSlug: _runtimeConfig.tenantSlug,
      );

      if (!mounted) {
        return;
      }

      setState(() {
        _shellConfig = localShell.data;
        _bootstrapError = null;
        _isBootstrapping = false;
        _maybeCreateInterfaceSession(localShell.data);
      });

      unawaited(_syncShellInBackground());
    } catch (error) {
      if (!mounted) {
        return;
      }

      setState(() {
        _bootstrapError = error.toString().replaceFirst('Exception: ', '');
        _isBootstrapping = false;
      });
    }
  }

  Future<void> _syncShellInBackground() async {
    final remoteShell = await _experienceRepository.syncAppShell(
      tenantSlug: _runtimeConfig.tenantSlug,
    );

    if (!mounted || remoteShell == null) {
      return;
    }

    setState(() {
      _shellConfig = remoteShell.data;
      _maybeCreateInterfaceSession(remoteShell.data);
    });
  }

  void _maybeCreateInterfaceSession(MobileAppShellConfig shellConfig) {
    if (_runtimeConfig.enableAuthInterface && !_runtimeConfig.skipLoginScreen && _session != null) {
      return;
    }

    if (!_runtimeConfig.enableAuthInterface || _runtimeConfig.skipLoginScreen) {
      _session = _buildInterfaceSession(shellConfig);
    }
  }

  @override
  Widget build(BuildContext context) {
    final shellConfig = _shellConfig;
    final primaryColor = ColorParser.fromHex(
      shellConfig?.branding.primaryColor,
      fallback: Colors.blue,
    );

    return MaterialApp(
      title: shellConfig?.branding.appName ?? 'Learner App',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: primaryColor),
        useMaterial3: true,
      ),
      home: _buildHome(shellConfig),
    );
  }

  Widget _buildHome(MobileAppShellConfig? shellConfig) {
    if (_isBootstrapping) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    if (shellConfig == null) {
      return Scaffold(
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'Unable to load the local learner app shell.\n\n${_bootstrapError ?? 'Unknown error'}',
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 12),
                SelectableText(
                  'Configured backend URL: ${_runtimeConfig.apiBaseUrl}',
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: 16),
                Text(
                  _buildStartupHint(),
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: _bootstrapLocalShell,
                  child: const Text('Retry'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    if (_runtimeConfig.enableAuthInterface && _session == null) {
      return LoginScreen(
        shellConfig: shellConfig,
        backendService: _backendService,
        onLoginSuccess: (session) {
          setState(() {
            _session = session;
          });
        },
      );
    }

    return HomeScreen(
      shellConfig: shellConfig,
      experienceRepository: _experienceRepository,
      session: _session!,
      authInterfaceEnabled: _runtimeConfig.enableAuthInterface,
      onLogout: () {
        if (!_runtimeConfig.enableAuthInterface) {
          return;
        }

        setState(() {
          _backendService.clearSession();
          _session = null;
        });
      },
    );
  }

  MobileSession _buildInterfaceSession(MobileAppShellConfig shellConfig) {
    return MobileSession(
      token: 'mobile-interface-session',
      refreshToken: 'mobile-interface-refresh-token',
      tenantSlug: shellConfig.tenantSlug,
      user: shellConfig.user,
      branding: shellConfig.branding,
      issuedAt: DateTime.now().toIso8601String(),
    );
  }

  String _buildStartupHint() {
    final apiBaseUrl = _runtimeConfig.apiBaseUrl;
    if (kIsWeb) {
      return 'Check that mobile-bff is running on $apiBaseUrl and that your browser can reach it.';
    }

    if (defaultTargetPlatform == TargetPlatform.android) {
      final host = Uri.tryParse(apiBaseUrl)?.host ?? apiBaseUrl;
      final emulatorStyleHost = host == '10.0.2.2' || host == 'localhost' || host == '127.0.0.1';

      if (emulatorStyleHost) {
        return 'This build is still pointing to $apiBaseUrl. '
            'Android emulator should use http://10.0.2.2:8094. '
            'If you are on a physical device, rerun with '
            '--dart-define=MOBILE_API_BASE_URL=http://<your-lan-ip>:8094.';
      }

      return 'This build is using $apiBaseUrl. '
          'The app should still open with bundled offline UI, then sync when the backend becomes reachable.';
    }

    return 'Check that mobile-bff is running on $apiBaseUrl.';
  }
}
