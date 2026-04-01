import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import '../config/mobile_icon_registry.dart';
import '../models/banner_model.dart';
import '../models/mobile_action_item.dart';
import '../models/mobile_app_shell_config.dart';
import '../models/mobile_data_result.dart';
import '../models/mobile_home_feed.dart';
import '../models/mobile_session.dart';
import '../screens/module_feed_screen.dart';
import '../services/mobile_experience_repository.dart';
import '../utils/color_parser.dart';
import '../widgets/auto_slider_banner.dart';
import '../widgets/goal_selector.dart';
import '../widgets/menu_item_card.dart';
import '../widgets/side_menu.dart';
import '../widgets/tenant_brand_identity.dart';

class HomeScreen extends StatefulWidget {
  final MobileAppShellConfig shellConfig;
  final MobileExperienceRepository experienceRepository;
  final MobileSession session;
  final bool authInterfaceEnabled;
  final VoidCallback onLogout;

  const HomeScreen({
    super.key,
    required this.shellConfig,
    required this.experienceRepository,
    required this.session,
    required this.authInterfaceEnabled,
    required this.onLogout,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  int _selectedIndex = 0;
  late String _selectedGoal;
  MobileHomeFeed? _homeFeed;
  MobileDataSource _contentSource = MobileDataSource.bundled;
  bool _backendReachable = false;
  DateTime? _lastSyncedAt;
  bool _isLoading = true;
  bool _isRefreshing = false;
  String? _statusMessage;

  bool get _hasContentData => _contentSource != MobileDataSource.bundled;

  @override
  void initState() {
    super.initState();
    _selectedGoal = widget.shellConfig.selectedGoal;
    _bootstrapHomeFeed();
  }

  @override
  void didUpdateWidget(covariant HomeScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.session.tenantSlug != widget.session.tenantSlug) {
      _selectedGoal = widget.shellConfig.selectedGoal;
      _bootstrapHomeFeed();
    }
  }

  Future<void> _bootstrapHomeFeed({String? goal}) async {
    final requestedGoal = goal ?? _selectedGoal;
    final localFeed = await widget.experienceRepository.loadHomeFeed(
      tenantSlug: widget.session.tenantSlug,
      goal: requestedGoal,
    );

    if (!mounted) {
      return;
    }

    setState(() {
      _homeFeed = localFeed.data;
      _contentSource = localFeed.source;
      _backendReachable = false;
      _lastSyncedAt = localFeed.cachedAt;
      _selectedGoal = localFeed.data.selectedGoal;
      _isLoading = false;
      _statusMessage = _buildStatusMessage(localFeed.source, localFeed.cachedAt);
    });

    unawaited(_syncHomeFeed(
      goal: requestedGoal,
      silent: true,
    ));
  }

  Future<void> _syncHomeFeed({
    String? goal,
    bool silent = false,
  }) async {
    if (!silent && mounted) {
      setState(() {
        _isRefreshing = true;
      });
    }

    final feed = await widget.experienceRepository.syncHomeFeed(
        tenantSlug: widget.session.tenantSlug,
        goal: goal ?? _selectedGoal,
      );

    if (!mounted) {
      return;
    }

    if (feed != null) {
      setState(() {
        _homeFeed = feed.data;
        _contentSource = feed.source;
        _backendReachable = true;
        _lastSyncedAt = feed.cachedAt;
        _selectedGoal = feed.data.selectedGoal;
        _statusMessage = null;
      });
    } else if (_homeFeed != null) {
      setState(() {
        if (_contentSource == MobileDataSource.remote) {
          _contentSource = MobileDataSource.cache;
        }
        _backendReachable = false;
        _statusMessage = _buildStatusMessage(_contentSource, _lastSyncedAt);
      });
      if (!silent) {
        _showMessage(
          _hasContentData
              ? 'Offline. Showing last synced data.'
              : 'Offline. Connect to the internet to load data.',
        );
      }
    }

    setState(() {
      _isRefreshing = false;
    });
  }

  List<BannerModel> _bannerModels() {
    final banners = _homeFeed?.banners ?? const <MobilePromotionBanner>[];
    return banners
        .map(
          (banner) => BannerModel(
            id: banner.id,
            title: banner.title,
            subtitle: banner.subtitle,
            imageUrl: banner.imageUrl,
            tag: banner.tag,
            originalPrice: banner.originalPrice,
            discountedPrice: banner.discountedPrice,
            buttonText: banner.buttonText,
            backgroundColor: ColorParser.fromHex(banner.backgroundColor, fallback: Colors.blueGrey),
            textColor: ColorParser.fromHex(banner.textColor, fallback: Colors.white),
          ),
        )
        .toList();
  }

  Future<void> _handleActionTap(MobileActionItem item) async {
    if ((_scaffoldKey.currentState?.isDrawerOpen ?? false) && Navigator.of(context).canPop()) {
      Navigator.of(context).pop();
    }

    if (!_hasContentData && item.id != 'home') {
      _showMessage('Offline. Connect to the internet to load data.');
      return;
    }

    switch (item.actionType) {
      case 'logout':
        if (!widget.authInterfaceEnabled) {
          _showMessage('Login and registration are temporarily disabled in this mobile app build.');
          return;
        }
        widget.onLogout();
        return;
      case 'external_url':
        if (item.target != null && item.target!.isNotEmpty) {
          final uri = Uri.tryParse(item.target!);
          if (uri != null) {
            final launched = await launchUrl(uri, mode: LaunchMode.externalApplication);
            if (launched) {
              return;
            }
          }
        }
        break;
      case 'share_brand_message':
        await Clipboard.setData(ClipboardData(text: widget.shellConfig.branding.shareMessage));
        _showMessage('Share message copied to clipboard.');
        return;
      default:
        break;
    }

    if (item.id == 'home') {
      return;
    }

    await _openModuleFeed(item.id, item.title);
  }

  Future<void> _openExternalUrl(String value) async {
    if (!_backendReachable) {
      _showMessage('Offline. Connect to the internet to load data.');
      return;
    }

    final uri = Uri.tryParse(value);
    if (uri == null) {
      _showMessage('Invalid URL: $value');
      return;
    }

    final launched = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!launched) {
      _showMessage('Unable to open $value');
    }
  }

  Widget _buildOfflinePlaceholder({
    required IconData icon,
    required Color color,
    required String title,
    required String description,
  }) {
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: color.withValues(alpha: 0.12),
          child: Icon(icon, color: color),
        ),
        title: Text(title),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text(description),
        ),
        onTap: () => _showMessage('Offline. Connect to the internet to load data.'),
      ),
    );
  }

  Future<void> _openModuleFeed(String moduleId, String title) async {
    await Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ModuleFeedScreen(
          moduleId: moduleId,
          fallbackTitle: title,
          tenantSlug: widget.session.tenantSlug,
          goal: _selectedGoal,
          experienceRepository: widget.experienceRepository,
        ),
      ),
    );
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        duration: const Duration(seconds: 2),
      ),
    );
  }

  String _buildStatusMessage(MobileDataSource source, DateTime? cachedAt) {
    switch (source) {
      case MobileDataSource.cache:
        final suffix = cachedAt == null ? '' : ' Last synced ${_formatSyncTime(cachedAt)}.';
        return 'Offline mode: showing last synced data.$suffix';
      case MobileDataSource.remote:
        final fallbackSuffix = cachedAt == null ? '' : ' Last synced ${_formatSyncTime(cachedAt)}.';
        return 'Offline mode: showing last synced data.$fallbackSuffix';
      case MobileDataSource.bundled:
        return 'Offline mode: showing the app shell only. Content will load when the backend is reachable.';
    }
  }

  String _formatSyncTime(DateTime value) {
    final local = value.toLocal();
    final minute = local.minute.toString().padLeft(2, '0');
    final hour = local.hour % 12 == 0 ? 12 : local.hour % 12;
    final meridiem = local.hour >= 12 ? 'PM' : 'AM';
    return '${local.day}/${local.month}/${local.year} $hour:$minute $meridiem';
  }

  String _formatDateTime(String value) {
    try {
      final parsed = DateTime.parse(value).toLocal();
      final minute = parsed.minute.toString().padLeft(2, '0');
      return '${parsed.day}/${parsed.month}/${parsed.year} ${parsed.hour}:$minute';
    } catch (_) {
      return value;
    }
  }

  @override
  Widget build(BuildContext context) {
    final shell = widget.shellConfig;
    final feed = _homeFeed;
    final branding = feed?.branding ?? shell.branding;
    final quickAccess = feed?.quickAccess ?? shell.quickAccess;
    final drawerItems = feed?.drawerItems ?? shell.drawerItems;
    final bottomNavigation = feed?.bottomNavigation ?? shell.bottomNavigation;
    final notices = feed?.notices ?? shell.notices;
    final notifications = feed?.notifications ?? shell.notifications;
    final labels = shell.labels;
    final primaryColor = ColorParser.fromHex(branding.primaryColor, fallback: Colors.blue);
    final accentColor = ColorParser.fromHex(branding.accentColor, fallback: Colors.indigo);

    return Scaffold(
      key: _scaffoldKey,
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.menu, color: Colors.black),
          onPressed: () => _scaffoldKey.currentState?.openDrawer(),
        ),
        title: TenantBrandIdentity(
          branding: branding,
          logoSize: 40,
          titleFontSize: 16,
          subtitleFontSize: 11,
          titleColor: primaryColor,
          subtitleColor: Colors.grey,
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.search, color: Colors.black),
            onPressed: () => _showMessage(
              _hasContentData ? labels.searchTapMessage : 'Offline. Connect to the internet to load data.',
            ),
          ),
          Stack(
            children: [
              IconButton(
                icon: const Icon(Icons.notifications_none, color: Colors.black),
                onPressed: () => _hasContentData
                    ? _openModuleFeed('notice', labels.noticeBoardTitle)
                    : _showMessage('Offline. Connect to the internet to load data.'),
              ),
              if (notifications.isNotEmpty)
                Positioned(
                  right: 10,
                  top: 10,
                  child: Container(
                    padding: const EdgeInsets.all(4),
                    decoration: const BoxDecoration(color: Colors.red, shape: BoxShape.circle),
                    child: Text(
                      notifications.length > 9 ? '9+' : '${notifications.length}',
                      style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
            ],
          ),
        ],
        elevation: 0,
        backgroundColor: Colors.white,
      ),
      drawer: SideMenu(
        userName: widget.session.user.name,
        userEmail: widget.session.user.email,
        profileImageUrl: widget.session.user.avatarUrl,
        menuItems: drawerItems,
        headerStartColor: primaryColor,
        headerEndColor: accentColor,
        onProfileTap: () => _showMessage(
          _hasContentData ? labels.profileTapMessage : 'Offline. Connect to the internet to load data.',
        ),
        onMenuItemTap: (item) => _handleActionTap(item),
      ),
      body: RefreshIndicator(
        onRefresh: () => _syncHomeFeed(silent: false),
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (_statusMessage != null)
                Container(
                  width: double.infinity,
                  margin: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.amber.shade50,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: Colors.amber.shade200),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.cloud_off, color: Colors.amber.shade800),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          _statusMessage!,
                          style: TextStyle(color: Colors.amber.shade900),
                        ),
                      ),
                      if (_isRefreshing)
                        const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                    ],
                  ),
                ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                child: GoalSelector(
                  title: labels.goalSelectorTitle,
                  selectedGoal: _selectedGoal,
                  goals: feed?.goals ?? shell.goals,
                  onGoalChanged: (goal) {
                    setState(() {
                      _selectedGoal = goal;
                      _isLoading = true;
                    });
                    _bootstrapHomeFeed(goal: goal);
                  },
                ),
              ),
              const SizedBox(height: 20),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: _bannerModels().isEmpty
                    ? Container(
                        height: 180,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(16),
                          color: primaryColor.withValues(alpha: 0.1),
                        ),
                        alignment: Alignment.center,
                        child: const Text('No promotions configured for this tenant yet.'),
                      )
                    : AutoSliderBanner(
                        banners: _bannerModels(),
                        height: 180,
                        autoPlay: true,
                        autoPlayInterval: const Duration(seconds: 5),
                        activeIndicatorColor: primaryColor,
                        inactiveIndicatorColor: primaryColor.withValues(alpha: 0.25),
                      ),
              ),
              const SizedBox(height: 24),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      labels.quickAccessTitle,
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 16),
                    GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 4,
                        crossAxisSpacing: 15,
                        mainAxisSpacing: 15,
                        childAspectRatio: 0.85,
                      ),
                      itemCount: quickAccess.length,
                      itemBuilder: (context, index) {
                        final item = quickAccess[index];
                        return MenuItemCard(
                          title: item.title,
                          icon: MobileIconRegistry.resolve(item.iconKey),
                          color: ColorParser.fromHex(item.colorHex, fallback: primaryColor),
                          onTap: () => _handleActionTap(item),
                        );
                      },
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      labels.liveClassesTitle,
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 12),
                    if (_isLoading)
                      const Center(
                        child: Padding(
                          padding: EdgeInsets.all(12),
                          child: CircularProgressIndicator(),
                        ),
                      )
                    else if (feed == null || feed.sections.liveClasses.isEmpty)
                      _buildOfflinePlaceholder(
                        icon: Icons.live_tv,
                        color: primaryColor,
                        title: labels.liveClassesTitle,
                        description: 'Connect to the internet to load live class schedules and join links.',
                      )
                    else
                      ...feed.sections.liveClasses.take(2).map(
                        (item) => Card(
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                          child: ListTile(
                            leading: CircleAvatar(
                              backgroundColor: primaryColor.withValues(alpha: 0.12),
                              child: Icon(Icons.live_tv, color: primaryColor),
                            ),
                            title: Text(item.title),
                            subtitle: Text('${item.faculty} • ${_formatDateTime(item.startsAt)}'),
                            trailing: TextButton(
                              onPressed: () => _openExternalUrl(item.joinUrl),
                              child: Text(labels.joinButtonLabel),
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      labels.materialsTitle,
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 12),
                    if (feed == null || feed.sections.materials.isEmpty)
                      _buildOfflinePlaceholder(
                        icon: Icons.description,
                        color: Colors.orange,
                        title: labels.materialsTitle,
                        description: 'Connect to the internet to load notes, PDFs, and downloadable material.',
                      )
                    else
                      ...feed.sections.materials.take(3).map(
                        (item) => Card(
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                          child: ListTile(
                            leading: CircleAvatar(
                              backgroundColor: Colors.orange.withValues(alpha: 0.12),
                              child: const Icon(Icons.description, color: Colors.orange),
                            ),
                            title: Text(item.title),
                            subtitle: Text('${item.courseName} • ${item.materialType.toUpperCase()}'),
                            onTap: () => item.assetUrl == null || item.assetUrl!.isEmpty
                                ? _openModuleFeed('notes', labels.materialsTitle)
                                : _openExternalUrl(item.assetUrl!),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      labels.noticeBoardTitle,
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 12),
                    if (notices.isEmpty)
                      _buildOfflinePlaceholder(
                        icon: Icons.campaign,
                        color: Colors.indigo,
                        title: labels.noticeBoardTitle,
                        description: 'Connect to the internet to load announcements and notifications.',
                      )
                    else
                      ...notices.map(
                        (notice) => Card(
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                          child: ListTile(
                            leading: CircleAvatar(
                              backgroundColor: Colors.indigo.withValues(alpha: 0.12),
                              child: const Icon(Icons.campaign, color: Colors.indigo),
                            ),
                            title: Text(notice.title),
                            subtitle: Text(notice.message),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 30),
            ],
          ),
        ),
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _selectedIndex,
        onTap: (index) {
          setState(() {
            _selectedIndex = index;
          });
          _handleActionTap(bottomNavigation[index]);
        },
        type: BottomNavigationBarType.fixed,
        selectedItemColor: primaryColor,
        unselectedItemColor: Colors.grey,
        items: bottomNavigation
            .map(
              (item) => BottomNavigationBarItem(
                icon: Icon(MobileIconRegistry.resolve(item.iconKey)),
                label: item.title,
              ),
            )
            .toList(),
      ),
    );
  }
}
